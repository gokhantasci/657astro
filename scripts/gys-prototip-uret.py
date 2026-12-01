# -*- coding: utf-8 -*-
"""GYS 657 Mobil Öncelikli Sınav Hazırlık Platformu tek dosya HTML prototip üreteci.

Resmî Adalet Bakanlığı 2025 PGM (GYS & ÜDS) ağaç, müfredat, soru havuzu,
hatırlatma kartları, süreler, cezalar ve ilan verilerini okuyarak haricî
bağımlılığı olmayan, iOS Safari / Android Chrome / Masaüstü uyumlu tek
HTML dosyası (public/dosyalar/gys-657-prototip.html) üretir.
"""

from __future__ import annotations

import json
import pathlib
import re
from collections import defaultdict
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_FILE = ROOT / "public" / "dosyalar" / "gys-657-prototip.html"


def clean_ek_prefix(name: str) -> str:
    """Kullanıcıya görünen unvan adından Ek-1 / Ek-2 öneklerini temizler."""
    return re.sub(r"^\s*Ek-\d+(?:/[A-Za-z0-9]+)?\s*[·:\-–—]?\s*", "", str(name or "")).strip()


def clean_subject_prefix(name: str) -> str:
    return re.sub(r"\s+", " ", str(name or "")).strip()


def collect_unit_nodes(node: dict[str, Any], inherited_alan: str, inherited_genel: bool, out: list[dict[str, Any]]) -> None:
    """Ağaçtaki bir alan düğümünün altındaki konuları müfredat yapraklarına düzleştirir."""
    is_genel = bool(node.get("genelKonu", False)) or inherited_genel
    bolumler = list(node.get("bolumler") or [])
    children = list(node.get("cocuklar") or [])

    if children:
        # Eğer altındaki tüm çocuklar küçük alt parçalarsa ve bu düğüm bir kanunsa, alt üniteleri çocuk yap
        sub_nodes: list[dict[str, Any]] = []
        collect_children_leaves(children, inherited_alan, is_genel, sub_nodes)
        all_bols = collect_all_bolumler(node)
        out.append({
            "id": node["id"],
            "ad": clean_subject_prefix(node["ad"]),
            "kapsamEtiketi": inherited_alan,
            "grup": "genel" if is_genel else "mevzuat",
            "kota": node.get("soruKotasi"),
            "bolumler": all_bols,
            "altKonular": sub_nodes,
        })
    else:
        out.append({
            "id": node["id"],
            "ad": clean_subject_prefix(node["ad"]),
            "kapsamEtiketi": inherited_alan,
            "grup": "genel" if is_genel else "mevzuat",
            "kota": node.get("soruKotasi"),
            "bolumler": bolumler,
            "altKonular": [],
        })


def collect_children_leaves(children: list[dict[str, Any]], inherited_alan: str, inherited_genel: bool, out: list[dict[str, Any]]) -> None:
    for c in children:
        is_g = bool(c.get("genelKonu", False)) or inherited_genel
        sub = list(c.get("cocuklar") or [])
        if sub:
            collect_children_leaves(sub, inherited_alan, is_g, out)
        else:
            out.append({
                "id": c["id"],
                "ad": clean_subject_prefix(c["ad"]),
                "kapsamEtiketi": inherited_alan,
                "grup": "genel" if is_g else "mevzuat",
                "kota": c.get("soruKotasi"),
                "bolumler": list(c.get("bolumler") or []),
            })


def collect_all_bolumler(node: dict[str, Any]) -> list[str]:
    seen: list[str] = []
    for b in node.get("bolumler") or []:
        if b not in seen:
            seen.append(b)
    for c in node.get("cocuklar") or []:
        for b in collect_all_bolumler(c):
            if b not in seen:
                seen.append(b)
    return seen


def split_title_curriculum(title_node: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    """Bir unvanın müfredatını resmî ilana göre Genel Konular ve Mevzuat Konuları başlıklarına ayırır."""
    raw_items: list[dict[str, Any]] = []
    for alan in title_node.get("cocuklar") or []:
        alan_etiketi = "Ortak" if "Ortak" in alan.get("ad", "") else "Alan"
        for child in alan.get("cocuklar") or []:
            collect_unit_nodes(child, alan_etiketi, bool(child.get("genelKonu", False)), raw_items)

    genel: list[dict[str, Any]] = []
    mevzuat: list[dict[str, Any]] = []
    for item in raw_items:
        # Karışık alt konular varsa ayrıştır
        if item["altKonular"]:
            g_subs = [s for s in item["altKonular"] if s["grup"] == "genel"]
            m_subs = [s for s in item["altKonular"] if s["grup"] != "genel"]
            if g_subs and m_subs:
                genel.append({**item, "grup": "genel", "altKonular": g_subs, "bolumler": sorted({b for s in g_subs for b in s["bolumler"]})})
                mevzuat.append({**item, "grup": "mevzuat", "altKonular": m_subs, "bolumler": sorted({b for s in m_subs for b in s["bolumler"]})})
                continue
        if item["grup"] == "genel":
            genel.append(item)
        else:
            mevzuat.append(item)
    return {"genel": genel, "mevzuat": mevzuat}


def build_embedded_data() -> dict[str, Any]:
    agac = json.loads((ROOT / "src" / "data" / "gys-agac.json").read_text(encoding="utf-8"))
    havuz = json.loads((ROOT / "public" / "dosyalar" / "gys-sorular-havuz.json").read_text(encoding="utf-8"))
    konular = json.loads((ROOT / "src" / "data" / "gys-konular.json").read_text(encoding="utf-8"))
    kartlar = json.loads((ROOT / "src" / "data" / "gys-kartlar.json").read_text(encoding="utf-8"))
    sureler = json.loads((ROOT / "src" / "data" / "gys-sureler.json").read_text(encoding="utf-8"))
    cezalar = json.loads((ROOT / "src" / "data" / "gys-cezalar.json").read_text(encoding="utf-8"))
    ilanlar = json.loads((ROOT / "src" / "data" / "gys-ilanlar-mevzuat.json").read_text(encoding="utf-8"))

    # Tüm bölümlerden temsili gerçek soru alt kümesi seç (her bölümden max 8 soru, yüksek madde çeşitliliğiyle)
    by_bolum: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for q in havuz:
        by_bolum[q["bolum"]].append(q)

    selected_questions: list[dict[str, Any]] = []
    seen_q_ids: set[str] = set()
    url_map: dict[str, str] = {}

    for bolum in sorted(by_bolum.keys()):
        bucket = by_bolum[bolum]
        # Farklı maddelerden öncelikli seçim
        seen_madde: set[str] = set()
        picked: list[dict[str, Any]] = []
        for q in bucket:
            m = str(q.get("madde") or "").strip()
            if m and m not in seen_madde and len(picked) < 8:
                seen_madde.add(m)
                picked.append(q)
        for q in bucket:
            if len(picked) >= 8:
                break
            if q not in picked:
                picked.append(q)
        for q in picked:
            if q["id"] in seen_q_ids:
                continue
            seen_q_ids.add(q["id"])
            kanun_id = str(q.get("kanun") or "ortak")
            m_url = str(q.get("mevzuatUrl") or "")
            if m_url and kanun_id not in url_map:
                url_map[kanun_id] = m_url
            item: dict[str, Any] = {
                "id": q["id"],
                "k": kanun_id,
                "b": q["bolum"],
                "m": str(q.get("madde") or "").strip(),
                "z": str(q.get("seviye") or "orta"),
                "s": q["soru"],
                "d": list(q["dogru"])[:2],
                "y": list(q["yanlis"])[:5],
                "a": q.get("aciklama") or "",
            }
            if m_url and m_url != url_map.get(kanun_id):
                item["u"] = m_url
            # Resmî süre karşılaştırmalı bir gerçek soruya mobil tablo örneği ekle (yalnız gerçek süre verisi)
            if q["id"] == "co-089" or (q["bolum"] == "2577:idari-yargi" and not any("t" in x for x in selected_questions)):
                item["t"] = {
                    "baslik": "Özet Resmî Süre / Yaptırım Referansı",
                    "basliklar": ["İşlem / Kademe", "Resmî Sınır", "Dayanak"],
                    "satirlar": [
                        ["Uyarma / Kınama itiraz", "7 gün", "657 s.K. m.135"],
                        ["Aylıktan kesme / Kademe itiraz", "7 gün", "657 s.K. m.135"],
                        ["Memurluktan çıkarma cezası", "Yüksek Disiplin Kurulu", "657 s.K. m.126"],
                    ],
                }
            selected_questions.append(item)

    # Doğru sayımı için tam havuz bölüm sayıları
    full_bolum_counts = {b: len(lst) for b, lst in by_bolum.items()}

    # Kurumlar ve sınav ağaçları (Ek-1/Ek-2 temizlenmiş görünür adlar)
    institutions: list[dict[str, Any]] = []
    for k_node in agac["kok"].get("cocuklar") or []:
        exams: list[dict[str, Any]] = []
        for s_node in k_node.get("cocuklar") or []:
            titles: list[dict[str, Any]] = []
            for u_node in s_node.get("cocuklar") or []:
                curr = split_title_curriculum(u_node)
                titles.append({
                    "id": u_node["id"],
                    "ad": clean_ek_prefix(u_node["ad"]),
                    "soru": u_node.get("sinavSoruSayisi", 80),
                    "dk": u_node.get("sinavSureDk", 100),
                    "puan": u_node.get("gecmePuani", 60),
                    "aciklama": re.sub(r"\(Ek-\d+/[A-Za-z0-9]+\)\s*·?\s*", "", u_node.get("aciklama") or "").strip(),
                    "meta": {
                        "ekKodu": u_node.get("ekKodu") or "",
                        "ilanSurumu": u_node.get("ilanSurumu") or "2025-08-20",
                        "resmiUrl": u_node.get("resmiEk2Url") or "",
                    },
                    "genel": curr["genel"],
                    "mevzuat": curr["mevzuat"],
                })
            exam_short = "Görevde Yükselme" if "gys" in s_node["id"] else "Ünvan Değişikliği"
            exams.append({
                "id": s_node["id"],
                "ad": exam_short,
                "alt": s_node.get("aciklama") or "",
                "surum": s_node.get("ilanSurumu") or "2025-08-20",
                "unvanlar": titles,
            })
        institutions.append({
            "id": k_node["id"],
            "ad": "Adalet Bakanlığı",
            "alt": "Personel Genel Müdürlüğü · 20.08.2025 Yazılı Sınav İlanı",
            "sinavlar": exams,
        })

    # Sadeleştirilmiş kitapçık/kaynak verileri
    compact_cards = [
        {
            "id": c["id"],
            "b": c.get("bolumler") or [],
            "k": c.get("kanun") or "",
            "t": c["baslik"],
            "i": c.get("ipucu") or "",
            "a": c.get("acilim") or "",
            "s": c.get("sinir") or "",
            "r": c.get("kaynak") or "",
        }
        for c in kartlar
    ]
    compact_deadlines = [
        {
            "k": s.get("kanun") or "",
            "m": s.get("madde") or "",
            "konu": s.get("konu") or "",
            "sure": f"{s.get('sure', '')} {s.get('birim', '')}".strip(),
            "bas": s.get("baslangic") or "",
            "ist": s.get("istisna") or "",
            "b": s.get("bolumler") or [],
        }
        for s in sureler[:120]
    ]
    compact_penalties = [
        {
            "k": p.get("kanun") or "",
            "m": p.get("madde") or "",
            "fiil": p.get("fiil") or "",
            "yaptirim": f"{p.get('yaptirimTuru', '')}: {p.get('altUstSinir', '')}".strip(": "),
            "alt": p.get("birlikteAlternatif") or "",
            "b": p.get("bolumler") or [],
        }
        for p in cezalar
    ]
    official_archives = []
    for il in ilanlar.get("ilanlar") or []:
        if il["id"] == "pgm-meb-gecmis-arsiv":
            official_archives = il.get("ekler") or []

    konu_meta = {
        k["id"]: {"ad": k["ad"], "kisa": k["kisa"], "kanun": k["kanun"], "bolumler": k["bolumler"]}
        for k in konular
    }

    return {
        "systemMeta": {
            "totalPoolQuestions": len(havuz),
            "embeddedQuestions": len(selected_questions),
            "totalStatutes": 44,
            "totalArticles": 4762,
            "totalDeadlines": len(sureler),
            "totalPenalties": len(cezalar),
            "totalFlashcards": len(kartlar),
            "curriculumVersion": agac.get("ilanSurumu") or "2025-08-20",
            "updatedAt": agac.get("guncelleme") or "2026-12-01",
            "fullBolumCounts": full_bolum_counts,
        },
        "demoPlatformStats": {
            "isDemo": True,
            "solvedToday": 1420,
            "solvedWeek": 9680,
            "solvedMonth": 38450,
            "solvedYear": 214900,
            "solvedAllTime": 684320,
            "activeUsersNow": 28,
        },
        "urlMap": url_map,
        "institutions": institutions,
        "konular": konu_meta,
        "questions": selected_questions,
        "cards": compact_cards,
        "deadlines": compact_deadlines,
        "penalties": compact_penalties,
        "officialArchives": official_archives,
    }


HTML_TEMPLATE = r"""<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#184480" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="default" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23184480'/%3E%3Ctext x='16' y='21' text-anchor='middle' font-family='Arial,sans-serif' font-size='12' font-weight='700' fill='%23ffffff'%3E657%3C/text%3E%3C/svg%3E" />
  <title>GYS 657 — Mobil Öncelikli Sınav Hazırlık Platformu (Prototip)</title>
  <style>
    :root {
      --bg: #f4f6f9;
      --surface: #ffffff;
      --surface-2: #f8fafc;
      --surface-tint: #edf3fc;
      --ink: #111c2d;
      --ink-2: #415066;
      --muted: #64748b;
      --line: #dfe5ee;
      --line-strong: #c8d2e0;
      --accent: #184480;
      --accent-hover: #123463;
      --accent-ink: #ffffff;
      --good: #157347;
      --good-bg: #eaf6ef;
      --good-line: #b4dfc4;
      --bad: #b42318;
      --bad-bg: #fef1f1;
      --bad-line: #f3c1bd;
      --warn: #8a5600;
      --warn-bg: #fef7e6;
      --radius: 10px;
      --radius-sm: 8px;
      --target-size: 36px;
      --nav-h: 64px;
      --bar-h: 54px;
      --font: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }

    [data-theme="dark"] {
      --bg: #0e1520;
      --surface: #16202f;
      --surface-2: #1c283a;
      --surface-tint: #20324d;
      --ink: #e8eef7;
      --ink-2: #c1cde0;
      --muted: #8ea0b8;
      --line: #273549;
      --line-strong: #384a64;
      --accent: #6ea8fe;
      --accent-hover: #8bb9fe;
      --accent-ink: #0a192f;
      --good: #4ade80;
      --good-bg: #112a1d;
      --good-line: #1f5437;
      --bad: #f87171;
      --bad-bg: #2e1518;
      --bad-line: #5b262b;
      --warn: #fbbf24;
      --warn-bg: #2b210e;
      color-scheme: dark;
    }

    @media (pointer: coarse) {
      :root {
        --target-size: 44px;
      }
    }

    *, *::before, *::after {
      box-sizing: border-box;
    }

    html {
      scroll-padding-bottom: calc(var(--nav-h) + 1.5rem + env(safe-area-inset-bottom, 0px));
      -webkit-text-size-adjust: 100%;
    }

    body {
      margin: 0;
      background: var(--bg);
      color: var(--ink);
      font-family: var(--font);
      font-size: 15px;
      line-height: 1.55;
      overflow-wrap: break-word;
      -webkit-font-smoothing: antialiased;
    }

    h1, h2, h3 {
      margin: 0;
      color: var(--ink);
      line-height: 1.28;
      text-wrap: balance;
    }

    p, li {
      text-wrap: pretty;
    }

    a {
      color: var(--accent);
      overflow-wrap: anywhere;
    }

    button, input, select, textarea {
      font: inherit;
      color: inherit;
    }

    button, select, input:not([type="checkbox"]):not([type="radio"]), textarea {
      min-block-size: var(--target-size);
    }

    @media (max-width: 899px) {
      input, select, textarea {
        font-size: 16px;
      }
    }

    button:focus-visible, input:focus-visible, select:focus-visible, textarea:focus-visible, a:focus-visible, summary:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }

    .num {
      font-variant-numeric: tabular-nums;
    }

    .muted {
      color: var(--muted);
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    /* App Shell Layout */
    .shell {
      min-height: 100svh;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      position: sticky;
      top: 0;
      z-index: 20;
      background: var(--surface);
      border-bottom: 1px solid var(--line);
      padding-top: env(safe-area-inset-top, 0px);
    }

    .topbar__inner {
      max-width: 1200px;
      margin: 0 auto;
      min-height: var(--bar-h);
      padding: 6px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: -0.02em;
      color: var(--ink);
      text-decoration: none;
      background: none;
      border: 0;
      padding: 0;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }

    @media (max-width: 440px) {
      .brand__text {
        display: none;
      }
    }

    .brand__mark {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 4px 8px;
      border-radius: 6px;
      background: var(--accent);
      color: var(--accent-ink);
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.02em;
      white-space: nowrap;
    }

    .topbar__actions {
      display: flex;
      align-items: center;
      gap: 8px;
      min-inline-size: 0;
    }

    .scope-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 220px;
      padding: 6px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: var(--surface-2);
      font-size: 12.5px;
      font-weight: 600;
      color: var(--ink-2);
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
    }

    .scope-chip span {
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 0 10px;
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--ink-2);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }

    .icon-btn:hover {
      border-color: var(--line-strong);
      color: var(--ink);
    }

    .workspace {
      flex: 1;
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      display: flex;
      align-items: flex-start;
    }

    .sidebar {
      display: none;
    }

    .main {
      flex: 1;
      min-inline-size: 0;
      width: 100%;
      padding: 16px 14px calc(var(--nav-h) + 28px + env(safe-area-inset-bottom, 0px));
    }

    .main.is-quiz {
      padding-bottom: calc(86px + env(safe-area-inset-bottom, 0px));
    }

    .view {
      max-width: 820px;
      margin: 0 auto;
      display: grid;
      gap: 16px;
    }

    /* Bottom Navigation (Mobile-first) */
    .bottom-nav {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 30;
      background: var(--surface);
      border-top: 1px solid var(--line);
      padding-bottom: max(0.35rem, env(safe-area-inset-bottom, 0px));
      padding-left: max(0.25rem, env(safe-area-inset-left, 0px));
      padding-right: max(0.25rem, env(safe-area-inset-right, 0px));
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
    }

    .bottom-nav[hidden] {
      display: none;
    }

    .nav-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 7px 2px 5px;
      min-block-size: 52px;
      border: 0;
      background: transparent;
      color: var(--muted);
      font-size: 11px;
      font-weight: 600;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    .nav-item svg {
      width: 20px;
      height: 20px;
      stroke: currentColor;
      fill: none;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .nav-item[aria-current="page"] {
      color: var(--accent);
    }

    .nav-item[aria-current="page"] svg {
      stroke-width: 2.2;
    }

    @media (min-width: 900px) {
      .bottom-nav {
        display: none;
      }

      .main {
        padding: 24px 28px 48px;
      }

      .sidebar {
        display: flex;
        flex-direction: column;
        gap: 4px;
        width: 228px;
        flex-shrink: 0;
        position: sticky;
        top: calc(var(--bar-h) + 16px);
        padding: 16px 12px;
        margin-left: 12px;
      }

      .sidebar[hidden] {
        display: none;
      }

      .sidebar .nav-item {
        flex-direction: row;
        justify-content: flex-start;
        gap: 10px;
        padding: 10px 12px;
        min-block-size: 42px;
        font-size: 14px;
        border-radius: var(--radius-sm);
      }

      .sidebar .nav-item[aria-current="page"] {
        background: var(--surface-tint);
        color: var(--accent);
        font-weight: 700;
      }

      .scope-chip {
        max-width: 380px;
      }
    }

    /* Core Surfaces & Typography */
    .panel {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 16px;
    }

    @media (min-width: 640px) {
      .panel {
        padding: 20px;
      }
    }

    .panel--focus {
      border-color: var(--line-strong);
    }

    .eyebrow {
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--accent);
      margin-bottom: 6px;
    }

    .section-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 12px;
    }

    .section-head h1 {
      font-size: clamp(1.25rem, 2.5vw, 1.55rem);
      font-weight: 700;
      letter-spacing: -0.015em;
    }

    .section-head h2 {
      font-size: 16px;
      font-weight: 700;
    }

    .sub {
      margin: 4px 0 0;
      font-size: 13.5px;
      color: var(--muted);
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px 16px;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      font-size: 14px;
      font-weight: 650;
      cursor: pointer;
      text-decoration: none;
      -webkit-tap-highlight-color: transparent;
      white-space: nowrap;
    }

    .btn--primary {
      background: var(--accent);
      color: var(--accent-ink);
    }

    .btn--primary:hover {
      background: var(--accent-hover);
    }

    .btn--secondary {
      background: var(--surface);
      border-color: var(--line-strong);
      color: var(--ink);
    }

    .btn--secondary:hover {
      background: var(--surface-2);
    }

    .btn--ghost {
      background: transparent;
      color: var(--ink-2);
      border-color: transparent;
      padding: 8px 10px;
    }

    .btn--ghost:hover {
      background: var(--surface-2);
      color: var(--ink);
    }

    .btn--sm {
      padding: 6px 11px;
      font-size: 13px;
      min-block-size: 34px;
    }

    .btn--block {
      width: 100%;
    }

    .btn[disabled] {
      opacity: 0.48;
      cursor: not-allowed;
    }

    /* Progress Bar */
    .pbar {
      width: 100%;
      height: 6px;
      border-radius: 99px;
      background: var(--line);
      overflow: hidden;
    }

    .pbar > span {
      display: block;
      height: 100%;
      background: var(--accent);
      border-radius: 99px;
    }

    .pbar--good > span {
      background: var(--good);
    }

    /* Onboarding */
    .onb {
      max-width: 560px;
      margin: 12px auto;
      display: grid;
      gap: 16px;
    }

    .stepper {
      display: flex;
      gap: 6px;
    }

    .stepper__bar {
      flex: 1;
      height: 4px;
      border-radius: 99px;
      background: var(--line);
    }

    .stepper__bar.is-on {
      background: var(--accent);
    }

    .choice-list {
      display: grid;
      gap: 8px;
    }

    .choice-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      width: 100%;
      text-align: left;
      padding: 13px 14px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: var(--surface);
      cursor: pointer;
    }

    .choice-row:hover {
      border-color: var(--line-strong);
      background: var(--surface-2);
    }

    .choice-row.is-selected {
      border-color: var(--accent);
      background: var(--surface-tint);
    }

    .choice-row__title {
      font-weight: 650;
      font-size: 15px;
      color: var(--ink);
      display: block;
    }

    .choice-row__meta {
      font-size: 12.5px;
      color: var(--muted);
      display: block;
      margin-top: 2px;
    }

    .search-field {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid var(--line-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--ink);
    }

    /* Home: Resume & Lists */
    .resume-box {
      display: grid;
      gap: 12px;
    }

    .resume-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 6px 12px;
      font-size: 13.5px;
      color: var(--ink-2);
    }

    .list-clean {
      display: grid;
      border-top: 1px solid var(--line);
    }

    .list-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid var(--line);
    }

    .list-row__main {
      flex: 1;
      min-inline-size: 0;
    }

    .list-row__title {
      font-weight: 650;
      font-size: 14.5px;
      color: var(--ink);
      display: block;
    }

    .list-row__sub {
      font-size: 12.5px;
      color: var(--muted);
      display: block;
      margin-top: 2px;
    }

    .list-row__actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    /* Platform & Personal Ledger Grid */
    .ledger {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1px;
      background: var(--line);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      overflow: hidden;
    }

    @media (max-width: 639px) {
      .ledger--5 .ledger__cell:last-child {
        grid-column: 1 / -1;
      }
    }

    @media (min-width: 640px) {
      .ledger--3 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
      .ledger--5 {
        grid-template-columns: repeat(5, minmax(0, 1fr));
      }
    }

    .ledger__cell {
      background: var(--surface);
      padding: 12px 13px;
      min-inline-size: 0;
    }

    .ledger__label {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      font-size: 12px;
      color: var(--muted);
      margin-bottom: 4px;
    }

    .ledger__val {
      font-size: 19px;
      font-weight: 700;
      color: var(--ink);
      font-variant-numeric: tabular-nums;
      display: block;
    }

    .tag {
      display: inline-flex;
      align-items: center;
      padding: 1px 6px;
      border-radius: 4px;
      border: 1px solid var(--line);
      background: var(--surface-2);
      color: var(--ink-2);
      font-size: 11px;
      font-weight: 650;
      white-space: nowrap;
    }

    .tag--demo {
      background: var(--warn-bg);
      color: var(--warn);
      border-color: transparent;
    }

    .tag--accent {
      background: var(--surface-tint);
      color: var(--accent);
      border-color: transparent;
    }

    /* Segmented Filter Controls */
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .toolbar > :not(button, input, select, textarea, a, [role="button"], label) {
      min-inline-size: 0;
    }

    .seg {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 4px;
      padding: 3px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: var(--surface-2);
    }

    .seg button {
      border: 0;
      border-radius: 6px;
      background: transparent;
      color: var(--ink-2);
      padding: 6px 11px;
      min-block-size: 32px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }

    .seg button[aria-pressed="true"] {
      background: var(--surface);
      color: var(--ink);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.06);
    }

    /* Dersler Hierarchy Accordion (Modern Web Guidance pattern) */
    .group-title {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: var(--ink-2);
      padding: 4px 0;
    }

    .tree {
      display: grid;
      gap: 8px;
    }

    .tree details {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      overflow: hidden;
    }

    .tree details details {
      border: 0;
      border-top: 1px solid var(--line);
      border-radius: 0;
      background: var(--surface-2);
    }

    .tree summary {
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 12px 14px;
      cursor: pointer;
      min-block-size: 46px;
    }

    .tree summary::-webkit-details-marker {
      display: none;
    }

    .tree-sum-left {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      flex: 1;
      min-inline-size: 0;
    }

    .chev {
      width: 16px;
      height: 16px;
      margin-top: 3px;
      flex-shrink: 0;
      color: var(--muted);
      transition: transform 0.16s ease;
      transform: rotate(-90deg);
    }

    details[open] > summary .chev {
      transform: rotate(0deg);
      color: var(--ink);
    }

    .tree-title {
      font-weight: 650;
      font-size: 14.5px;
      color: var(--ink);
      display: block;
    }

    .tree-sub {
      font-size: 12px;
      color: var(--muted);
      display: block;
      margin-top: 2px;
    }

    .tree-body {
      border-top: 1px solid var(--line);
      padding: 10px 14px 12px;
      display: grid;
      gap: 8px;
      background: var(--surface);
    }

    .article-list {
      display: grid;
      gap: 6px;
    }

    .article-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 10px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: var(--surface-2);
      font-size: 13px;
    }

    .range-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border: 1px dashed var(--line-strong);
      border-radius: 6px;
      background: var(--surface-2);
      font-size: 12.5px;
    }

    .range-bar input {
      width: 68px;
      padding: 4px 8px;
      min-block-size: 32px;
      border: 1px solid var(--line-strong);
      border-radius: 6px;
      background: var(--surface);
    }

    /* Test Modes Grid */
    .mode-grid {
      display: grid;
      gap: 10px;
    }

    @media (min-width: 640px) {
      .mode-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .mode-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      padding: 15px;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      text-align: left;
    }

    .mode-card__head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }

    .mode-card__title {
      font-size: 15px;
      font-weight: 700;
      color: var(--ink);
    }

    .mode-card__desc {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--muted);
    }

    /* Quiz Screen (Focused Mobile-First Experience) */
    .quiz-wrap {
      max-width: 720px;
      margin: 0 auto;
      display: grid;
      gap: 14px;
    }

    .quiz-head {
      display: grid;
      gap: 10px;
      padding: 12px 14px;
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
    }

    .quiz-head__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }

    .quiz-title {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--ink);
      min-inline-size: 0;
    }

    .quiz-pills {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }

    .q-card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius);
      padding: 18px 16px;
      display: grid;
      gap: 14px;
    }

    @media (min-width: 640px) {
      .q-card {
        padding: 24px 22px;
      }
    }

    .q-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 12.5px;
      color: var(--muted);
      border-bottom: 1px solid var(--line);
      padding-bottom: 10px;
    }

    .q-text {
      margin: 0;
      font-size: 16.5px;
      line-height: 1.62;
      color: var(--ink);
      font-weight: 500;
    }

    .q-table-wrap {
      overflow-x: auto;
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
    }

    .q-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    .q-table th, .q-table td {
      padding: 8px 10px;
      border-bottom: 1px solid var(--line);
      text-align: left;
    }

    .q-table th {
      background: var(--surface-2);
      font-weight: 700;
      color: var(--ink-2);
    }

    .options {
      display: grid;
      gap: 9px;
    }

    .opt {
      display: flex;
      align-items: flex-start;
      gap: 11px;
      width: 100%;
      text-align: left;
      padding: 13px 14px;
      min-block-size: 48px;
      border-radius: var(--radius-sm);
      border: 1.5px solid var(--line);
      background: var(--surface);
      color: var(--ink);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    .opt:hover:not(:disabled) {
      border-color: var(--line-strong);
      background: var(--surface-2);
    }

    .opt__letter {
      width: 26px;
      height: 26px;
      border-radius: 6px;
      border: 1px solid var(--line-strong);
      background: var(--surface-2);
      color: var(--ink-2);
      font-size: 13px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 1px;
    }

    .opt__text {
      flex: 1;
      min-inline-size: 0;
      font-size: 15px;
      line-height: 1.5;
    }

    .opt.is-selected {
      border-color: var(--accent);
      background: var(--surface-tint);
    }

    .opt.is-selected .opt__letter {
      background: var(--accent);
      border-color: var(--accent);
      color: var(--accent-ink);
    }

    .opt.is-correct {
      border-color: var(--good);
      background: var(--good-bg);
    }

    .opt.is-correct .opt__letter {
      background: var(--good);
      border-color: var(--good);
      color: #ffffff;
    }

    .opt.is-wrong {
      border-color: var(--bad);
      background: var(--bad-bg);
    }

    .opt.is-wrong .opt__letter {
      background: var(--bad);
      border-color: var(--bad);
      color: #ffffff;
    }

    .explain {
      border-radius: var(--radius-sm);
      border: 1px solid var(--line);
      background: var(--surface-2);
      padding: 13px 14px;
      display: grid;
      gap: 6px;
      font-size: 14px;
      line-height: 1.55;
    }

    .explain.is-ok {
      border-color: var(--good-line);
      background: var(--good-bg);
    }

    .explain.is-err {
      border-color: var(--bad-line);
      background: var(--bad-bg);
    }

    .q-util-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 6px;
      border-top: 1px solid var(--line);
    }

    /* Sticky Bottom Action Bar in Quiz */
    .quiz-dock {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 35;
      background: var(--surface);
      border-top: 1px solid var(--line);
      padding: 10px 14px max(0.65rem, env(safe-area-inset-bottom, 0px));
    }

    .quiz-dock__inner {
      max-width: 720px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .quiz-dock__nav {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    /* Filters & Booklets */
    .filter-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 8px;
    }

    @media (min-width: 640px) {
      .filter-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    .field {
      display: grid;
      gap: 5px;
    }

    .field label {
      font-size: 12px;
      font-weight: 650;
      color: var(--ink-2);
    }

    .field select, .field input, .field textarea {
      width: 100%;
      padding: 8px 10px;
      border: 1px solid var(--line-strong);
      border-radius: var(--radius-sm);
      background: var(--surface);
      color: var(--ink);
    }

    /* Personal Progress Bars */
    .week-bars {
      display: grid;
      grid-template-columns: repeat(7, minmax(0, 1fr));
      gap: 8px;
      align-items: end;
      height: 112px;
      padding-top: 12px;
    }

    .week-col {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      height: 100%;
      justify-content: flex-end;
    }

    .week-col__bar {
      width: 100%;
      max-width: 28px;
      border-radius: 5px 5px 2px 2px;
      background: var(--accent);
      min-height: 4px;
    }

    .week-col__day {
      font-size: 11px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    .week-col__val {
      font-size: 11px;
      font-weight: 650;
      color: var(--ink-2);
      font-variant-numeric: tabular-nums;
    }

    /* Dialogs & Right Settings Drawer (Modern Web Guidance compliant) */
    dialog {
      border: 1px solid var(--line-strong);
      border-radius: var(--radius);
      background: var(--surface);
      color: var(--ink);
      padding: 0;
      width: min(94vw, 520px);
      max-height: 88svh;
      overflow: hidden;
    }

    dialog[open] {
      display: flex;
      flex-direction: column;
    }

    dialog:modal {
      overscroll-behavior: contain;
    }

    dialog::backdrop {
      background: rgba(12, 20, 32, 0.52);
      overflow: hidden;
      overscroll-behavior: contain;
    }

    dialog.drawer-right {
      margin: 0;
      margin-left: auto;
      width: min(92vw, 390px);
      height: 100svh;
      max-height: 100svh;
      border-radius: 0;
      border-top: 0;
      border-right: 0;
      border-bottom: 0;
    }

    .dlg-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 14px 16px;
      border-bottom: 1px solid var(--line);
      flex-shrink: 0;
    }

    .dlg-head h1 {
      font-size: 16px;
      font-weight: 700;
    }

    .dlg-body {
      padding: 16px;
      overflow-y: auto;
      display: grid;
      gap: 14px;
      flex: 1;
    }

    .dlg-foot {
      padding: 12px 16px;
      border-top: 1px solid var(--line);
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      flex-shrink: 0;
    }

    .palette-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 8px;
    }

    .pal-btn {
      padding: 8px 4px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--line-strong);
      background: var(--surface-2);
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }

    .pal-btn.is-cur {
      border-color: var(--accent);
      outline: 2px solid var(--accent);
    }

    .pal-btn.is-ok {
      background: var(--good-bg);
      border-color: var(--good);
      color: var(--good);
    }

    .pal-btn.is-bad {
      background: var(--bad-bg);
      border-color: var(--bad);
      color: var(--bad);
    }

    .toast {
      position: fixed;
      left: 50%;
      bottom: calc(var(--nav-h) + 14px + env(safe-area-inset-bottom, 0px));
      transform: translateX(-50%);
      z-index: 50;
      background: var(--ink);
      color: var(--bg);
      padding: 9px 14px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      max-width: 90vw;
      text-align: center;
    }

    @media print {
      .topbar, .bottom-nav, .sidebar, .quiz-dock, dialog {
        display: none !important;
      }
      body {
        background: #ffffff;
        color: #000000;
      }
    }
  </style>
</head>
<body>
  <div class="shell" id="shell">
    <header class="topbar">
      <div class="topbar__inner">
        <button type="button" class="brand" id="brand-btn" aria-label="GYS 657 Ana Sayfa">
          <span class="brand__mark">GYS 657</span>
          <span class="brand__text">Sınav Hazırlık</span>
        </button>
        <div class="topbar__actions" id="topbar-actions">
          <button type="button" class="scope-chip" id="open-profile-btn" aria-label="Kurum, sınav türü ve unvan değiştir">
            <span id="scope-chip-text">Adalet Bakanlığı · Yazı İşleri Müdürü</span>
          </button>
          <button type="button" class="icon-btn" id="open-settings-btn" aria-label="Soru ayarları">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.8.99 1.44 1.05H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51.95z"></path>
            </svg>
            <span>Ayarlar</span>
          </button>
        </div>
      </div>
    </header>

    <div class="workspace">
      <nav class="sidebar" id="sidebar-nav" aria-label="Ana menü" hidden></nav>

      <main class="main" id="main" tabindex="-1">
        <!-- JavaScript devre dışı veya yükleme öncesi anlamlı HTML içerik -->
        <section class="view" id="static-fallback">
          <div class="panel panel--focus">
            <div class="eyebrow">Adalet Bakanlığı 2025 PGM (GYS &amp; ÜDS)</div>
            <h1>GYS 657 — Mobil Öncelikli Sınav Hazırlık Platformu</h1>
            <p class="sub">
              20.08.2025 tarihli Personel Genel Müdürlüğü Görevde Yükselme (10 unvan · 80 soru) ve Ünvan Değişikliği (12 unvan · 60 soru) müfredatına göre yapılandırılmış çalışma platformu prototipi.
            </p>
            <div class="ledger ledger--3" style="margin-top:14px;">
              <div class="ledger__cell">
                <div class="ledger__label"><span>Sistem Soru Havuzu</span></div>
                <strong class="ledger__val num">__TOTAL_POOL__</strong>
              </div>
              <div class="ledger__cell">
                <div class="ledger__label"><span>Kayıtlı Mevzuat</span></div>
                <strong class="ledger__val num">__TOTAL_STATUTES__</strong>
              </div>
              <div class="ledger__cell">
                <div class="ledger__label"><span>Madde Kapsamı</span></div>
                <strong class="ledger__val num">__TOTAL_ARTICLES__</strong>
              </div>
            </div>
            <noscript>
              <p class="sub" style="margin-top:12px;color:var(--bad);">
                Etkileşimli soru çözme, kaldığınız yerden devam etme ve kişisel istatistik özelliklerini kullanmak için tarayıcınızda JavaScript'i etkinleştirin.
              </p>
            </noscript>
          </div>
          <div class="panel">
            <h2>Platform Bölümleri</h2>
            <div class="list-clean" style="margin-top:10px;">
              <div class="list-row"><div class="list-row__main"><span class="list-row__title">Ana Sayfa</span><span class="list-row__sub">Kaldığın yerden devam et ve platform özeti</span></div></div>
              <div class="list-row"><div class="list-row__main"><span class="list-row__title">Dersler</span><span class="list-row__sub">Genel Konular ve Mevzuat Konuları hiyerarşisi (ders, ünite, kanun maddesi)</span></div></div>
              <div class="list-row"><div class="list-row__main"><span class="list-row__title">Testler</span><span class="list-row__sub">Hızlı Soru, 60 Saniye Yarış, Karma, Hatalılarım, Kaydettiklerim, Konu Özetleri</span></div></div>
              <div class="list-row"><div class="list-row__main"><span class="list-row__title">Kitapçıklar</span><span class="list-row__sub">Deneme kitapçıkları, süreler/cezalar tabloları ve resmî çıkmış sınav arşivi</span></div></div>
              <div class="list-row"><div class="list-row__main"><span class="list-row__title">İlerlemem</span><span class="list-row__sub">Kişisel doğruluk oranı, konu başarısı ve tekrar hedefleri</span></div></div>
            </div>
          </div>
        </section>
      </main>
    </div>

    <nav class="bottom-nav" id="bottom-nav" aria-label="Alt gezinme menüsü" hidden></nav>
  </div>

  <!-- Sağdan Açılan Soru Ayarları Çekmecesi -->
  <dialog class="drawer-right" id="settings-dialog" aria-labelledby="settings-title">
    <div class="dlg-head">
      <h1 id="settings-title">Soru ve Çalışma Ayarları</h1>
      <button type="button" class="btn btn--secondary btn--sm" id="settings-close-btn" autofocus>Kapat</button>
    </div>
    <div class="dlg-body" id="settings-body"></div>
    <div class="dlg-foot">
      <button type="button" class="btn btn--primary btn--sm" id="settings-save-btn">Uygula</button>
    </div>
  </dialog>

  <!-- Kurum / Sınav Türü / Unvan Değiştir -->
  <dialog id="profile-dialog" aria-labelledby="profile-title">
    <div class="dlg-head">
      <h1 id="profile-title">Sınav ve Unvan Seçimi</h1>
      <button type="button" class="btn btn--secondary btn--sm" id="profile-close-btn" autofocus>Kapat</button>
    </div>
    <div class="dlg-body" id="profile-body"></div>
  </dialog>

  <!-- Hatalı Soru Bildir -->
  <dialog id="report-dialog" aria-labelledby="report-title">
    <div class="dlg-head">
      <h1 id="report-title">Hatalı Soruyu Bildir</h1>
      <button type="button" class="btn btn--secondary btn--sm" id="report-close-btn">Kapat</button>
    </div>
    <form class="dlg-body" id="report-form">
      <p class="sub" id="report-q-ref" style="margin:0;"></p>
      <div class="field">
        <label for="report-reason">Bildirim türü</label>
        <select id="report-reason">
          <option value="mevzuat">Mevzuat değişikliği / güncel değil</option>
          <option value="cevap">Cevap anahtarı hatalı</option>
          <option value="ifade">Yazım veya ifade hatası</option>
          <option value="diger">Diğer</option>
        </select>
      </div>
      <div class="field">
        <label for="report-note">Açıklama (en az 10 karakter)</label>
        <textarea id="report-note" rows="3" required minlength="10" maxlength="800" placeholder="İlgili kanun maddesini ve gördüğünüz hatayı kısaca yazın."></textarea>
      </div>
      <div class="dlg-foot" style="padding:0;border:0;">
        <button type="submit" class="btn btn--primary btn--sm">Bildirimi Kaydet</button>
      </div>
    </form>
  </dialog>

  <!-- Soru Paleti -->
  <dialog id="palette-dialog" aria-labelledby="palette-title">
    <div class="dlg-head">
      <h1 id="palette-title">Soru Paleti</h1>
      <button type="button" class="btn btn--secondary btn--sm" id="palette-close-btn" autofocus>Kapat</button>
    </div>
    <div class="dlg-body" id="palette-body"></div>
  </dialog>

  <!-- Kitapçık / Süre / Ceza / Kart Kaynak Görüntüleyici -->
  <dialog id="resource-dialog" aria-labelledby="resource-title">
    <div class="dlg-head">
      <h1 id="resource-title">Kaynak Tablosu</h1>
      <div style="display:flex;gap:6px;">
        <button type="button" class="btn btn--secondary btn--sm" id="resource-print-btn">Yazdır / PDF</button>
        <button type="button" class="btn btn--secondary btn--sm" id="resource-close-btn" autofocus>Kapat</button>
      </div>
    </div>
    <div class="dlg-body" id="resource-body"></div>
  </dialog>

  <script id="gys-embedded-data" type="application/json">__EMBEDDED_JSON__</script>
  <script>
    (function () {
      'use strict';

      var STORE_KEY = 'gys657_state_v1';
      var memoryFallback = {};

      function safeGet(k) {
        try {
          if (window.localStorage) return window.localStorage.getItem(k);
        } catch (e) {}
        return Object.prototype.hasOwnProperty.call(memoryFallback, k) ? memoryFallback[k] : null;
      }

      function safeSet(k, v) {
        memoryFallback[k] = v;
        try {
          if (window.localStorage) window.localStorage.setItem(k, v);
        } catch (e) {}
      }

      function safeRemove(k) {
        delete memoryFallback[k];
        try {
          if (window.localStorage) window.localStorage.removeItem(k);
        } catch (e) {}
      }

      function esc(str) {
        return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
      }

      function fmtNum(n) {
        var v = Number(n) || 0;
        try {
          return v.toLocaleString('tr-TR');
        } catch (e) {
          return String(v);
        }
      }

      function fmtTime(sec) {
        var s = Math.max(0, Math.floor(Number(sec) || 0));
        var m = Math.floor(s / 60);
        var r = s % 60;
        return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
      }

      function relativeTime(iso) {
        if (!iso) return 'Az önce';
        var t = new Date(iso).getTime();
        if (!t) return 'Az önce';
        var diff = Math.max(0, Math.floor((Date.now() - t) / 1000));
        if (diff < 60) return 'Az önce';
        if (diff < 3600) return Math.floor(diff / 60) + ' dk önce';
        if (diff < 86400) return Math.floor(diff / 3600) + ' sa önce';
        return Math.floor(diff / 86400) + ' gün önce';
      }

      function dayKey(ts) {
        var d = ts ? new Date(ts) : new Date();
        var y = d.getFullYear();
        var m = d.getMonth() + 1;
        var day = d.getDate();
        return y + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
      }

      function uid(prefix) {
        return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
      }

      var dataEl = document.getElementById('gys-embedded-data');
      var DATA = null;
      try {
        DATA = JSON.parse(dataEl ? dataEl.textContent : '{}');
      } catch (err) {
        return;
      }
      if (!DATA || !DATA.institutions || !DATA.questions) return;

      var Q_BY_ID = {};
      var Q_BY_BOLUM = {};
      var i, q;
      for (i = 0; i < DATA.questions.length; i++) {
        q = DATA.questions[i];
        Q_BY_ID[q.id] = q;
        if (!Q_BY_BOLUM[q.b]) Q_BY_BOLUM[q.b] = [];
        Q_BY_BOLUM[q.b].push(q);
      }

      function defaultState() {
        return {
          version: 1,
          userId: uid('yerel'),
          prefs: {
            institutionId: 'adalet-bakanligi',
            examTypeId: 'adalet-pgm-gys',
            titleId: 'yazi-isleri-muduru',
            remembered: false,
            theme: 'light'
          },
          settings: {
            questionCount: 20,
            durationMin: 0,
            optionCount: 5,
            difficulty: '',
            order: 'shuffle',
            instantCheck: false
          },
          sessions: [],
          activeSessionId: null,
          savedIds: {},
          questionStats: {},
          dailyStats: {},
          reports: []
        };
      }

      function loadState() {
        var base = defaultState();
        var raw = safeGet(STORE_KEY);
        if (!raw) return base;
        try {
          var parsed = JSON.parse(raw);
          if (!parsed || typeof parsed !== 'object') return base;
          if (parsed.userId) base.userId = parsed.userId;
          if (parsed.prefs) {
            for (var pk in parsed.prefs) {
              if (Object.prototype.hasOwnProperty.call(parsed.prefs, pk)) base.prefs[pk] = parsed.prefs[pk];
            }
          }
          if (parsed.settings) {
            for (var sk in parsed.settings) {
              if (Object.prototype.hasOwnProperty.call(parsed.settings, sk)) base.settings[sk] = parsed.settings[sk];
            }
          }
          if (Array.isArray(parsed.sessions)) base.sessions = parsed.sessions;
          if (parsed.activeSessionId) base.activeSessionId = parsed.activeSessionId;
          if (parsed.savedIds && typeof parsed.savedIds === 'object') base.savedIds = parsed.savedIds;
          if (parsed.questionStats && typeof parsed.questionStats === 'object') base.questionStats = parsed.questionStats;
          if (parsed.dailyStats && typeof parsed.dailyStats === 'object') base.dailyStats = parsed.dailyStats;
          if (Array.isArray(parsed.reports)) base.reports = parsed.reports;
        } catch (e) {}
        return base;
      }

      var state = loadState();
      var ui = {
        screen: state.prefs.remembered ? 'home' : 'onboarding',
        onbStep: 1,
        onbSearch: '',
        courseSearch: '',
        courseGroup: 'all',
        allExpanded: false,
        bookletFilters: {
          institutionId: 'all',
          examTypeId: 'all',
          titleId: 'all',
          year: 'all',
          kind: 'all'
        },
        activeQuizId: null,
        lastResultId: null,
        summaryKanun: 'all',
        quizTick: null
      };

      function saveState() {
        safeSet(STORE_KEY, JSON.stringify(state));
      }

      function applyTheme() {
        if (state.prefs.theme === 'dark') {
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.documentElement.removeAttribute('data-theme');
        }
      }

      function findInstitution(id) {
        for (var j = 0; j < DATA.institutions.length; j++) {
          if (DATA.institutions[j].id === id) return DATA.institutions[j];
        }
        return DATA.institutions[0];
      }

      function findExam(inst, id) {
        var list = (inst && inst.sinavlar) || [];
        for (var j = 0; j < list.length; j++) {
          if (list[j].id === id) return list[j];
        }
        return list[0];
      }

      function findTitle(exam, id) {
        var list = (exam && exam.unvanlar) || [];
        for (var j = 0; j < list.length; j++) {
          if (list[j].id === id) return list[j];
        }
        return list[0];
      }

      function currentContext() {
        var inst = findInstitution(state.prefs.institutionId);
        var exam = findExam(inst, state.prefs.examTypeId);
        var title = findTitle(exam, state.prefs.titleId);
        return { inst: inst, exam: exam, title: title };
      }

      function collectQuestionsForBolums(bolums) {
        var set = {};
        var res = [];
        var bSet = {};
        var idx;
        for (idx = 0; idx < bolums.length; idx++) bSet[bolums[idx]] = true;
        for (idx = 0; idx < DATA.questions.length; idx++) {
          var item = DATA.questions[idx];
          if ((!bolums.length || bSet[item.b]) && !set[item.id]) {
            set[item.id] = true;
            res.push(item);
          }
        }
        return res;
      }

      function collectTitleBolums(title, groupFilter) {
        var out = [];
        var seen = {};
        var groups = [];
        if (groupFilter === 'all' || groupFilter === 'genel') groups = groups.concat(title.genel || []);
        if (groupFilter === 'all' || groupFilter === 'mevzuat') groups = groups.concat(title.mevzuat || []);
        for (var a = 0; a < groups.length; a++) {
          var bs = groups[a].bolumler || [];
          for (var b = 0; b < bs.length; b++) {
            if (!seen[bs[b]]) {
              seen[bs[b]] = true;
              out.push(bs[b]);
            }
          }
        }
        return out;
      }

      function fullPoolTotal(bolums) {
        var counts = DATA.systemMeta.fullBolumCounts || {};
        if (!bolums || !bolums.length) return DATA.systemMeta.totalPoolQuestions || DATA.questions.length;
        var sum = 0;
        for (var j = 0; j < bolums.length; j++) {
          sum += counts[bolums[j]] || 0;
        }
        return sum;
      }

      function shuffleArray(arr) {
        var copy = arr.slice();
        for (var j = copy.length - 1; j > 0; j--) {
          var r = Math.floor(Math.random() * (j + 1));
          var tmp = copy[j];
          copy[j] = copy[r];
          copy[r] = tmp;
        }
        return copy;
      }

      function buildOptionsForQuestion(question, optCount) {
        var correctList = shuffleArray(question.d || []);
        var wrongList = shuffleArray(question.y || []);
        var takeCorrect = correctList.slice(0, 1);
        var needWrong = Math.max(1, (Number(optCount) || 5) - 1);
        var takeWrong = wrongList.slice(0, needWrong);
        var combined = [];
        var cIdx, wIdx;
        for (cIdx = 0; cIdx < takeCorrect.length; cIdx++) {
          combined.push({ text: takeCorrect[cIdx], ok: true });
        }
        for (wIdx = 0; wIdx < takeWrong.length; wIdx++) {
          combined.push({ text: takeWrong[wIdx], ok: false });
        }
        return shuffleArray(combined);
      }

      function showToast(msg) {
        var old = document.getElementById('app-toast');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        var el = document.createElement('div');
        el.id = 'app-toast';
        el.className = 'toast';
        el.setAttribute('role', 'status');
        el.textContent = msg;
        document.body.appendChild(el);
        setTimeout(function () {
          if (el && el.parentNode) el.parentNode.removeChild(el);
        }, 2600);
      }

      /* Safe native dialog open/close + Safari backdrop outside-tap fallback */
      function wireDialogDismiss(dlg, onBeforeClose) {
        if (!dlg) return;
        var pressedOutside = false;
        function isOutside(e) {
          var r = dlg.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        }
        dlg.addEventListener('pointerdown', function (e) {
          pressedOutside = isOutside(e);
        });
        dlg.addEventListener('pointerup', function (e) {
          if (pressedOutside && isOutside(e)) {
            if (onBeforeClose) onBeforeClose();
            if (dlg.open) dlg.close();
          }
          pressedOutside = false;
        });
      }

      function startSession(opts) {
        var ctx = currentContext();
        var pool = opts.questions ? opts.questions.slice() : collectQuestionsForBolums(opts.bolums || collectTitleBolums(ctx.title, 'all'));
        var diffFilter = opts.ignoreDifficulty ? '' : state.settings.difficulty;
        if (diffFilter) {
          var filtered = [];
          for (var f = 0; f < pool.length; f++) {
            if (pool[f].z === diffFilter) filtered.push(pool[f]);
          }
          if (filtered.length) pool = filtered;
        }

        if (!pool.length) {
          showToast('Bu kapsam için uygun soru bulunamadı.');
          return;
        }

        var orderPref = opts.order || state.settings.order;
        if (orderPref === 'unsolved') {
          pool.sort(function (a, b) {
            var sa = (state.questionStats[a.id] && state.questionStats[a.id].cozum) || 0;
            var sb = (state.questionStats[b.id] && state.questionStats[b.id].cozum) || 0;
            return sa - sb;
          });
        } else if (orderPref === 'madde') {
          pool.sort(function (a, b) {
            return String(a.m || '').localeCompare(String(b.m || ''), 'tr');
          });
        } else {
          pool = shuffleArray(pool);
        }

        var desiredCount = opts.count != null ? Number(opts.count) : Number(state.settings.questionCount);
        if (desiredCount > 0 && pool.length > desiredCount) {
          pool = pool.slice(0, desiredCount);
        }

        var optCount = Number(opts.optionCount || state.settings.optionCount) || 5;
        var qOrder = [];
        var optionCache = {};
        for (var idx = 0; idx < pool.length; idx++) {
          var qid = pool[idx].id;
          qOrder.push(qid);
          optionCache[qid] = buildOptionsForQuestion(pool[idx], optCount);
        }

        var durSec = 0;
        if (opts.timerSec != null) {
          durSec = Number(opts.timerSec) || 0;
        } else if (Number(state.settings.durationMin) > 0) {
          durSec = Number(state.settings.durationMin) * 60;
        }

        var sess = {
          sessionId: uid('ses'),
          userId: state.userId,
          institutionId: ctx.inst.id,
          institutionName: ctx.inst.ad,
          examTypeId: ctx.exam.id,
          examTypeName: ctx.exam.ad,
          titleId: ctx.title.id,
          titleName: ctx.title.ad,
          curriculumVersion: DATA.systemMeta.curriculumVersion,
          testMode: opts.mode || 'Normal Soru Çözme',
          courseId: opts.courseId || 'mufredat',
          courseName: opts.courseName || (ctx.title.ad + ' Müfredatı'),
          topicName: opts.topicName || 'Karma Kapsam',
          bookletId: opts.bookletId || null,
          questionIds: qOrder,
          questionOrder: qOrder,
          optionCache: optionCache,
          currentIndex: 0,
          currentQuestionId: qOrder[0],
          answers: {},
          checkedIds: {},
          savedIds: {},
          status: 'paused',
          raceScore: 0,
          timerSec: durSec,
          timerRemainingSec: durSec,
          createdAt: new Date().toISOString(),
          lastUpdatedAt: new Date().toISOString()
        };

        state.sessions.unshift(sess);
        state.activeSessionId = sess.sessionId;
        saveState();
        ui.activeQuizId = sess.sessionId;
        ui.screen = 'quiz';
        render();
        startQuizTimerIfNeeded();
      }

      function getSession(id) {
        for (var j = 0; j < state.sessions.length; j++) {
          if (state.sessions[j].sessionId === id) return state.sessions[j];
        }
        return null;
      }

      function stopQuizTimer() {
        if (ui.quizTick) {
          clearInterval(ui.quizTick);
          ui.quizTick = null;
        }
      }

      function startQuizTimerIfNeeded() {
        stopQuizTimer();
        var sess = getSession(ui.activeQuizId);
        if (!sess || sess.status !== 'paused' || !(sess.timerRemainingSec > 0)) return;
        ui.quizTick = setInterval(function () {
          var s = getSession(ui.activeQuizId);
          if (!s || ui.screen !== 'quiz' || s.status !== 'paused') {
            stopQuizTimer();
            return;
          }
          s.timerRemainingSec = Math.max(0, (Number(s.timerRemainingSec) || 0) - 1);
          s.lastUpdatedAt = new Date().toISOString();
          var timerEl = document.getElementById('quiz-timer-val');
          if (timerEl) timerEl.textContent = fmtTime(s.timerRemainingSec);
          if (s.timerRemainingSec % 5 === 0) saveState();
          if (s.timerRemainingSec <= 0) {
            stopQuizTimer();
            finishSession(s.sessionId);
          }
        }, 1000);
      }

      function touchSession(sess) {
        if (!sess) return;
        sess.lastUpdatedAt = new Date().toISOString();
        if (sess.questionIds && sess.questionIds[sess.currentIndex]) {
          sess.currentQuestionId = sess.questionIds[sess.currentIndex];
        }
        saveState();
      }

      function finishSession(sessionId) {
        stopQuizTimer();
        var sess = getSession(sessionId);
        if (!sess) return;
        // Seçilmiş ama henüz kontrol edilmemiş cevapları bitişte otomatik değerlendir
        for (var j = 0; j < sess.questionIds.length; j++) {
          var qid = sess.questionIds[j];
          if (sess.answers[qid] != null && !sess.checkedIds[qid]) {
            commitAnswerCheck(sess, qid, true);
          }
        }
        sess.status = 'completed';
        sess.completedAt = new Date().toISOString();
        sess.lastUpdatedAt = sess.completedAt;
        if (state.activeSessionId === sess.sessionId) {
          state.activeSessionId = null;
        }
        saveState();
        ui.lastResultId = sess.sessionId;
        ui.screen = 'result';
        render();
      }

      function commitAnswerCheck(sess, qid, silent) {
        if (!sess || sess.answers[qid] == null) return;
        if (sess.checkedIds[qid]) return;
        var opts = sess.optionCache[qid] || [];
        var chosenIdx = sess.answers[qid];
        var chosenOpt = opts[chosenIdx];
        var isOk = Boolean(chosenOpt && chosenOpt.ok);
        sess.checkedIds[qid] = true;

        var qs = state.questionStats[qid] || { cozum: 0, dogru: 0, yanlis: 0, bekleyenHata: false, sonTarih: '' };
        qs.cozum += 1;
        if (isOk) {
          qs.dogru += 1;
          qs.bekleyenHata = false;
        } else {
          qs.yanlis += 1;
          qs.bekleyenHata = true;
        }
        qs.sonTarih = new Date().toISOString();
        state.questionStats[qid] = qs;

        var dk = dayKey();
        var ds = state.dailyStats[dk] || { cozum: 0, dogru: 0, yanlis: 0 };
        ds.cozum += 1;
        if (isOk) ds.dogru += 1;
        else ds.yanlis += 1;
        state.dailyStats[dk] = ds;

        if (sess.testMode === '60 Saniye Yarış') {
          sess.raceScore = (sess.raceScore || 0) + (isOk ? 10 : -3);
        }

        touchSession(sess);
        if (!silent) render();
      }

      function resumeSession(sessionId) {
        var sess = getSession(sessionId);
        if (!sess) return;
        sess.status = 'paused';
        state.activeSessionId = sess.sessionId;
        saveState();
        ui.activeQuizId = sess.sessionId;
        ui.screen = 'quiz';
        render();
        startQuizTimerIfNeeded();
      }

      function deleteSession(sessionId) {
        var next = [];
        for (var j = 0; j < state.sessions.length; j++) {
          if (state.sessions[j].sessionId !== sessionId) next.push(state.sessions[j]);
        }
        state.sessions = next;
        if (state.activeSessionId === sessionId) state.activeSessionId = null;
        saveState();
        render();
      }

      function pausedSessions() {
        var list = [];
        for (var j = 0; j < state.sessions.length; j++) {
          if (state.sessions[j].status === 'paused') list.push(state.sessions[j]);
        }
        list.sort(function (a, b) {
          return String(b.lastUpdatedAt || '').localeCompare(String(a.lastUpdatedAt || ''));
        });
        return list;
      }

      function completedSessions() {
        var list = [];
        for (var j = 0; j < state.sessions.length; j++) {
          if (state.sessions[j].status === 'completed') list.push(state.sessions[j]);
        }
        list.sort(function (a, b) {
          return String(b.lastUpdatedAt || '').localeCompare(String(a.lastUpdatedAt || ''));
        });
        return list;
      }

      function sessionAnsweredCount(sess) {
        if (!sess) return 0;
        var count = 0;
        for (var j = 0; j < sess.questionIds.length; j++) {
          var qid = sess.questionIds[j];
          if (sess.checkedIds[qid] || sess.answers[qid] != null) count++;
        }
        return count;
      }

      function getMistakeQuestions(onlyPending) {
        var out = [];
        for (var qid in state.questionStats) {
          if (!Object.prototype.hasOwnProperty.call(state.questionStats, qid)) continue;
          var st = state.questionStats[qid];
          if (onlyPending ? st.bekleyenHata : st.yanlis > 0) {
            if (Q_BY_ID[qid]) out.push(Q_BY_ID[qid]);
          }
        }
        return out;
      }

      function getSavedQuestions() {
        var out = [];
        for (var qid in state.savedIds) {
          if (state.savedIds[qid] && Q_BY_ID[qid]) out.push(Q_BY_ID[qid]);
        }
        return out;
      }

      function buildNavHtml() {
        var tabs = [
          {
            id: 'home',
            label: 'Ana Sayfa',
            svg: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'
          },
          {
            id: 'courses',
            label: 'Dersler',
            svg: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'
          },
          {
            id: 'tests',
            label: 'Testler',
            svg: '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>'
          },
          {
            id: 'booklets',
            label: 'Kitapçıklar',
            svg: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'
          },
          {
            id: 'progress',
            label: 'İlerlemem',
            svg: '<path d="M4 19h16"/><path d="M7 16V9"/><path d="M12 16V5"/><path d="M17 16v-4"/>'
          }
        ];
        var html = '';
        for (var j = 0; j < tabs.length; j++) {
          var t = tabs[j];
          var cur = ui.screen === t.id ? ' aria-current="page"' : '';
          html += '<button type="button" class="nav-item" data-nav="' + t.id + '"' + cur + '>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true">' + t.svg + '</svg>' +
            '<span>' + t.label + '</span></button>';
        }
        return html;
      }

      /* ---------------- SCREENS ---------------- */

      function renderOnboarding() {
        var ctx = currentContext();
        var step = ui.onbStep;
        var bars = '';
        for (var b = 1; b <= 4; b++) {
          bars += '<span class="stepper__bar' + (b <= step ? ' is-on' : '') + '"></span>';
        }

        var body = '';
        if (step === 1) {
          var qStr = ui.onbSearch.toLowerCase();
          var instRows = '';
          for (var j = 0; j < DATA.institutions.length; j++) {
            var inst = DATA.institutions[j];
            if (qStr && inst.ad.toLowerCase().indexOf(qStr) === -1) continue;
            var sel = state.prefs.institutionId === inst.id ? ' is-selected' : '';
            instRows += '<button type="button" class="choice-row' + sel + '" data-onb-inst="' + esc(inst.id) + '">' +
              '<div><span class="choice-row__title">' + esc(inst.ad) + '</span>' +
              '<span class="choice-row__meta">' + esc(inst.alt) + ' · ' + inst.sinavlar.length + ' sınav türü</span></div>' +
              '<span class="tag">Seç</span></button>';
          }
          body = '<h1>Kurumunu Seç</h1>' +
            '<p class="sub">Hazırlandığın kamu kurumunu seçerek resmî sınav kapsamını yükle. Sistem ileride sınırsız sayıda yeni kurumu aynı yapıda destekler.</p>' +
            '<input type="search" class="search-field" id="onb-search-input" value="' + esc(ui.onbSearch) + '" placeholder="Kurum ara (ör. Adalet Bakanlığı)..." aria-label="Kurum ara" />' +
            '<div class="choice-list">' + (instRows || '<p class="sub">Eşleşen kurum bulunamadı.</p>') + '</div>';
        } else if (step === 2) {
          var exRows = '';
          for (var eIdx = 0; eIdx < ctx.inst.sinavlar.length; eIdx++) {
            var ex = ctx.inst.sinavlar[eIdx];
            var exSel = state.prefs.examTypeId === ex.id ? ' is-selected' : '';
            exRows += '<button type="button" class="choice-row' + exSel + '" data-onb-exam="' + esc(ex.id) + '">' +
              '<div><span class="choice-row__title">' + esc(ex.ad) + '</span>' +
              '<span class="choice-row__meta">' + esc(ex.alt) + ' · ' + ex.unvanlar.length + ' unvan</span></div>' +
              '<span class="tag">Devam</span></button>';
          }
          body = '<h1>Sınav Türünü Seç</h1>' +
            '<p class="sub">' + esc(ctx.inst.ad) + ' için girmek istediğin yazılı sınav türünü seç.</p>' +
            '<div class="choice-list">' + exRows + '</div>' +
            '<div style="display:flex;justify-content:flex-start;"><button type="button" class="btn btn--ghost btn--sm" data-onb-step="1">← Kuruma dön</button></div>';
        } else if (step === 3) {
          var tQuery = ui.onbSearch.toLowerCase();
          var tRows = '';
          for (var uIdx = 0; uIdx < ctx.exam.unvanlar.length; uIdx++) {
            var u = ctx.exam.unvanlar[uIdx];
            if (tQuery && u.ad.toLowerCase().indexOf(tQuery) === -1) continue;
            var uSel = state.prefs.titleId === u.id ? ' is-selected' : '';
            var tBolums = collectTitleBolums(u, 'all');
            tRows += '<button type="button" class="choice-row' + uSel + '" data-onb-title="' + esc(u.id) + '">' +
              '<div><span class="choice-row__title">' + esc(u.ad) + '</span>' +
              '<span class="choice-row__meta num">' + u.soru + ' soru · ' + u.dk + ' dk resmî sınav · Havuz: ' + fmtNum(fullPoolTotal(tBolums)) + ' soru</span></div>' +
              '<span class="tag">Seç</span></button>';
          }
          body = '<h1>Unvanını Seç</h1>' +
            '<p class="sub">' + esc(ctx.exam.ad) + ' resmî ilan kapsamındaki unvanını seç.</p>' +
            '<input type="search" class="search-field" id="onb-search-input" value="' + esc(ui.onbSearch) + '" placeholder="Unvan ara (ör. Yazı İşleri Müdürü, Şef, Zabıt Kâtibi)..." aria-label="Unvan ara" />' +
            '<div class="choice-list">' + (tRows || '<p class="sub">Eşleşen unvan bulunamadı.</p>') + '</div>' +
            '<div style="display:flex;justify-content:flex-start;"><button type="button" class="btn btn--ghost btn--sm" data-onb-step="2">← Sınav türüne dön</button></div>';
        } else {
          var genCount = (ctx.title.genel || []).length;
          var mevCount = (ctx.title.mevzuat || []).length;
          var bCount = collectTitleBolums(ctx.title, 'all');
          body = '<h1>Hazırsın</h1>' +
            '<p class="sub">Seçtiğin unvana göre Genel Konular ve Mevzuat Konuları müfredatın hazırlandı.</p>' +
            '<div class="panel" style="background:var(--surface-2);padding:14px;">' +
              '<div class="list-row" style="padding-top:0;"><div class="list-row__main"><span class="list-row__sub">Kurum</span><span class="list-row__title">' + esc(ctx.inst.ad) + '</span></div></div>' +
              '<div class="list-row"><div class="list-row__main"><span class="list-row__sub">Sınav Türü</span><span class="list-row__title">' + esc(ctx.exam.ad) + '</span></div></div>' +
              '<div class="list-row"><div class="list-row__main"><span class="list-row__sub">Unvan</span><span class="list-row__title">' + esc(ctx.title.ad) + '</span></div></div>' +
              '<div class="list-row" style="border-bottom:0;padding-bottom:0;"><div class="list-row__main"><span class="list-row__sub">Müfredat ve Havuz</span><span class="list-row__title num">' + genCount + ' Genel · ' + mevCount + ' Mevzuat başlığı · ' + fmtNum(fullPoolTotal(bCount)) + ' soru kapsamı</span></div></div>' +
            '</div>' +
            '<label style="display:flex;align-items:flex-start;gap:10px;padding:12px;border:1px solid var(--line);border-radius:8px;cursor:pointer;">' +
              '<input type="checkbox" id="onb-remember-chk" checked style="margin-top:3px;width:18px;height:18px;" />' +
              '<span><strong>Bu seçimlerimi hatırla</strong><br><span class="sub" style="display:block;margin-top:2px;">Sonraki girişlerde doğrudan çalışma ekranına açılır. Ayarlardan istediğin zaman değiştirebilirsin.</span></span>' +
            '</label>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
              '<button type="button" class="btn btn--ghost btn--sm" data-onb-step="3">← Geri</button>' +
              '<button type="button" class="btn btn--primary" id="onb-finish-btn">Çalışmaya Başla</button>' +
            '</div>';
        }

        return '<section class="onb">' +
          '<div class="panel">' +
            '<div class="eyebrow">Adım ' + step + ' / 4 · İlk Kurulum</div>' +
            '<div class="stepper" style="margin-bottom:14px;">' + bars + '</div>' +
            '<div style="display:grid;gap:14px;">' + body + '</div>' +
          '</div>' +
        '</section>';
      }

      function renderHome() {
        var ctx = currentContext();
        var paused = pausedSessions();
        var latest = paused[0] || null;
        var rest = paused.slice(1);
        var titleBolums = collectTitleBolums(ctx.title, 'all');
        var available = collectQuestionsForBolums(titleBolums);
        var dStats = DATA.demoPlatformStats;

        var primaryBlock = '';
        if (latest) {
          var total = latest.questionIds.length || 1;
          var done = sessionAnsweredCount(latest);
          var pct = Math.min(100, Math.round((done / total) * 100));
          primaryBlock = '<section class="panel panel--focus resume-box" aria-labelledby="resume-heading">' +
            '<div class="section-head">' +
              '<div>' +
                '<div class="eyebrow">Kaldığım Yerden Devam Et</div>' +
                '<h1 id="resume-heading" style="font-size:1.35rem;">' + esc(latest.courseName) + '</h1>' +
                '<p class="sub">' + esc(latest.topicName) + (latest.testMode ? ' · ' + esc(latest.testMode) : '') + '</p>' +
              '</div>' +
              '<span class="tag tag--accent num">%' + pct + '</span>' +
            '</div>' +
            '<div class="pbar"><span style="width:' + pct + '%"></span></div>' +
            '<div class="resume-meta">' +
              '<span class="num"><strong>' + done + ' / ' + total + '</strong> soru tamamlandı — %' + pct + '</span>' +
              '<span>Son çalışma: ' + esc(relativeTime(latest.lastUpdatedAt)) + '</span>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
              '<button type="button" class="btn btn--primary" data-resume="' + esc(latest.sessionId) + '">Kaldığım yerden devam et</button>' +
              '<button type="button" class="btn btn--secondary" data-nav="courses">Ders seç</button>' +
            '</div>' +
          '</section>';
        } else {
          primaryBlock = '<section class="panel panel--focus resume-box" aria-labelledby="start-heading">' +
            '<div>' +
              '<div class="eyebrow">' + esc(ctx.inst.ad) + ' · ' + esc(ctx.exam.ad) + '</div>' +
              '<h1 id="start-heading" style="font-size:1.35rem;">' + esc(ctx.title.ad) + '</h1>' +
              '<p class="sub num">' + ctx.title.soru + ' soruluk resmî sınav kapsamı · Örnek havuzda ' + available.length + ' / resmî toplamda ' + fmtNum(fullPoolTotal(titleBolums)) + ' soru hazır.</p>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:8px;">' +
              '<button type="button" class="btn btn--primary" id="home-quick-start">Soru çözmeye başla</button>' +
              '<button type="button" class="btn btn--secondary" data-nav="courses">Müfredata göz at</button>' +
            '</div>' +
          '</section>';
        }

        var pausedListHtml = '';
        if (rest.length) {
          var items = '';
          for (var rIdx = 0; rIdx < rest.length; rIdx++) {
            var ps = rest[rIdx];
            var pdone = sessionAnsweredCount(ps);
            var ptot = ps.questionIds.length || 1;
            var ppct = Math.round((pdone / ptot) * 100);
            items += '<div class="list-row">' +
              '<div class="list-row__main">' +
                '<span class="list-row__title">' + esc(ps.courseName) + '</span>' +
                '<span class="list-row__sub num">' + esc(ps.topicName) + ' · ' + pdone + '/' + ptot + ' soru (%' + ppct + ') · ' + esc(relativeTime(ps.lastUpdatedAt)) + '</span>' +
              '</div>' +
              '<div class="list-row__actions">' +
                '<button type="button" class="btn btn--secondary btn--sm" data-resume="' + esc(ps.sessionId) + '">Devam et</button>' +
                '<button type="button" class="btn btn--ghost btn--sm" data-del-session="' + esc(ps.sessionId) + '" aria-label="Çalışmayı kaldır">Sil</button>' +
              '</div>' +
            '</div>';
          }
          pausedListHtml = '<section class="panel" aria-labelledby="ongoing-heading">' +
            '<div class="section-head"><h2 id="ongoing-heading">Devam Eden Çalışmalarım</h2><span class="tag num">' + rest.length + ' diğer</span></div>' +
            '<div class="list-clean" style="margin-top:10px;">' + items + '</div>' +
          '</section>';
        }

        var platformBlock = '<section class="panel" aria-labelledby="platform-stats-heading">' +
          '<div class="section-head" style="margin-bottom:12px;">' +
            '<div>' +
              '<h2 id="platform-stats-heading">Platform İstatistikleri</h2>' +
              '<p class="sub">Sistem havuzu gerçek verilerden oluşur; canlı kullanım sayıları sunucu bağlantısı öncesi demo değerleridir.</p>' +
            '</div>' +
          '</div>' +
          '<div class="ledger ledger--3">' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Sistemdeki toplam soru</span><span class="tag">Gerçek</span></div><strong class="ledger__val">' + fmtNum(DATA.systemMeta.totalPoolQuestions) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Bugün çözülen</span><span class="tag tag--demo">Demo</span></div><strong class="ledger__val">' + fmtNum(dStats.solvedToday) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Bu hafta çözülen</span><span class="tag tag--demo">Demo</span></div><strong class="ledger__val">' + fmtNum(dStats.solvedWeek) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Bu ay çözülen</span><span class="tag tag--demo">Demo</span></div><strong class="ledger__val">' + fmtNum(dStats.solvedMonth) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Bu yıl çözülen</span><span class="tag tag--demo">Demo</span></div><strong class="ledger__val">' + fmtNum(dStats.solvedYear) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Tüm zamanlar</span><span class="tag tag--demo">Demo</span></div><strong class="ledger__val">' + fmtNum(dStats.solvedAllTime) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Şu anda soru çözen</span><span class="tag tag--demo">Demo</span></div><strong class="ledger__val">' + fmtNum(dStats.activeUsersNow) + ' kullanıcı</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Prototipte gömülü soru</span><span class="tag">Gerçek</span></div><strong class="ledger__val">' + fmtNum(DATA.systemMeta.embeddedQuestions) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Resmî ilan sürümü</span><span class="tag">PGM</span></div><strong class="ledger__val">20.08.2025</strong></div>' +
          '</div>' +
        '</section>';

        return '<div class="view">' + primaryBlock + pausedListHtml + platformBlock + '</div>';
      }

      function renderCourseGroup(items, groupLabel, searchStr) {
        if (!items || !items.length) return '';
        var rows = '';
        var openAttr = ui.allExpanded ? ' open' : '';
        for (var j = 0; j < items.length; j++) {
          var item = items[j];
          var qs = collectQuestionsForBolums(item.bolumler);
          // Madde eşleşmesi kontrolü
          var maddeMap = {};
          var maddeOrder = [];
          for (var qi = 0; qi < qs.length; qi++) {
            var qItem = qs[qi];
            var mKey = qItem.m || 'Genel Hükümler';
            if (!maddeMap[mKey]) {
              maddeMap[mKey] = [];
              maddeOrder.push(mKey);
            }
            maddeMap[mKey].push(qItem);
          }

          var matchesCourse = !searchStr || item.ad.toLowerCase().indexOf(searchStr) !== -1;
          var matchingSubs = [];
          if (item.altKonular && item.altKonular.length) {
            for (var si = 0; si < item.altKonular.length; si++) {
              var sNode = item.altKonular[si];
              if (!searchStr || matchesCourse || sNode.ad.toLowerCase().indexOf(searchStr) !== -1) {
                matchingSubs.push(sNode);
              }
            }
          }
          var matchingArticles = [];
          for (var mi = 0; mi < maddeOrder.length; mi++) {
            var mk = maddeOrder[mi];
            if (!searchStr || matchesCourse || mk.toLowerCase().indexOf(searchStr) !== -1) {
              matchingArticles.push(mk);
            }
          }

          if (searchStr && !matchesCourse && !matchingSubs.length && !matchingArticles.length) continue;

          var subHtml = '';
          if (matchingSubs.length) {
            for (var sIdx = 0; sIdx < matchingSubs.length; sIdx++) {
              var sn = matchingSubs[sIdx];
              var snQs = collectQuestionsForBolums(sn.bolumler);
              subHtml += '<details' + openAttr + '>' +
                '<summary>' +
                  '<div class="tree-sum-left">' +
                    '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
                    '<div><span class="tree-title">' + esc(sn.ad) + '</span>' +
                    '<span class="tree-sub num">' + snQs.length + ' örnek soru (havuz: ' + fmtNum(fullPoolTotal(sn.bolumler)) + ')</span></div>' +
                  '</div>' +
                  '<button type="button" class="btn btn--secondary btn--sm" data-solve-bolums="' + esc(sn.bolumler.join(',')) + '" data-solve-course="' + esc(item.ad) + '" data-solve-topic="' + esc(sn.ad) + '">Çöz</button>' +
                '</summary>' +
                '<div class="tree-body">' + buildArticleListHtml(snQs, item.ad, sn.ad) + '</div>' +
              '</details>';
            }
          } else {
            subHtml = buildArticleListHtml(qs, item.ad, 'Madde Bazlı Sorular');
          }

          var rangeHtml = '<div class="range-bar">' +
            '<span>Soru / sayfa aralığı:</span>' +
            '<input type="number" min="1" max="' + Math.max(1, qs.length) + '" value="1" data-range-from aria-label="Başlangıç soru sırası" />' +
            '<span>–</span>' +
            '<input type="number" min="1" max="' + Math.max(1, qs.length) + '" value="' + Math.min(5, Math.max(1, qs.length)) + '" data-range-to aria-label="Bitiş soru sırası" />' +
            '<button type="button" class="btn btn--secondary btn--sm" data-solve-range="' + esc(item.bolumler.join(',')) + '" data-solve-course="' + esc(item.ad) + '">Aralığı çöz</button>' +
          '</div>';

          var bodyBlock = matchingSubs.length
            ? rangeHtml + subHtml
            : '<div class="tree-body">' + rangeHtml + subHtml + '</div>';

          rows += '<details' + (openAttr || (searchStr ? ' open' : '')) + '>' +
            '<summary>' +
              '<div class="tree-sum-left">' +
                '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' +
                '<div>' +
                  '<span class="tree-title">' + esc(item.ad) + '</span>' +
                  '<span class="tree-sub num">' + esc(item.kapsamEtiketi) + (item.kota ? ' · Sınav kotası: ' + item.kota : '') + ' · ' + qs.length + ' örnek / ' + fmtNum(fullPoolTotal(item.bolumler)) + ' toplam</span>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="btn btn--primary btn--sm" data-solve-bolums="' + esc(item.bolumler.join(',')) + '" data-solve-course="' + esc(item.ad) + '" data-solve-topic="Tam Ders">Çöz</button>' +
            '</summary>' +
            bodyBlock +
          '</details>';
        }

        if (!rows) return '';
        return '<div class="group-title">' + esc(groupLabel) + '</div><div class="tree">' + rows + '</div>';
      }

      function buildArticleListHtml(qs, courseName, unitName) {
        if (!qs.length) return '<p class="sub">Bu başlık altında örnek soru bulunamadı.</p>';
        var maddeMap = {};
        var order = [];
        for (var j = 0; j < qs.length; j++) {
          var m = qs[j].m || 'Genel Hüküm / Konu Sorusu';
          if (!maddeMap[m]) {
            maddeMap[m] = [];
            order.push(m);
          }
          maddeMap[m].push(qs[j]);
        }
        var html = '<div class="article-list">';
        for (var k = 0; k < order.length; k++) {
          var mk = order[k];
          var arr = maddeMap[mk];
          var ids = [];
          for (var a = 0; a < arr.length; a++) ids.push(arr[a].id);
          html += '<div class="article-row">' +
            '<div class="list-row__main">' +
              '<span class="list-row__title" style="font-size:13px;">' + esc(mk) + '</span>' +
              '<span class="list-row__sub num">' + arr.length + ' soru</span>' +
            '</div>' +
            '<button type="button" class="btn btn--secondary btn--sm" data-solve-ids="' + esc(ids.join(',')) + '" data-solve-course="' + esc(courseName) + '" data-solve-topic="' + esc(unitName + ' · ' + mk) + '">Bu maddeden çöz</button>' +
          '</div>';
        }
        return html + '</div>';
      }

      function renderCourses() {
        var ctx = currentContext();
        var s = ui.courseSearch.trim().toLowerCase();
        var allBol = collectTitleBolums(ctx.title, 'all');
        var genBol = collectTitleBolums(ctx.title, 'genel');
        var mevBol = collectTitleBolums(ctx.title, 'mevzuat');

        var treeHtml = '';
        if (ui.courseGroup === 'all' || ui.courseGroup === 'genel') {
          treeHtml += renderCourseGroup(ctx.title.genel, 'Genel Konular', s);
        }
        if (ui.courseGroup === 'all' || ui.courseGroup === 'mevzuat') {
          treeHtml += renderCourseGroup(ctx.title.mevzuat, 'Mevzuat Konuları', s);
        }
        if (!treeHtml) {
          treeHtml = '<div class="panel"><p class="sub" style="margin:0;">Arama veya filtreyle eşleşen ders/madde bulunamadı.</p></div>';
        }

        return '<div class="view">' +
          '<div class="section-head">' +
            '<div>' +
              '<h1>Dersler ve Müfredat</h1>' +
              '<p class="sub">' + esc(ctx.inst.ad) + ' · ' + esc(ctx.exam.ad) + ' · ' + esc(ctx.title.ad) + ' (İlan: ' + esc(ctx.title.meta.ilanSurumu) + ')</p>' +
            '</div>' +
            '<button type="button" class="btn btn--secondary btn--sm" id="toggle-all-tree" aria-expanded="' + (ui.allExpanded ? 'true' : 'false') + '">' +
              (ui.allExpanded ? 'Tümünü Kapat' : 'Tümünü Aç') +
            '</button>' +
          '</div>' +
          '<section class="panel" style="display:grid;gap:10px;">' +
            '<input type="search" class="search-field" id="course-search-input" value="' + esc(ui.courseSearch) + '" placeholder="Ders, kanun, konu veya madde no ara (ör. 657, m.125, tebligat)..." aria-label="Müfredatta ara" />' +
            '<div class="toolbar" style="justify-content:space-between;">' +
              '<div class="seg" role="group" aria-label="Müfredat grubu filtresi">' +
                '<button type="button" data-cgroup="all" aria-pressed="' + (ui.courseGroup === 'all' ? 'true' : 'false') + '">Tümü</button>' +
                '<button type="button" data-cgroup="genel" aria-pressed="' + (ui.courseGroup === 'genel' ? 'true' : 'false') + '">Genel Konular</button>' +
                '<button type="button" data-cgroup="mevzuat" aria-pressed="' + (ui.courseGroup === 'mevzuat' ? 'true' : 'false') + '">Mevzuat Konuları</button>' +
              '</div>' +
              '<div class="toolbar">' +
                '<button type="button" class="btn btn--primary btn--sm" data-solve-bolums="' + esc(allBol.join(',')) + '" data-solve-course="' + esc(ctx.title.ad) + '" data-solve-topic="Tüm Müfredat">Tüm Müfredatı Çöz</button>' +
                '<button type="button" class="btn btn--secondary btn--sm" data-solve-bolums="' + esc(genBol.join(',')) + '" data-solve-course="Genel Konular" data-solve-topic="Yalnızca Genel Konular">Genel Konular</button>' +
                '<button type="button" class="btn btn--secondary btn--sm" data-solve-bolums="' + esc(mevBol.join(',')) + '" data-solve-course="Mevzuat Konuları" data-solve-topic="Yalnızca Mevzuat">Mevzuat</button>' +
              '</div>' +
            '</div>' +
          '</section>' +
          treeHtml +
        '</div>';
      }

      function renderTests() {
        var ctx = currentContext();
        var pendingMistakes = getMistakeQuestions(true);
        var allMistakes = getMistakeQuestions(false);
        var savedQs = getSavedQuestions();
        var setText = (Number(state.settings.questionCount) || 'Tüm') + ' soru · ' + state.settings.optionCount + ' şık · ' +
          (Number(state.settings.durationMin) > 0 ? state.settings.durationMin + ' dk' : 'Süresiz');

        var modes = [
          {
            id: 'normal',
            title: 'Normal Soru Çözme',
            desc: 'Seçili unvan müfredatından, belirlediğin soru ve şık ayarlarına göre standart çalışma.',
            badge: ctx.title.soru + ' sınav kapsamı',
            btn: 'Başlat'
          },
          {
            id: 'fast',
            title: 'Hızlı Soru',
            desc: 'Kısa molalar ve günlük tekrar için doğrudan 10 soruluk pratik seri.',
            badge: '10 soru',
            btn: 'Hızlı Başlat'
          },
          {
            id: 'race60',
            title: '60 Saniye Yarış',
            desc: '60 saniyelik geri sayım içinde mümkün olduğunca çok doğru (+10 / −3 puan).',
            badge: '60 sn sayaç',
            btn: 'Yarışı Başlat'
          },
          {
            id: 'mixed',
            title: 'Karma Test',
            desc: 'Ortak Konular ve Alan Mevzuatı bölümlerini dengeli karıştıran genel tarama.',
            badge: 'Ortak + Alan',
            btn: 'Karma Başlat'
          },
          {
            id: 'mistakes',
            title: 'Hatalı Sorularım',
            desc: 'Daha önce yanlış yanıtladığın tüm soruların arşivi üzerinden pekiştirme.',
            badge: allMistakes.length + ' soru',
            btn: allMistakes.length ? 'Hataları Çöz' : 'Henüz hata yok',
            disabled: !allMistakes.length
          },
          {
            id: 'saved',
            title: 'Kaydettiklerim',
            desc: 'Çözerken sonraya dönmek için işaretlediğin tüm sorular.',
            badge: savedQs.length + ' kayıtlı',
            btn: savedQs.length ? 'Kayıtlıları Çöz' : 'Henüz kayıt yok',
            disabled: !savedQs.length
          },
          {
            id: 'retry-wrong',
            title: 'Yanlışları Tekrar Çöz',
            desc: 'Henüz doğru yanıtla telafi etmediğin bekleyen hatalı sorulara odaklanır.',
            badge: pendingMistakes.length + ' bekleyen',
            btn: pendingMistakes.length ? 'Tekrar Başlat' : 'Bekleyen hata yok',
            disabled: !pendingMistakes.length
          },
          {
            id: 'summaries',
            title: 'Konu Özetleri',
            desc: 'Kanun bazlı pratik hatırlatma kartları ve doğrudan konu testi başlatma.',
            badge: DATA.cards.length + ' kart',
            btn: 'Özetleri Aç'
          }
        ];

        var cardsHtml = '';
        for (var j = 0; j < modes.length; j++) {
          var m = modes[j];
          cardsHtml += '<article class="mode-card">' +
            '<div>' +
              '<div class="mode-card__head">' +
                '<span class="mode-card__title">' + esc(m.title) + '</span>' +
                '<span class="tag num">' + esc(m.badge) + '</span>' +
              '</div>' +
              '<p class="mode-card__desc">' + esc(m.desc) + '</p>' +
            '</div>' +
            '<div>' +
              '<button type="button" class="btn ' + (m.id === 'normal' ? 'btn--primary' : 'btn--secondary') + ' btn--sm" data-mode="' + m.id + '"' + (m.disabled ? ' disabled' : '') + '>' + esc(m.btn) + '</button>' +
            '</div>' +
          '</article>';
        }

        // Konu Özetleri paneli (yalnızca özetlere basıldığında veya aşağıda sade seçimli olarak)
        var kanunList = [];
        var seenK = {};
        for (var cIdx = 0; cIdx < DATA.cards.length; cIdx++) {
          var ck = DATA.cards[cIdx].k;
          if (ck && !seenK[ck]) {
            seenK[ck] = true;
            kanunList.push(ck);
          }
        }
        var cardRows = '';
        var shown = 0;
        for (var ci = 0; ci < DATA.cards.length; ci++) {
          var crd = DATA.cards[ci];
          if (ui.summaryKanun !== 'all' && crd.k !== ui.summaryKanun) continue;
          shown++;
          if (shown > 12) break;
          cardRows += '<div class="list-row" style="align-items:flex-start;">' +
            '<div class="list-row__main">' +
              '<span class="list-row__title">' + esc(crd.t) + '</span>' +
              '<span class="list-row__sub"><strong>Kodlama / İpucu:</strong> ' + esc(crd.i) + ' — ' + esc(crd.a) + '</span>' +
            '</div>' +
            '<button type="button" class="btn btn--secondary btn--sm" data-solve-bolums="' + esc((crd.b || []).join(',')) + '" data-solve-course="' + esc(crd.r || 'Konu Özeti') + '" data-solve-topic="' + esc(crd.t) + '">Test Çöz</button>' +
          '</div>';
        }
        var kOpts = '<option value="all">Tüm Kanunlar (' + DATA.cards.length + ' kart)</option>';
        for (var ko = 0; ko < kanunList.length; ko++) {
          kOpts += '<option value="' + esc(kanunList[ko]) + '"' + (ui.summaryKanun === kanunList[ko] ? ' selected' : '') + '>' + esc(kanunList[ko].toUpperCase()) + '</option>';
        }

        return '<div class="view">' +
          '<div class="section-head">' +
            '<div><h1>Test Modları</h1><p class="sub">' + esc(ctx.title.ad) + ' için çalışma modunu seç.</p></div>' +
            '<button type="button" class="btn btn--secondary btn--sm" id="tests-settings-btn">Soru Ayarları (' + esc(setText) + ')</button>' +
          '</div>' +
          '<div class="mode-grid">' + cardsHtml + '</div>' +
          '<section class="panel" id="topic-summaries-panel" aria-labelledby="summaries-title">' +
            '<div class="section-head" style="margin-bottom:10px;">' +
              '<div><h2 id="summaries-title">Konu Özetleri ve Hatırlatma Kartları</h2><p class="sub">Kısa özetleri inceleyip tek dokunuşla ilgili konudan soru çöz.</p></div>' +
              '<select id="summary-kanun-select" aria-label="Kanuna göre özet filtrele" style="max-width:210px;padding:6px 10px;border:1px solid var(--line-strong);border-radius:8px;background:var(--surface);">' + kOpts + '</select>' +
            '</div>' +
            '<div class="list-clean">' + (cardRows || '<p class="sub">Bu kanun için özet kartı bulunamadı.</p>') + '</div>' +
          '</section>' +
        '</div>';
      }

      function renderBooklets() {
        var ctx = currentContext();
        var bf = ui.bookletFilters;
        var inst = findInstitution(state.prefs.institutionId);
        var exam = findExam(inst, bf.examTypeId === 'all' ? state.prefs.examTypeId : bf.examTypeId);

        // Mevcut unvan için etkileşimli kitapçık kataloğu
        var catalog = [];
        for (var exi = 0; exi < inst.sinavlar.length; exi++) {
          var sx = inst.sinavlar[exi];
          for (var uiIdx = 0; uiIdx < sx.unvanlar.length; uiIdx++) {
            var uo = sx.unvanlar[uiIdx];
            var allB = collectTitleBolums(uo, 'all');
            var ortB = collectTitleBolums({ genel: uo.genel, mevzuat: (uo.mevzuat || []).filter(function (x) { return x.kapsamEtiketi === 'Ortak'; }) }, 'all');
            var alanB = collectTitleBolums({ genel: [], mevzuat: (uo.mevzuat || []).filter(function (x) { return x.kapsamEtiketi === 'Alan'; }) }, 'all');

            catalog.push({
              id: 'kit-tam-' + uo.id + '-2025',
              instId: inst.id,
              examId: sx.id,
              titleId: uo.id,
              year: '2025',
              kind: 'deneme',
              title: uo.ad + ' · 2025 Resmî Format Deneme Kitapçığı',
              meta: sx.ad + ' · ' + uo.soru + ' soruluk müfredat düzeni · ' + uo.dk + ' dk',
              bolums: allB,
              timerSec: uo.dk * 60,
              count: uo.soru
            });

            if (uo.id === ctx.title.id) {
              catalog.push({
                id: 'kit-ortak-' + uo.id + '-2025',
                instId: inst.id,
                examId: sx.id,
                titleId: uo.id,
                year: '2025',
                kind: 'konu',
                title: uo.ad + ' · Ortak Konular Çalışma Kitapçığı',
                meta: sx.ad + ' · Ortak Anayasa, 657, Devlet Teşkilatı & Genel Konular',
                bolums: ortB,
                timerSec: 0,
                count: 25
              });
              catalog.push({
                id: 'kit-alan-' + uo.id + '-2025',
                instId: inst.id,
                examId: sx.id,
                titleId: uo.id,
                year: '2025',
                kind: 'alan',
                title: uo.ad + ' · Göreve Özel Alan Mevzuatı Kitapçığı',
                meta: sx.ad + ' · Kadronun doğrudan görev mevzuatı',
                bolums: alanB,
                timerSec: 0,
                count: 25
              });
            }
          }
        }

        var pausedMap = {};
        var pausedList = pausedSessions();
        for (var p = 0; p < pausedList.length; p++) {
          if (pausedList[p].bookletId) pausedMap[pausedList[p].bookletId] = pausedList[p];
        }

        var titleOpts = '<option value="all">Tüm Unvanlar</option>';
        for (var to = 0; to < ctx.exam.unvanlar.length; to++) {
          var tu = ctx.exam.unvanlar[to];
          titleOpts += '<option value="' + esc(tu.id) + '"' + (bf.titleId === tu.id ? ' selected' : '') + '>' + esc(tu.ad) + '</option>';
        }

        var bookletRows = '';
        var shown = 0;
        for (var c = 0; c < catalog.length; c++) {
          var bk = catalog[c];
          if (bf.institutionId !== 'all' && bk.instId !== bf.institutionId) continue;
          if (bf.examTypeId !== 'all' && bk.examId !== bf.examTypeId) continue;
          if (bf.titleId !== 'all' && bk.titleId !== bf.titleId) continue;
          if (bf.year !== 'all' && bk.year !== bf.year) continue;
          if (bf.kind !== 'all' && bk.kind !== bf.kind) continue;
          if (bf.titleId === 'all' && bk.titleId !== ctx.title.id && shown >= 6) continue;
          shown++;

          var pausedBk = pausedMap[bk.id];
          var btnHtml = pausedBk
            ? '<button type="button" class="btn btn--primary btn--sm" data-resume="' + esc(pausedBk.sessionId) + '">Devam Et (' + sessionAnsweredCount(pausedBk) + '/' + pausedBk.questionIds.length + ')</button>'
            : '<button type="button" class="btn btn--secondary btn--sm" data-open-booklet="' + esc(bk.id) + '" data-bk-title="' + esc(bk.title) + '" data-bk-bolums="' + esc(bk.bolums.join(',')) + '" data-bk-count="' + bk.count + '" data-bk-timer="' + bk.timerSec + '">Kitapçığı Aç</button>';

          bookletRows += '<div class="list-row">' +
            '<div class="list-row__main">' +
              '<span class="list-row__title">' + esc(bk.title) + '</span>' +
              '<span class="list-row__sub">' + esc(bk.meta) + '</span>' +
            '</div>' +
            '<div class="list-row__actions">' + btnHtml + '</div>' +
          '</div>';
        }

        var archiveRows = '';
        for (var a = 0; a < (DATA.officialArchives || []).length; a++) {
          var ar = DATA.officialArchives[a];
          archiveRows += '<div class="list-row">' +
            '<div class="list-row__main"><span class="list-row__title">' + esc(ar.ad) + '</span><span class="list-row__sub">Resmî MEB ÖDSGM / Adalet PGM dış bağlantısı</span></div>' +
            '<a class="btn btn--secondary btn--sm" href="' + esc(ar.url) + '" target="_blank" rel="noopener noreferrer">Aç ↗</a>' +
          '</div>';
        }

        return '<div class="view">' +
          '<div class="section-head"><div><h1>Kitapçıklar</h1><p class="sub">Deneme kitapçıklarını aç, soru çöz ve yarım bıraktığına geri dön.</p></div></div>' +
          '<section class="panel" style="display:grid;gap:12px;">' +
            '<div class="filter-grid">' +
              '<div class="field"><label for="bf-inst">Kurum</label><select id="bf-inst"><option value="all">Tüm Kurumlar</option><option value="adalet-bakanligi"' + (bf.institutionId === 'adalet-bakanligi' ? ' selected' : '') + '>Adalet Bakanlığı</option></select></div>' +
              '<div class="field"><label for="bf-exam">Sınav Türü</label><select id="bf-exam"><option value="all">Tümü</option><option value="adalet-pgm-gys"' + (bf.examTypeId === 'adalet-pgm-gys' ? ' selected' : '') + '>Görevde Yükselme</option><option value="adalet-pgm-uds"' + (bf.examTypeId === 'adalet-pgm-uds' ? ' selected' : '') + '>Ünvan Değişikliği</option></select></div>' +
              '<div class="field"><label for="bf-title">Unvan</label><select id="bf-title">' + titleOpts + '</select></div>' +
              '<div class="field"><label for="bf-year">Yıl</label><select id="bf-year"><option value="all">Tüm Yıllar</option><option value="2025"' + (bf.year === '2025' ? ' selected' : '') + '>2025</option></select></div>' +
              '<div class="field"><label for="bf-kind">Kitapçık Türü</label><select id="bf-kind"><option value="all">Tümü</option><option value="deneme"' + (bf.kind === 'deneme' ? ' selected' : '') + '>Deneme Kitapçığı</option><option value="konu"' + (bf.kind === 'konu' ? ' selected' : '') + '>Ortak Konular</option><option value="alan"' + (bf.kind === 'alan' ? ' selected' : '') + '>Alan Mevzuatı</option></select></div>' +
            '</div>' +
            '<div class="list-clean">' + (bookletRows || '<p class="sub">Seçilen filtrelere uygun kitapçık bulunamadı.</p>') + '</div>' +
          '</section>' +
          '<section class="panel" style="display:grid;gap:10px;">' +
            '<h2>Süreler, Cezalar ve Baskı Kitapçıkları</h2>' +
            '<p class="sub" style="margin:0;">Mevcut GYS 657 başvuru tablolarını görüntüleyip yazdırılabilir PDF olarak kaydedebilirsin.</p>' +
            '<div class="toolbar">' +
              '<button type="button" class="btn btn--secondary btn--sm" data-open-resource="deadlines">Süreler Tablosu (' + DATA.systemMeta.totalDeadlines + ')</button>' +
              '<button type="button" class="btn btn--secondary btn--sm" data-open-resource="penalties">Cezalar Tablosu (' + DATA.systemMeta.totalPenalties + ')</button>' +
              '<button type="button" class="btn btn--secondary btn--sm" data-open-resource="cards">Hatırlatma Kartları (' + DATA.systemMeta.totalFlashcards + ')</button>' +
            '</div>' +
            '<p class="sub" style="margin:0;">PDF üzerine doğrudan kalem/not alma özelliği sonraki çevrimdışı PWA sürümünde eklenecektir.</p>' +
          '</section>' +
          '<section class="panel" style="display:grid;gap:10px;">' +
            '<h2>Resmî Geçmiş Sınav Arşivi (2016–2025)</h2>' +
            '<div class="list-clean">' + archiveRows + '</div>' +
          '</section>' +
        '</div>';
      }

      function renderProgress() {
        var ctx = currentContext();
        var totalSolved = 0, totalCorrect = 0, totalWrong = 0, totalBlank = 0;
        var qid;
        for (qid in state.questionStats) {
          if (!Object.prototype.hasOwnProperty.call(state.questionStats, qid)) continue;
          var st = state.questionStats[qid];
          totalSolved += (st.dogru || 0) + (st.yanlis || 0);
          totalCorrect += st.dogru || 0;
          totalWrong += st.yanlis || 0;
        }
        var comp = completedSessions();
        for (var ci = 0; ci < comp.length; ci++) {
          var cs = comp[ci];
          for (var qi = 0; qi < cs.questionIds.length; qi++) {
            var qk = cs.questionIds[qi];
            if (!cs.checkedIds[qk] && cs.answers[qk] == null) totalBlank++;
          }
        }
        var acc = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;

        // Son 7 gün
        var weekHtml = '';
        var maxDay = 1;
        var days = [];
        for (var d = 6; d >= 0; d--) {
          var dt = new Date(Date.now() - d * 86400000);
          var dk = dayKey(dt);
          var val = (state.dailyStats[dk] && state.dailyStats[dk].cozum) || 0;
          if (val > maxDay) maxDay = val;
          days.push({ label: dk.slice(8) + '/' + dk.slice(5, 7), val: val });
        }
        for (var wi = 0; wi < days.length; wi++) {
          var hPct = Math.round((days[wi].val / maxDay) * 72);
          weekHtml += '<div class="week-col">' +
            '<span class="week-col__val">' + days[wi].val + '</span>' +
            '<div class="week-col__bar" style="height:' + Math.max(4, hPct) + 'px"></div>' +
            '<span class="week-col__day">' + esc(days[wi].label) + '</span>' +
          '</div>';
        }

        // Ders bazlı ilerleme & Tekrar gereken konular
        var allSubjects = (ctx.title.genel || []).concat(ctx.title.mevzuat || []);
        var subjRows = '';
        var weakTopics = [];
        for (var si = 0; si < allSubjects.length; si++) {
          var sub = allSubjects[si];
          var sQs = collectQuestionsForBolums(sub.bolumler);
          var sSolvedUnique = 0, sCorrect = 0, sWrong = 0;
          for (var sqi = 0; sqi < sQs.length; sqi++) {
            var qStat = state.questionStats[sQs[sqi].id];
            if (qStat && qStat.cozum > 0) {
              sSolvedUnique++;
              sCorrect += qStat.dogru || 0;
              sWrong += qStat.yanlis || 0;
            }
          }
          var sRate = (sCorrect + sWrong) > 0 ? Math.round((sCorrect / (sCorrect + sWrong)) * 100) : 0;
          if (sWrong > 0 && sRate < 70) {
            weakTopics.push({ sub: sub, rate: sRate, wrong: sWrong });
          }
          var cov = sQs.length ? Math.round((sSolvedUnique / sQs.length) * 100) : 0;
          subjRows += '<div class="list-row">' +
            '<div class="list-row__main">' +
              '<span class="list-row__title">' + esc(sub.ad) + '</span>' +
              '<span class="list-row__sub num">' + sSolvedUnique + ' / ' + sQs.length + ' soru · %' + sRate + ' başarı (' + sCorrect + 'D / ' + sWrong + 'Y)</span>' +
              '<div class="pbar pbar--good" style="margin-top:6px;"><span style="width:' + cov + '%"></span></div>' +
            '</div>' +
            '<button type="button" class="btn btn--secondary btn--sm" data-solve-bolums="' + esc(sub.bolumler.join(',')) + '" data-solve-course="' + esc(sub.ad) + '" data-solve-topic="Ders Tekrarı">Çöz</button>' +
          '</div>';
        }

        var weakHtml = '';
        if (weakTopics.length) {
          for (var wk = 0; wk < weakTopics.length; wk++) {
            var wt = weakTopics[wk];
            weakHtml += '<div class="list-row">' +
              '<div class="list-row__main"><span class="list-row__title">' + esc(wt.sub.ad) + '</span><span class="list-row__sub num">%' + wt.rate + ' isabet · ' + wt.wrong + ' hata</span></div>' +
              '<button type="button" class="btn btn--primary btn--sm" data-solve-bolums="' + esc(wt.sub.bolumler.join(',')) + '" data-solve-course="' + esc(wt.sub.ad) + '" data-solve-topic="Tekrar Çalışması">Tekrarla</button>' +
            '</div>';
          }
        } else {
          weakHtml = '<p class="sub">Henüz tekrar uyarısı oluşan ders bulunmuyor. Soru çözdükçe %70 altı başarı oranlı dersler burada öne çıkar.</p>';
        }

        var compHtml = '';
        if (comp.length) {
          for (var cpi = 0; cpi < comp.length; cpi++) {
            var cs2 = comp[cpi];
            var cd = 0, cy = 0;
            for (var cqi = 0; cqi < cs2.questionIds.length; cqi++) {
              var qid2 = cs2.questionIds[cqi];
              if (cs2.answers[qid2] != null && cs2.optionCache[qid2]) {
                var o2 = cs2.optionCache[qid2][cs2.answers[qid2]];
                if (o2 && o2.ok) cd++;
                else cy++;
              }
            }
            var cRate = (cd + cy) > 0 ? Math.round((cd / (cd + cy)) * 100) : 0;
            compHtml += '<div class="list-row">' +
              '<div class="list-row__main"><span class="list-row__title">' + esc(cs2.courseName) + '</span>' +
              '<span class="list-row__sub num">' + esc(cs2.topicName) + ' · ' + cd + 'D / ' + cy + 'Y (%' + cRate + ') · ' + esc(relativeTime(cs2.lastUpdatedAt)) + '</span></div>' +
              '<button type="button" class="btn btn--secondary btn--sm" data-view-result="' + esc(cs2.sessionId) + '">Detay</button>' +
            '</div>';
          }
        } else {
          compHtml = '<p class="sub">Henüz tamamlanmış bir test yok.</p>';
        }

        return '<div class="view">' +
          '<div class="section-head"><div><h1>Kişisel İlerlemem</h1><p class="sub">Yalnızca bu tarayıcıda tutulan kendi çalışma verilerin (' + esc(ctx.title.ad) + ').</p></div></div>' +
          '<div class="ledger ledger--5">' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Çözülen soru</span></div><strong class="ledger__val">' + fmtNum(totalSolved) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Doğru</span></div><strong class="ledger__val" style="color:var(--good);">' + fmtNum(totalCorrect) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Yanlış</span></div><strong class="ledger__val" style="color:var(--bad);">' + fmtNum(totalWrong) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Boş</span></div><strong class="ledger__val">' + fmtNum(totalBlank) + '</strong></div>' +
            '<div class="ledger__cell"><div class="ledger__label"><span>Başarı oranı</span></div><strong class="ledger__val">%' + acc + '</strong></div>' +
          '</div>' +
          '<section class="panel"><h2>Günlük ve Haftalık Gelişim</h2><div class="week-bars">' + weekHtml + '</div></section>' +
          '<section class="panel"><h2>Tekrar Edilmesi Gereken Konular</h2><div class="list-clean" style="margin-top:10px;">' + weakHtml + '</div></section>' +
          '<section class="panel"><h2>Ders Bazında İlerleme</h2><div class="list-clean" style="margin-top:10px;">' + subjRows + '</div></section>' +
          '<section class="panel"><h2>Tamamlanan Testler</h2><div class="list-clean" style="margin-top:10px;">' + compHtml + '</div></section>' +
        '</div>';
      }

      function renderQuiz() {
        var sess = getSession(ui.activeQuizId);
        if (!sess) {
          ui.screen = 'home';
          return renderHome();
        }
        var total = sess.questionIds.length;
        var idx = Math.min(Math.max(0, sess.currentIndex), Math.max(0, total - 1));
        sess.currentIndex = idx;
        var qid = sess.questionIds[idx];
        var question = Q_BY_ID[qid];
        if (!question) return '<div class="view"><p>Soru yüklenemedi.</p></div>';

        var opts = sess.optionCache[qid] || buildOptionsForQuestion(question, state.settings.optionCount);
        sess.optionCache[qid] = opts;
        var chosenIdx = sess.answers[qid];
        var isChecked = Boolean(sess.checkedIds[qid]);
        var isSaved = Boolean(state.savedIds[qid] || sess.savedIds[qid]);
        var letters = ['A', 'B', 'C', 'D', 'E'];
        var pct = total > 0 ? Math.round(((idx + 1) / total) * 100) : 0;

        var optHtml = '';
        var chosenOk = false;
        for (var o = 0; o < opts.length; o++) {
          var op = opts[o];
          var cls = 'opt';
          if (chosenIdx === o) cls += ' is-selected';
          if (isChecked) {
            if (op.ok) cls += ' is-correct';
            else if (chosenIdx === o && !op.ok) cls += ' is-wrong';
            if (chosenIdx === o && op.ok) chosenOk = true;
          }
          optHtml += '<button type="button" class="' + cls + '" data-pick-opt="' + o + '"' + (isChecked ? ' disabled' : '') + '>' +
            '<span class="opt__letter">' + letters[o] + '</span>' +
            '<span class="opt__text">' + esc(op.text) + '</span>' +
          '</button>';
        }

        var tableHtml = '';
        if (question.t && question.t.satirlar) {
          var ths = '';
          for (var ti = 0; ti < question.t.basliklar.length; ti++) ths += '<th>' + esc(question.t.basliklar[ti]) + '</th>';
          var trs = '';
          for (var ri = 0; ri < question.t.satirlar.length; ri++) {
            trs += '<tr>';
            for (var ci = 0; ci < question.t.satirlar[ri].length; ci++) {
              trs += '<td>' + esc(question.t.satirlar[ri][ci]) + '</td>';
            }
            trs += '</tr>';
          }
          tableHtml = '<div class="q-table-wrap" tabindex="0" role="region" aria-label="' + esc(question.t.baslik || 'Mevzuat karşılaştırma tablosu') + '">' +
            '<table class="q-table"><thead><tr>' + ths + '</tr></thead><tbody>' + trs + '</tbody></table>' +
          '</div>';
        }

        var explainHtml = '';
        if (isChecked) {
          var mUrl = question.u || (DATA.urlMap && DATA.urlMap[question.k]) || '';
          explainHtml = '<div class="explain ' + (chosenOk ? 'is-ok' : 'is-err') + '" role="status">' +
            '<strong>' + (chosenOk ? 'Doğru cevap' : 'Yanlış cevap') + '</strong>' +
            '<p style="margin:0;">' + esc(question.a || 'Cevap dayanağı ilgili mevzuat maddesinde yer almaktadır.') + '</p>' +
            (mUrl ? '<a href="' + esc(mUrl) + '" target="_blank" rel="noopener noreferrer" style="font-size:12.5px;">Resmî mevzuat kaynağı ↗</a>' : '') +
          '</div>';
        }

        var timerPill = sess.timerRemainingSec > 0
          ? '<span class="tag tag--accent num" id="quiz-timer-val">' + fmtTime(sess.timerRemainingSec) + '</span>'
          : '';
        var racePill = sess.testMode === '60 Saniye Yarış'
          ? '<span class="tag num">Puan: ' + (sess.raceScore || 0) + '</span>'
          : '';

        var primaryBtn = !isChecked
          ? '<button type="button" class="btn btn--primary" id="quiz-check-btn"' + (chosenIdx == null ? ' disabled' : '') + '>Cevabı kontrol et</button>'
          : (idx + 1 < total
              ? '<button type="button" class="btn btn--primary" id="quiz-next-btn">Sonraki soru</button>'
              : '<button type="button" class="btn btn--primary" id="quiz-finish-btn">Testi bitir</button>');

        return '<div class="quiz-wrap">' +
          '<div class="quiz-head">' +
            '<div class="quiz-head__top">' +
              '<button type="button" class="btn btn--secondary btn--sm" id="quiz-exit-btn">Testten çıkış</button>' +
              '<span class="quiz-title">' + esc(sess.courseName) + ' · ' + esc(sess.topicName) + '</span>' +
              '<div class="quiz-pills">' +
                timerPill + racePill +
                '<button type="button" class="btn btn--secondary btn--sm num" id="quiz-palette-btn">Soru ' + (idx + 1) + ' / ' + total + '</button>' +
              '</div>' +
            '</div>' +
            '<div class="pbar"><span style="width:' + pct + '%"></span></div>' +
          '</div>' +
          '<article class="q-card" aria-label="Aktif soru">' +
            '<div class="q-meta">' +
              '<span class="num"><strong>Soru ' + (idx + 1) + ' / ' + total + '</strong></span>' +
              '<span>' + esc(question.m || question.k.toUpperCase()) + '</span>' +
            '</div>' +
            '<p class="q-text">' + esc(question.s) + '</p>' +
            tableHtml +
            '<div class="options" role="radiogroup" aria-label="Cevap seçenekleri">' + optHtml + '</div>' +
            explainHtml +
            '<div class="q-util-row">' +
              '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn--secondary btn--sm" id="quiz-save-btn" aria-pressed="' + (isSaved ? 'true' : 'false') + '">' + (isSaved ? 'Kaydedildi' : 'Soruyu kaydet') + '</button>' +
                '<button type="button" class="btn btn--ghost btn--sm" id="quiz-report-btn">Hatalı soruyu bildir</button>' +
              '</div>' +
              '<button type="button" class="btn btn--ghost btn--sm" id="quiz-end-early-btn">Testi bitir</button>' +
            '</div>' +
          '</article>' +
          '<div class="quiz-dock">' +
            '<div class="quiz-dock__inner">' +
              '<div class="quiz-dock__nav">' +
                '<button type="button" class="btn btn--secondary" id="quiz-prev-btn"' + (idx === 0 ? ' disabled' : '') + '>Önceki</button>' +
                '<button type="button" class="btn btn--ghost" id="quiz-skip-btn"' + (idx + 1 >= total ? ' disabled' : '') + '>Sonraki</button>' +
              '</div>' +
              primaryBtn +
            '</div>' +
          '</div>' +
        '</div>';
      }

      function renderResult() {
        var sess = getSession(ui.lastResultId);
        if (!sess) {
          ui.screen = 'home';
          return renderHome();
        }
        var total = sess.questionIds.length;
        var dogru = 0, yanlis = 0, bos = 0;
        var wrongQs = [];
        for (var j = 0; j < total; j++) {
          var qid = sess.questionIds[j];
          var ans = sess.answers[qid];
          if (ans == null) {
            bos++;
          } else {
            var opt = sess.optionCache[qid] && sess.optionCache[qid][ans];
            if (opt && opt.ok) dogru++;
            else {
              yanlis++;
              if (Q_BY_ID[qid]) wrongQs.push(Q_BY_ID[qid]);
            }
          }
        }
        var answered = dogru + yanlis;
        var rate = answered > 0 ? Math.round((dogru / answered) * 100) : 0;

        var reviewRows = '';
        for (var r = 0; r < total; r++) {
          var qidR = sess.questionIds[r];
          var qr = Q_BY_ID[qidR];
          if (!qr) continue;
          var ansR = sess.answers[qidR];
          var badge = '<span class="tag">Boş</span>';
          if (ansR != null && sess.optionCache[qidR]) {
            var okR = sess.optionCache[qidR][ansR] && sess.optionCache[qidR][ansR].ok;
            badge = okR ? '<span class="tag" style="color:var(--good);background:var(--good-bg);">Doğru</span>' : '<span class="tag" style="color:var(--bad);background:var(--bad-bg);">Yanlış</span>';
          }
          reviewRows += '<div class="list-row">' +
            '<div class="list-row__main"><span class="list-row__title">' + (r + 1) + '. ' + esc(qr.m || qr.k) + '</span><span class="list-row__sub">' + esc(qr.s.slice(0, 120)) + (qr.s.length > 120 ? '…' : '') + '</span></div>' +
            badge +
          '</div>';
        }

        return '<div class="view">' +
          '<section class="panel panel--focus" style="display:grid;gap:14px;">' +
            '<div><div class="eyebrow">Test Tamamlandı · ' + esc(sess.testMode) + '</div><h1>' + esc(sess.courseName) + '</h1><p class="sub">' + esc(sess.topicName) + '</p></div>' +
            '<div class="ledger ledger--5">' +
              '<div class="ledger__cell"><div class="ledger__label"><span>Toplam</span></div><strong class="ledger__val">' + total + '</strong></div>' +
              '<div class="ledger__cell"><div class="ledger__label"><span>Doğru</span></div><strong class="ledger__val" style="color:var(--good);">' + dogru + '</strong></div>' +
              '<div class="ledger__cell"><div class="ledger__label"><span>Yanlış</span></div><strong class="ledger__val" style="color:var(--bad);">' + yanlis + '</strong></div>' +
              '<div class="ledger__cell"><div class="ledger__label"><span>Boş</span></div><strong class="ledger__val">' + bos + '</strong></div>' +
              '<div class="ledger__cell"><div class="ledger__label"><span>Başarı</span></div><strong class="ledger__val">%' + rate + '</strong></div>' +
            '</div>' +
            '<div class="toolbar">' +
              (wrongQs.length ? '<button type="button" class="btn btn--primary" id="result-retry-wrong">Yanlışları Tekrar Çöz (' + wrongQs.length + ')</button>' : '') +
              '<button type="button" class="btn btn--secondary" data-nav="home">Ana Sayfaya Dön</button>' +
              '<button type="button" class="btn btn--secondary" data-nav="progress">İlerlemem</button>' +
            '</div>' +
          '</section>' +
          '<section class="panel"><h2>Soru Dökümü</h2><div class="list-clean" style="margin-top:10px;">' + reviewRows + '</div></section>' +
        '</div>';
      }

      /* ---------------- DIALOG RENDERERS ---------------- */

      function openSettingsDialog() {
        var ctx = currentContext();
        var s = state.settings;
        var body = document.getElementById('settings-body');
        body.innerHTML = '' +
          '<div class="field"><label for="set-count">Soru sayısı</label>' +
            '<select id="set-count">' +
              '<option value="10"' + (s.questionCount === 10 ? ' selected' : '') + '>10 soru</option>' +
              '<option value="20"' + (s.questionCount === 20 ? ' selected' : '') + '>20 soru</option>' +
              '<option value="40"' + (s.questionCount === 40 ? ' selected' : '') + '>40 soru</option>' +
              '<option value="80"' + (s.questionCount === 80 ? ' selected' : '') + '>80 soru (tam deneme)</option>' +
              '<option value="0"' + (s.questionCount === 0 ? ' selected' : '') + '>Kapsamdaki tüm sorular</option>' +
            '</select></div>' +
          '<div class="field"><label for="set-duration">Süre</label>' +
            '<select id="set-duration">' +
              '<option value="0"' + (s.durationMin === 0 ? ' selected' : '') + '>Süresiz</option>' +
              '<option value="15"' + (s.durationMin === 15 ? ' selected' : '') + '>15 dakika</option>' +
              '<option value="30"' + (s.durationMin === 30 ? ' selected' : '') + '>30 dakika</option>' +
              '<option value="60"' + (s.durationMin === 60 ? ' selected' : '') + '>60 dakika</option>' +
              '<option value="100"' + (s.durationMin === 100 ? ' selected' : '') + '>100 dakika</option>' +
            '</select></div>' +
          '<div class="field"><label for="set-optcount">Şık sayısı</label>' +
            '<select id="set-optcount">' +
              '<option value="5"' + (s.optionCount === 5 ? ' selected' : '') + '>5 şık (A–E resmî format)</option>' +
              '<option value="4"' + (s.optionCount === 4 ? ' selected' : '') + '>4 şık (A–D)</option>' +
              '<option value="2"' + (s.optionCount === 2 ? ' selected' : '') + '>2 şık (Hızlı tekrar)</option>' +
            '</select></div>' +
          '<div class="field"><label for="set-diff">Zorluk</label>' +
            '<select id="set-diff">' +
              '<option value=""' + (!s.difficulty ? ' selected' : '') + '>Tüm seviyeler</option>' +
              '<option value="kolay"' + (s.difficulty === 'kolay' ? ' selected' : '') + '>Kolay</option>' +
              '<option value="orta"' + (s.difficulty === 'orta' ? ' selected' : '') + '>Orta</option>' +
              '<option value="zor"' + (s.difficulty === 'zor' ? ' selected' : '') + '>Zor</option>' +
              '<option value="dip"' + (s.difficulty === 'dip' ? ' selected' : '') + '>Madde ayrıntısı</option>' +
            '</select></div>' +
          '<div class="field"><label for="set-order">Soru sıralaması</label>' +
            '<select id="set-order">' +
              '<option value="shuffle"' + (s.order === 'shuffle' ? ' selected' : '') + '>Karışık</option>' +
              '<option value="madde"' + (s.order === 'madde' ? ' selected' : '') + '>Kanun maddesi sırasıyla</option>' +
              '<option value="unsolved"' + (s.order === 'unsolved' ? ' selected' : '') + '>Önce çözülmemiş sorular</option>' +
            '</select></div>' +
          '<label style="display:flex;align-items:center;gap:10px;"><input type="checkbox" id="set-instant"' + (s.instantCheck ? ' checked' : '') + ' style="width:18px;height:18px;" /><span>Şık seçilince cevabı hemen kontrol et</span></label>' +
          '<label style="display:flex;align-items:center;gap:10px;"><input type="checkbox" id="set-dark"' + (state.prefs.theme === 'dark' ? ' checked' : '') + ' style="width:18px;height:18px;" /><span>Koyu tema</span></label>' +
          '<div style="border-top:1px solid var(--line);padding-top:12px;display:grid;gap:8px;">' +
            '<span class="sub" style="margin:0;">Aktif hedef: <strong>' + esc(ctx.inst.ad) + ' · ' + esc(ctx.title.ad) + '</strong></span>' +
            '<button type="button" class="btn btn--secondary btn--sm" id="settings-change-profile">Kurum ve Unvan Değiştir</button>' +
            '<button type="button" class="btn btn--ghost btn--sm" id="settings-reset-data" style="color:var(--bad);justify-content:flex-start;padding-left:0;">Yerel ilerleme verilerini temizle</button>' +
          '</div>';
        document.getElementById('settings-dialog').showModal();
      }

      function openProfileDialog() {
        var ctx = currentContext();
        var body = document.getElementById('profile-body');
        var exOpts = '';
        for (var e = 0; e < ctx.inst.sinavlar.length; e++) {
          var sx = ctx.inst.sinavlar[e];
          exOpts += '<option value="' + esc(sx.id) + '"' + (sx.id === ctx.exam.id ? ' selected' : '') + '>' + esc(sx.ad) + '</option>';
        }
        var tOpts = '';
        for (var u = 0; u < ctx.exam.unvanlar.length; u++) {
          var tu = ctx.exam.unvanlar[u];
          tOpts += '<option value="' + esc(tu.id) + '"' + (tu.id === ctx.title.id ? ' selected' : '') + '>' + esc(tu.ad) + '</option>';
        }
        body.innerHTML = '' +
          '<div class="field"><label for="prof-inst">Kurum</label><select id="prof-inst"><option value="adalet-bakanligi">Adalet Bakanlığı (2025 PGM)</option></select></div>' +
          '<div class="field"><label for="prof-exam">Sınav Türü</label><select id="prof-exam">' + exOpts + '</select></div>' +
          '<div class="field"><label for="prof-title">Unvan</label><select id="prof-title">' + tOpts + '</select></div>' +
          '<button type="button" class="btn btn--primary" id="prof-save-btn">Seçimi Kaydet</button>';
        document.getElementById('profile-dialog').showModal();
      }

      function openPaletteDialog() {
        var sess = getSession(ui.activeQuizId);
        if (!sess) return;
        var html = '<div class="palette-grid">';
        for (var j = 0; j < sess.questionIds.length; j++) {
          var qid = sess.questionIds[j];
          var cls = 'pal-btn';
          if (j === sess.currentIndex) cls += ' is-cur';
          if (sess.checkedIds[qid]) {
            var ans = sess.answers[qid];
            var ok = ans != null && sess.optionCache[qid] && sess.optionCache[qid][ans] && sess.optionCache[qid][ans].ok;
            cls += ok ? ' is-ok' : ' is-bad';
          }
          html += '<button type="button" class="' + cls + '" data-pal-idx="' + j + '">' + (j + 1) + '</button>';
        }
        html += '</div>';
        document.getElementById('palette-body').innerHTML = html;
        document.getElementById('palette-dialog').showModal();
      }

      function openResourceDialog(kind) {
        var titleEl = document.getElementById('resource-title');
        var bodyEl = document.getElementById('resource-body');
        var html = '';
        if (kind === 'deadlines') {
          titleEl.textContent = 'Resmî Süreler Tablosu';
          html = '<div class="q-table-wrap"><table class="q-table"><thead><tr><th>Konu / İşlem</th><th>Süre</th><th>Başlangıç</th><th>Dayanak</th></tr></thead><tbody>';
          for (var i = 0; i < DATA.deadlines.length; i++) {
            var d = DATA.deadlines[i];
            html += '<tr><td>' + esc(d.konu) + '</td><td><strong>' + esc(d.sure) + '</strong></td><td>' + esc(d.bas) + '</td><td>' + esc(d.m) + '</td></tr>';
          }
          html += '</tbody></table></div>';
        } else if (kind === 'penalties') {
          titleEl.textContent = 'Cezalar ve Yaptırımlar Tablosu';
          html = '<div class="q-table-wrap"><table class="q-table"><thead><tr><th>Fiil</th><th>Yaptırım</th><th>Dayanak</th></tr></thead><tbody>';
          for (var p = 0; p < DATA.penalties.length; p++) {
            var pn = DATA.penalties[p];
            html += '<tr><td>' + esc(pn.fiil) + '</td><td><strong>' + esc(pn.yaptirim) + '</strong></td><td>' + esc(pn.m) + '</td></tr>';
          }
          html += '</tbody></table></div>';
        } else {
          titleEl.textContent = 'Hatırlatma Kartları';
          html = '<div class="list-clean">';
          for (var c = 0; c < DATA.cards.length; c++) {
            var cd = DATA.cards[c];
            html += '<div class="list-row"><div class="list-row__main"><span class="list-row__title">' + esc(cd.t) + '</span><span class="list-row__sub">' + esc(cd.i) + ' — ' + esc(cd.a) + '</span></div></div>';
          }
          html += '</div>';
        }
        bodyEl.innerHTML = html;
        document.getElementById('resource-dialog').showModal();
      }

      /* ---------------- MAIN RENDER ---------------- */

      function render() {
        applyTheme();
        var ctx = currentContext();
        var main = document.getElementById('main');
        var bNav = document.getElementById('bottom-nav');
        var sNav = document.getElementById('sidebar-nav');
        var topActions = document.getElementById('topbar-actions');
        var chipText = document.getElementById('scope-chip-text');

        if (chipText) {
          chipText.textContent = ctx.inst.ad + ' · ' + ctx.title.ad;
        }

        var showChromeNav = ui.screen !== 'onboarding' && ui.screen !== 'quiz' && ui.screen !== 'result';
        bNav.hidden = !showChromeNav;
        sNav.hidden = !showChromeNav;
        topActions.style.display = ui.screen === 'onboarding' ? 'none' : 'flex';
        main.className = 'main' + (ui.screen === 'quiz' ? ' is-quiz' : '');

        if (showChromeNav) {
          var navMarkup = buildNavHtml();
          bNav.innerHTML = navMarkup;
          sNav.innerHTML = navMarkup;
        }

        if (ui.screen === 'onboarding') {
          main.innerHTML = renderOnboarding();
        } else if (ui.screen === 'home') {
          main.innerHTML = renderHome();
        } else if (ui.screen === 'courses') {
          main.innerHTML = renderCourses();
        } else if (ui.screen === 'tests') {
          main.innerHTML = renderTests();
        } else if (ui.screen === 'booklets') {
          main.innerHTML = renderBooklets();
        } else if (ui.screen === 'progress') {
          main.innerHTML = renderProgress();
        } else if (ui.screen === 'quiz') {
          main.innerHTML = renderQuiz();
        } else if (ui.screen === 'result') {
          main.innerHTML = renderResult();
        }
      }

      /* ---------------- EVENTS ---------------- */

      document.addEventListener('click', function (e) {
        var btn = e.target.closest('button');
        if (!btn) return;

        if (btn.id === 'brand-btn') {
          if (state.prefs.remembered) {
            stopQuizTimer();
            ui.screen = 'home';
            render();
          }
          return;
        }

        if (btn.dataset.nav) {
          stopQuizTimer();
          ui.screen = btn.dataset.nav;
          render();
          window.scrollTo(0, 0);
          return;
        }

        /* Onboarding */
        if (btn.dataset.onbInst) {
          state.prefs.institutionId = btn.dataset.onbInst;
          ui.onbSearch = '';
          ui.onbStep = 2;
          render();
          return;
        }
        if (btn.dataset.onbExam) {
          state.prefs.examTypeId = btn.dataset.onbExam;
          var ctxEx = currentContext();
          if (ctxEx.exam.unvanlar[0]) state.prefs.titleId = ctxEx.exam.unvanlar[0].id;
          ui.onbSearch = '';
          ui.onbStep = 3;
          render();
          return;
        }
        if (btn.dataset.onbTitle) {
          state.prefs.titleId = btn.dataset.onbTitle;
          ui.onbSearch = '';
          ui.onbStep = 4;
          render();
          return;
        }
        if (btn.dataset.onbStep) {
          ui.onbSearch = '';
          ui.onbStep = Number(btn.dataset.onbStep) || 1;
          render();
          return;
        }
        if (btn.id === 'onb-finish-btn') {
          var rem = document.getElementById('onb-remember-chk');
          state.prefs.remembered = rem ? Boolean(rem.checked) : true;
          saveState();
          ui.screen = 'home';
          render();
          return;
        }

        /* Home Actions */
        if (btn.id === 'home-quick-start') {
          var ctxQ = currentContext();
          startSession({
            mode: 'Normal Soru Çözme',
            courseId: ctxQ.title.id,
            courseName: ctxQ.title.ad,
            topicName: 'Tüm Müfredat'
          });
          return;
        }
        if (btn.dataset.resume) {
          resumeSession(btn.dataset.resume);
          return;
        }
        if (btn.dataset.delSession) {
          deleteSession(btn.dataset.delSession);
          return;
        }

        /* Courses Actions */
        if (btn.id === 'toggle-all-tree') {
          ui.allExpanded = !ui.allExpanded;
          render();
          return;
        }
        if (btn.dataset.cgroup) {
          ui.courseGroup = btn.dataset.cgroup;
          render();
          return;
        }
        if (btn.dataset.solveBolums) {
          var bArr = btn.dataset.solveBolums.split(',').filter(Boolean);
          startSession({
            mode: 'Konu Çalışması',
            courseName: btn.dataset.solveCourse || 'Ders Çalışması',
            topicName: btn.dataset.solveTopic || 'Seçili Kapsam',
            bolums: bArr
          });
          return;
        }
        if (btn.dataset.solveIds) {
          var idArr = btn.dataset.solveIds.split(',').filter(Boolean);
          var qsByIds = [];
          for (var i2 = 0; i2 < idArr.length; i2++) {
            if (Q_BY_ID[idArr[i2]]) qsByIds.push(Q_BY_ID[idArr[i2]]);
          }
          startSession({
            mode: 'Madde Çalışması',
            courseName: btn.dataset.solveCourse || 'Mevzuat',
            topicName: btn.dataset.solveTopic || 'Madde Soruları',
            questions: qsByIds,
            count: qsByIds.length,
            ignoreDifficulty: true
          });
          return;
        }
        if (btn.dataset.solveRange) {
          var rBox = btn.parentNode;
          var fIn = rBox.querySelector('[data-range-from]');
          var tIn = rBox.querySelector('[data-range-to]');
          var rBolums = btn.dataset.solveRange.split(',').filter(Boolean);
          var rPool = collectQuestionsForBolums(rBolums);
          var fromIdx = Math.max(1, Number(fIn && fIn.value) || 1);
          var toIdx = Math.min(rPool.length, Number(tIn && tIn.value) || rPool.length);
          if (toIdx < fromIdx) toIdx = fromIdx;
          startSession({
            mode: 'Sayfa / Aralık Çalışması',
            courseName: btn.dataset.solveCourse || 'Ders',
            topicName: 'Soru / Madde Aralığı (' + fromIdx + '–' + toIdx + ')',
            questions: rPool.slice(fromIdx - 1, toIdx),
            count: toIdx - fromIdx + 1,
            order: 'madde',
            ignoreDifficulty: true
          });
          return;
        }

        /* Tests Actions */
        if (btn.dataset.mode) {
          var m = btn.dataset.mode;
          var ctxM = currentContext();
          if (m === 'normal') {
            startSession({ mode: 'Normal Soru Çözme', courseName: ctxM.title.ad, topicName: 'Genel Sınav Hazırlığı' });
          } else if (m === 'fast') {
            startSession({ mode: 'Hızlı Soru', courseName: ctxM.title.ad, topicName: '10 Soruluk Hızlı Tekrar', count: 10 });
          } else if (m === 'race60') {
            startSession({ mode: '60 Saniye Yarış', courseName: ctxM.title.ad, topicName: '60 Saniye Zamana Karşı', count: 30, timerSec: 60 });
          } else if (m === 'mixed') {
            startSession({ mode: 'Karma Test', courseName: ctxM.title.ad, topicName: 'Ortak ve Alan Karma' });
          } else if (m === 'mistakes') {
            var mQs = getMistakeQuestions(false);
            startSession({ mode: 'Hatalı Sorularım', courseName: 'Hata Arşivi', topicName: 'Yanlış Yapılan Sorular', questions: mQs, count: mQs.length, ignoreDifficulty: true });
          } else if (m === 'saved') {
            var sQs = getSavedQuestions();
            startSession({ mode: 'Kaydettiklerim', courseName: 'Kayıtlı Sorular', topicName: 'İşaretli Sorular', questions: sQs, count: sQs.length, ignoreDifficulty: true });
          } else if (m === 'retry-wrong') {
            var pQs = getMistakeQuestions(true);
            startSession({ mode: 'Yanlışları Tekrar Çöz', courseName: 'Tekrar Döngüsü', topicName: 'Bekleyen Hatalar', questions: pQs, count: pQs.length, ignoreDifficulty: true });
          } else if (m === 'summaries') {
            var pan = document.getElementById('topic-summaries-panel');
            if (pan && pan.scrollIntoView) pan.scrollIntoView({ behavior: 'smooth' });
          }
          return;
        }

        /* Booklets Actions */
        if (btn.dataset.openBooklet) {
          var bkBol = (btn.dataset.bkBolums || '').split(',').filter(Boolean);
          startSession({
            mode: 'Kitapçık Çalışması',
            courseName: btn.dataset.bkTitle || 'Sınav Kitapçığı',
            topicName: 'Kitapçık Çözümü',
            bookletId: btn.dataset.openBooklet,
            bolums: bkBol,
            count: Number(btn.dataset.bkCount) || 20,
            timerSec: Number(btn.dataset.bkTimer) || 0,
            order: 'madde',
            ignoreDifficulty: true
          });
          return;
        }
        if (btn.dataset.openResource) {
          openResourceDialog(btn.dataset.openResource);
          return;
        }

        /* Result Actions */
        if (btn.dataset.viewResult) {
          ui.lastResultId = btn.dataset.viewResult;
          ui.screen = 'result';
          render();
          return;
        }
        if (btn.id === 'result-retry-wrong') {
          var rSess = getSession(ui.lastResultId);
          if (rSess) {
            var wList = [];
            for (var ri2 = 0; ri2 < rSess.questionIds.length; ri2++) {
              var rq = rSess.questionIds[ri2];
              var rans = rSess.answers[rq];
              var ropt = rans != null && rSess.optionCache[rq] && rSess.optionCache[rq][rans];
              if (rans != null && (!ropt || !ropt.ok) && Q_BY_ID[rq]) wList.push(Q_BY_ID[rq]);
            }
            if (wList.length) {
              startSession({
                mode: 'Yanlışları Tekrar Çöz',
                courseName: rSess.courseName,
                topicName: 'Test Hataları Tekrarı',
                questions: wList,
                count: wList.length,
                ignoreDifficulty: true
              });
            }
          }
          return;
        }

        /* Quiz Controls */
        if (btn.dataset.pickOpt != null) {
          var sessP = getSession(ui.activeQuizId);
          if (!sessP) return;
          var qidP = sessP.questionIds[sessP.currentIndex];
          if (sessP.checkedIds[qidP]) return;
          sessP.answers[qidP] = Number(btn.dataset.pickOpt);
          touchSession(sessP);
          if (state.settings.instantCheck) {
            commitAnswerCheck(sessP, qidP, false);
          } else {
            render();
          }
          return;
        }
        if (btn.id === 'quiz-check-btn') {
          var sessC = getSession(ui.activeQuizId);
          if (!sessC) return;
          commitAnswerCheck(sessC, sessC.questionIds[sessC.currentIndex], false);
          return;
        }
        if (btn.id === 'quiz-next-btn' || btn.id === 'quiz-skip-btn') {
          var sessN = getSession(ui.activeQuizId);
          if (!sessN) return;
          if (sessN.currentIndex + 1 < sessN.questionIds.length) {
            sessN.currentIndex += 1;
            touchSession(sessN);
            render();
            window.scrollTo(0, 0);
          }
          return;
        }
        if (btn.id === 'quiz-prev-btn') {
          var sessPr = getSession(ui.activeQuizId);
          if (!sessPr) return;
          if (sessPr.currentIndex > 0) {
            sessPr.currentIndex -= 1;
            touchSession(sessPr);
            render();
            window.scrollTo(0, 0);
          }
          return;
        }
        if (btn.id === 'quiz-save-btn') {
          var sessSv = getSession(ui.activeQuizId);
          if (!sessSv) return;
          var qSv = sessSv.questionIds[sessSv.currentIndex];
          if (state.savedIds[qSv]) {
            delete state.savedIds[qSv];
            delete sessSv.savedIds[qSv];
          } else {
            state.savedIds[qSv] = true;
            sessSv.savedIds[qSv] = true;
          }
          touchSession(sessSv);
          render();
          return;
        }
        if (btn.id === 'quiz-exit-btn') {
          stopQuizTimer();
          var sessEx = getSession(ui.activeQuizId);
          if (sessEx) touchSession(sessEx);
          ui.screen = 'home';
          render();
          window.scrollTo(0, 0);
          return;
        }
        if (btn.id === 'quiz-finish-btn' || btn.id === 'quiz-end-early-btn') {
          finishSession(ui.activeQuizId);
          return;
        }
        if (btn.id === 'quiz-palette-btn') {
          openPaletteDialog();
          return;
        }
        if (btn.dataset.palIdx != null) {
          var sessPal = getSession(ui.activeQuizId);
          if (sessPal) {
            sessPal.currentIndex = Number(btn.dataset.palIdx) || 0;
            touchSession(sessPal);
            document.getElementById('palette-dialog').close();
            render();
          }
          return;
        }
        if (btn.id === 'quiz-report-btn') {
          var sessRp = getSession(ui.activeQuizId);
          if (!sessRp) return;
          var qRp = Q_BY_ID[sessRp.questionIds[sessRp.currentIndex]];
          document.getElementById('report-q-ref').textContent = 'Soru: ' + (qRp ? (qRp.m || qRp.id) : '');
          document.getElementById('report-note').value = '';
          document.getElementById('report-dialog').showModal();
          return;
        }

        /* Dialog Triggers */
        if (btn.id === 'open-settings-btn' || btn.id === 'tests-settings-btn') {
          openSettingsDialog();
          return;
        }
        if (btn.id === 'settings-close-btn') {
          document.getElementById('settings-dialog').close();
          return;
        }
        if (btn.id === 'settings-save-btn') {
          state.settings.questionCount = Number(document.getElementById('set-count').value);
          state.settings.durationMin = Number(document.getElementById('set-duration').value);
          state.settings.optionCount = Number(document.getElementById('set-optcount').value) || 5;
          state.settings.difficulty = document.getElementById('set-diff').value;
          state.settings.order = document.getElementById('set-order').value;
          state.settings.instantCheck = Boolean(document.getElementById('set-instant').checked);
          state.prefs.theme = document.getElementById('set-dark').checked ? 'dark' : 'light';
          saveState();
          document.getElementById('settings-dialog').close();
          showToast('Ayarlar kaydedildi.');
          render();
          return;
        }
        if (btn.id === 'settings-change-profile') {
          document.getElementById('settings-dialog').close();
          openProfileDialog();
          return;
        }
        if (btn.id === 'settings-reset-data') {
          safeRemove(STORE_KEY);
          state = defaultState();
          state.prefs.remembered = true;
          saveState();
          document.getElementById('settings-dialog').close();
          ui.screen = 'home';
          showToast('Yerel çalışma verileri sıfırlandı.');
          render();
          return;
        }

        if (btn.id === 'open-profile-btn') {
          openProfileDialog();
          return;
        }
        if (btn.id === 'profile-close-btn') {
          document.getElementById('profile-dialog').close();
          return;
        }
        if (btn.id === 'prof-save-btn') {
          state.prefs.institutionId = document.getElementById('prof-inst').value;
          state.prefs.examTypeId = document.getElementById('prof-exam').value;
          state.prefs.titleId = document.getElementById('prof-title').value;
          state.prefs.remembered = true;
          saveState();
          document.getElementById('profile-dialog').close();
          showToast('Hedef unvan güncellendi.');
          render();
          return;
        }

        if (btn.id === 'palette-close-btn') {
          document.getElementById('palette-dialog').close();
          return;
        }
        if (btn.id === 'report-close-btn') {
          document.getElementById('report-dialog').close();
          return;
        }
        if (btn.id === 'resource-close-btn') {
          document.getElementById('resource-dialog').close();
          return;
        }
        if (btn.id === 'resource-print-btn') {
          window.print();
          return;
        }
      });

      document.addEventListener('input', function (e) {
        if (e.target.id === 'onb-search-input') {
          ui.onbSearch = e.target.value;
          var pos = e.target.selectionStart;
          render();
          var inp = document.getElementById('onb-search-input');
          if (inp) {
            inp.focus();
            if (typeof pos === 'number' && inp.setSelectionRange) inp.setSelectionRange(pos, pos);
          }
        } else if (e.target.id === 'course-search-input') {
          ui.courseSearch = e.target.value;
          var cPos = e.target.selectionStart;
          render();
          var cInp = document.getElementById('course-search-input');
          if (cInp) {
            cInp.focus();
            if (typeof cPos === 'number' && cInp.setSelectionRange) cInp.setSelectionRange(cPos, cPos);
          }
        }
      });

      document.addEventListener('change', function (e) {
        var el = e.target;
        if (el.id === 'summary-kanun-select') {
          ui.summaryKanun = el.value;
          render();
        } else if (el.id === 'bf-inst') {
          ui.bookletFilters.institutionId = el.value;
          render();
        } else if (el.id === 'bf-exam') {
          ui.bookletFilters.examTypeId = el.value;
          render();
        } else if (el.id === 'bf-title') {
          ui.bookletFilters.titleId = el.value;
          render();
        } else if (el.id === 'bf-year') {
          ui.bookletFilters.year = el.value;
          render();
        } else if (el.id === 'bf-kind') {
          ui.bookletFilters.kind = el.value;
          render();
        } else if (el.id === 'prof-exam') {
          var instP = findInstitution(document.getElementById('prof-inst').value);
          var exP = findExam(instP, el.value);
          var selT = document.getElementById('prof-title');
          if (selT && exP) {
            var optsHtml = '';
            for (var u2 = 0; u2 < exP.unvanlar.length; u2++) {
              optsHtml += '<option value="' + esc(exP.unvanlar[u2].id) + '">' + esc(exP.unvanlar[u2].ad) + '</option>';
            }
            selT.innerHTML = optsHtml;
          }
        }
      });

      var reportForm = document.getElementById('report-form');
      if (reportForm) {
        reportForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var note = (document.getElementById('report-note').value || '').trim();
          if (note.length < 10) return;
          var sessRp = getSession(ui.activeQuizId);
          var qidRp = sessRp ? sessRp.questionIds[sessRp.currentIndex] : '';
          state.reports.unshift({
            id: uid('rep'),
            questionId: qidRp,
            reason: document.getElementById('report-reason').value,
            note: note,
            createdAt: new Date().toISOString()
          });
          saveState();
          document.getElementById('report-dialog').close();
          showToast('Bildirim yerel kayda alındı (sunucu entegrasyonu sonraki adımda).');
        });
      }

      wireDialogDismiss(document.getElementById('settings-dialog'));
      wireDialogDismiss(document.getElementById('profile-dialog'));
      wireDialogDismiss(document.getElementById('report-dialog'));
      wireDialogDismiss(document.getElementById('palette-dialog'));
      wireDialogDismiss(document.getElementById('resource-dialog'));

      window.addEventListener('pagehide', function () {
        if (ui.screen === 'quiz') saveState();
      });

      render();
    })();
  </script>
</body>
</html>
"""


def main() -> None:
    data = build_embedded_data()
    raw_json = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    safe_json = raw_json.replace("</", "<\\/")

    html = (
        HTML_TEMPLATE.replace("__TOTAL_POOL__", f"{data['systemMeta']['totalPoolQuestions']:,}".replace(",", "."))
        .replace("__TOTAL_STATUTES__", str(data["systemMeta"]["totalStatutes"]))
        .replace("__TOTAL_ARTICLES__", f"{data['systemMeta']['totalArticles']:,}".replace(",", "."))
        .replace("__EMBEDDED_JSON__", safe_json)
    )

    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    OUT_FILE.write_text(html, encoding="utf-8")

    # Görünür unvan listesinde Ek-1 / Ek-2 sızıntısı olmadığını doğrula
    for inst in data["institutions"]:
        for ex in inst["sinavlar"]:
            for u in ex["unvanlar"]:
                assert not re.search(r"\bEk-\d+", u["ad"]), f"İstenmeyen Ek kodu unvan adında kaldı: {u['ad']}"

    size_kb = OUT_FILE.stat().st_size / 1024
    print(f"Generated {OUT_FILE} ({size_kb:.1f} KB)")
    print(
        f"Questions embedded: {data['systemMeta']['embeddedQuestions']} / "
        f"{data['systemMeta']['totalPoolQuestions']}, "
        f"Cards: {len(data['cards'])}, Deadlines: {len(data['deadlines'])}, Penalties: {len(data['penalties'])}"
    )


if __name__ == "__main__":
    main()
