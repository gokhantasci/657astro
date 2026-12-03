#!/usr/bin/env python3
"""
657 On Parmak — Faz 1 (16 Ekran) Etkileşimli Tasarım Prototipi Üreticisi.
Canlı üretim dosyalarına dokunmadan public/dosyalar/onparmak-tasarim-prototipi.html üretir.
"""

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ARCHIVE_SRC = ROOT / "public" / "veri" / "klavye-metinleri.json"
OUT_FILE = ROOT / "public" / "dosyalar" / "onparmak-tasarim-prototipi.html"


def trim_words(text: str, limit: int = 85) -> str:
    words = " ".join(text.split()).split(" ")
    if len(words) <= limit:
        return " ".join(words)
    return " ".join(words[:limit])


def build_archive_subset() -> dict:
    raw = json.loads(ARCHIVE_SRC.read_text(encoding="utf-8"))
    metinler = raw["metinler"]
    gruplar_raw = raw["gruplar"]

    groups = []
    for g in gruplar_raw:
        ogeler = g.get("ogeler", [])
        samples = []
        for idx, oge in enumerate(ogeler[:3]):
            t_idx = oge.get("t", 0)
            full_text = metinler[t_idx] if 0 <= t_idx < len(metinler) else ""
            samples.append(
                {
                    "id": f"{g['id']}#{idx + 1}",
                    "ad": oge.get("ad", f"Metin {idx + 1}"),
                    "tamKelime": oge.get("k", len(full_text.split())),
                    "metin": trim_words(full_text, 85),
                }
            )
        groups.append(
            {
                "id": g["id"],
                "kurum": g.get("kurum", "Diğer"),
                "yil": str(g.get("yil", "")),
                "baslik": g.get("baslik", g["id"]),
                "toplamMetin": len(ogeler),
                "ornekler": samples,
            }
        )

    return {
        "toplamGrup": len(gruplar_raw),
        "toplamBenzersizMetin": len(metinler),
        "gruplar": groups,
    }


HTML_TEMPLATE = r"""<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='6' fill='%23172D4B'/%3E%3Ctext x='5' y='21' font-family='sans-serif' font-size='14' font-weight='800' fill='%23ffffff'%3E657%3C/text%3E%3C/svg%3E">
<meta name="color-scheme" content="light dark">
<script>
try {
  var _pt = localStorage.getItem('657:proto:v1:theme');
  var _mc = document.querySelector('meta[name="color-scheme"]');
  if (_mc) _mc.content = _pt === 'light' ? 'light' : (_pt === 'dark' || _pt === 'nord' ? 'dark' : 'light dark');
} catch (e) {}
</script>
<title>657 On Parmak — Prototip</title>
<style>
*,*::before,*::after{box-sizing:border-box}
:root{
  color-scheme:light dark;
  --bg:#F6F8FC;
  --panel:#FFFFFF;
  --fg:#263449;
  --heading:#172D4B;
  --muted:#52647B;
  --line:#DCE4EF;
  --accent:#3564C5;
  --tint:#E7EDFC;
  --good:#238469;
  --bad:#C84655;
  --bad-bg:rgba(200,70,85,.12);
  --good-bg:rgba(35,132,105,.12);
  --f-fg:#238469;--f-bg:#E5F5EE;
  --q-fg:#7947A9;--q-bg:#F0E8FA;
  --e-fg:#087F98;--e-bg:#DDF3F6;
  --ex-fg:#A66C16;--ex-bg:#FFF0D9;
  --exm-fg:#3564C5;--exm-bg:#E7EDFC;
  --type-font:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
  --type-size:21px;
  --type-leading:1.85;
  --stage-max:820px;
}
:root:has(> head > meta[name="color-scheme"][content="dark"]){color-scheme:dark}
:root:has(> head > meta[name="color-scheme"][content="light"]){color-scheme:light}

body[data-theme="dark"]{
  --bg:#141D2B;--panel:#202C3C;--fg:#E5EDF7;--heading:#FFFFFF;--muted:#B0BFD1;--line:#39495E;
  --accent:#93B4F5;--tint:#293952;--good:#6EE7B7;--bad:#FB7185;
  --bad-bg:rgba(251,113,133,.16);--good-bg:rgba(110,231,183,.14);
  --f-fg:#6EE7B7;--f-bg:#1A3732;--q-fg:#D2B4FF;--q-bg:#2E2246;
  --e-fg:#67E8F9;--e-bg:#193541;--ex-fg:#FCD34D;--ex-bg:#382C18;
  --exm-fg:#93B4F5;--exm-bg:#233554;
}
body[data-theme="nord"]{
  --bg:#2E3440;--panel:#3B4252;--fg:#ECEFF4;--heading:#ECEFF4;--muted:#D8DEE9;--line:#4C566A;
  --accent:#88C0D0;--tint:#434C5E;--good:#A3BE8C;--bad:#BF616A;
  --bad-bg:rgba(191,97,106,.2);--good-bg:rgba(163,190,140,.16);
  --f-fg:#A3BE8C;--f-bg:#35443C;--q-fg:#B48EAD;--q-bg:#423648;
  --e-fg:#88C0D0;--e-bg:#334652;--ex-fg:#EBCB8B;--ex-bg:#484031;
  --exm-fg:#81A1C1;--exm-bg:#364255;
}

body{
  margin:0;background:var(--bg);color:var(--fg);
  font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;
  min-height:100vh;display:flex;flex-direction:column;
}
button,select,input,textarea{font:inherit;color:inherit}
button,select,input,textarea{
  border:1px solid var(--line);border-radius:6px;background:var(--panel);padding:9px 12px;
}
button{cursor:pointer}
button:hover{border-color:var(--accent)}
button:focus-visible,select:focus-visible,textarea:focus-visible,input:focus-visible,a:focus-visible,summary:focus-visible{
  outline:2px solid var(--accent);outline-offset:2px;
}
button.primary{background:var(--accent);color:#FFFFFF;border-color:var(--accent);font-weight:650}
body[data-theme="nord"] button.primary{color:#2E3440}
body[data-theme="dark"] button.primary{color:#0F172A}
button.sm{padding:6px 10px;font-size:13px}
button.link{border:0;background:none;color:var(--accent);padding:4px 0;font-weight:500}
button.link:hover{text-decoration:underline}
button.active, .seg.active{
  background:var(--tint);border-color:var(--accent);color:var(--accent);font-weight:650;
}

/* Header matching 657-onparmak-final.html */
header{background:#172D4B;color:#FFFFFF}
.head{
  max-width:1100px;margin:auto;display:flex;justify-content:space-between;align-items:center;
  padding:16px 24px;gap:12px;
}
.brand-btn{
  border:0;background:none;color:#FFFFFF;padding:0;display:flex;align-items:baseline;
  font-size:25px;font-weight:800;letter-spacing:-1px;
}
.brand-btn:hover{border:0;opacity:.92}
.brand-btn span{color:#64D0B2}
.brand-btn small{
  font-size:17px;letter-spacing:0;font-weight:550;border-left:1px solid #6B809D;
  padding-left:12px;margin-left:11px;color:#E8EFF9;
}
.head a{color:#D5E1F1;text-decoration:none;font-size:13px}
.head a:hover{color:#FFFFFF;text-decoration:underline}

/* Clean horizontal nav bar matching 657-onparmak-final.html */
nav.topnav{background:var(--panel);border-bottom:1px solid var(--line)}
.nav-wrap{max-width:1100px;margin:auto;padding:0 24px}
.nav-links{
  display:flex;gap:24px;overflow-x:auto;white-space:nowrap;align-items:center;scrollbar-width:thin;
}
.nav-links button.nav-tab{
  border:0;border-radius:0;background:none;padding:14px 0;color:var(--muted);
  font-size:14px;border-bottom:3px solid transparent;flex-shrink:0;
}
.nav-links button.nav-tab:hover{color:var(--heading)}
.nav-links button.nav-tab.active{
  color:var(--accent);border-bottom-color:var(--accent);font-weight:650;
}

/* Popover menu (Diğer) */
.more-menu[popover]{
  margin:0;padding:6px;list-style:none;min-width:230px;
  background:var(--panel);border:1px solid var(--line);border-radius:8px;
  box-shadow:0 8px 24px rgba(15,23,42,.12);color:var(--fg);
}
.more-menu li button{
  width:100%;text-align:left;border:0;border-radius:6px;background:none;
  padding:8px 12px;font-size:14px;display:flex;justify-content:space-between;align-items:center;
}
.more-menu li button:hover{background:var(--tint);color:var(--accent)}
.more-menu .menu-sep{border-top:1px solid var(--line);margin:4px 0;padding-top:4px}

main{max-width:1100px;width:100%;margin:auto;padding:26px 24px 56px;flex:1}
main.zen-mode{max-width:820px;padding-top:34px}
.crumb{font-size:12px;margin-bottom:22px;color:var(--muted)}
h1,h2,h3{color:var(--heading);line-height:1.25;margin:0 0 8px}
h1{font-size:31px;letter-spacing:-.7px}
h2{font-size:19px}
h3{font-size:16px}
.muted,small{color:var(--muted)}
.eyebrow{font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--accent);font-weight:700;margin-bottom:6px}
.hero{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;gap:14px;flex-wrap:wrap}

.grid{display:grid;grid-template-columns:1.12fr 1fr;gap:20px;align-items:start}
.grid-lessons{display:grid;grid-template-columns:1fr 1.12fr;gap:20px;align-items:start}
.grid > *, .grid-lessons > *{min-width:0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.two > *{min-width:0}
.narrow{max-width:580px;margin:auto}

.panel{
  background:var(--panel);border:1px solid var(--line);border-radius:8px;
  overflow:hidden;margin-bottom:16px;
}
.ph{
  background:var(--tint);color:var(--accent);padding:12px 18px;font-weight:650;
  display:flex;justify-content:space-between;align-items:center;gap:10px;
}
.ph.f{background:var(--f-bg);color:var(--f-fg)}
.ph.q{background:var(--q-bg);color:var(--q-fg)}
.ph.e{background:var(--e-bg);color:var(--e-fg)}
.ph.ex{background:var(--ex-bg);color:var(--ex-fg)}
.ph.exm{background:var(--exm-bg);color:var(--exm-fg)}
.pb{padding:18px 20px}

.field{margin-bottom:15px}
.field:last-child{margin-bottom:0}
label,.lbl{display:block;font-size:12px;font-weight:650;color:var(--muted);margin-bottom:6px}
select,textarea,input[type="text"],input[type="number"]{width:100%}
.row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.spread{justify-content:space-between}
.grow{flex:1;min-width:0}
.sep{border-top:1px solid var(--line);margin:15px 0}

.item{
  display:flex;align-items:center;gap:13px;padding:14px 17px;border:0;
  border-bottom:1px solid var(--line);border-radius:0;width:100%;text-align:left;background:var(--panel);
}
.item:last-child{border-bottom:0}
.item:hover{background:var(--tint)}
.ico{
  width:38px;height:38px;display:grid;place-items:center;border-radius:7px;
  font-weight:750;font-size:17px;flex-shrink:0;
}
.ico.f{background:var(--f-bg);color:var(--f-fg)}
.ico.q{background:var(--q-bg);color:var(--q-fg)}
.ico.e{background:var(--e-bg);color:var(--e-fg)}
.ico.exm{background:var(--exm-bg);color:var(--exm-fg)}
.ico.ex{background:var(--ex-bg);color:var(--ex-fg)}

.pill-tag{
  display:inline-flex;align-items:center;padding:2px 8px;border-radius:999px;
  font-size:11px;font-weight:600;background:var(--bg);color:var(--muted);border:1px solid var(--line);
}
.pill-tag.good{background:var(--good-bg);color:var(--good);border-color:transparent}
.pill-tag.bad{background:var(--bad-bg);color:var(--bad);border-color:transparent}

.notice-box{
  padding:11px 14px;border-radius:6px;border:1px solid var(--line);background:var(--bg);
  font-size:13px;color:var(--muted);
}
.notice-box.e-box{border-color:var(--e-fg);background:var(--e-bg);color:var(--heading)}
.notice-box.warn{border-color:var(--ex-fg);background:var(--ex-bg);color:var(--heading)}

details summary{cursor:pointer;color:var(--accent);font-size:13px;font-weight:500;user-select:none}
.adv-body{padding-top:12px}

.bar{height:7px;background:var(--line);border-radius:8px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--good)}

/* Typing Stage */
.stage-shell{max-width:var(--stage-max);margin:0 auto}
.clock{font-size:28px;font-weight:700;font-variant-numeric:tabular-nums;color:var(--accent);line-height:1}
.live-strip{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:12px;color:var(--muted);font-variant-numeric:tabular-nums}
.countdown-banner{
  padding:12px;text-align:center;font-weight:700;font-size:17px;
  background:var(--exm-bg);color:var(--exm-fg);border-radius:6px;margin-bottom:12px;
}

.typing-text{
  font-family:var(--type-font);font-size:var(--type-size);line-height:var(--type-leading);
  overflow-wrap:anywhere;word-break:normal;user-select:none;
}
.classic-source{
  max-height:205px;overflow-y:auto;padding:15px;border:1px solid var(--line);
  border-radius:6px;background:var(--bg);margin-bottom:14px;
}
.classic-word{display:inline-block;padding:1px 4px;border-radius:4px;margin:0 1px}
.classic-word.active{background:var(--tint);color:var(--accent);font-weight:650;outline:1px solid var(--accent)}
.classic-word.ok{color:var(--good)}
.classic-word.err{color:var(--bad);background:var(--bad-bg)}

textarea.type-area{font-family:var(--type-font);font-size:20px;line-height:1.65;min-height:145px;resize:vertical}
textarea.type-area.blind-input{-webkit-text-security:disc}

/* Genuine Inline Stage (Monkeytype style - NO visible textarea) */
.inline-stage{
  position:relative;padding:16px;border:1px solid var(--line);border-radius:6px;
  background:var(--bg);cursor:text;min-height:150px;max-height:220px;overflow-y:auto;
}
.inline-stage:focus-within{border-color:var(--accent);outline:2px solid color-mix(in srgb,var(--accent) 20%,transparent)}
.inline-capture{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;border:0;padding:0;pointer-events:none}
.mt-word{display:inline-block;margin-right:.42em;margin-bottom:.1em;border-bottom:2px solid transparent}
.mt-word.active{border-bottom-color:color-mix(in srgb,var(--accent) 35%,transparent)}
.mt-ch{position:relative;color:var(--muted)}
.mt-ch.good{color:var(--good)}
.mt-ch.bad{color:var(--bad)}
body[data-err="bg"] .mt-ch.bad{background:var(--bad-bg);border-radius:2px}
body[data-err="underline"] .mt-ch.bad{text-decoration:underline wavy var(--bad)}
body[data-err="color"] .mt-ch.bad{background:none}
.mt-ch.extra{color:var(--bad);text-decoration:underline}

.mt-ch.caret::before{content:"";position:absolute;left:-1px;top:.12em;bottom:.12em;width:2px;background:var(--accent)}
body[data-cursor="block"] .mt-ch.caret{background:var(--accent);color:var(--panel);border-radius:2px}
body[data-cursor="block"] .mt-ch.caret::before{display:none}
body[data-cursor="underline"] .mt-ch.caret::before{left:0;right:0;top:auto;bottom:.05em;width:auto;height:3px}
@keyframes caretBlink{0%,49%{opacity:1}50%,100%{opacity:.25}}
body[data-cursor-anim="smooth"] .mt-ch.caret::before{transition:all .08s ease;animation:caretBlink 1.1s infinite}

/* Kelime Akışı (10FastFingers style) */
.word-stream-box{
  padding:15px;border:1px solid var(--line);border-radius:6px;background:var(--bg);
  margin-bottom:14px;display:flex;flex-wrap:wrap;gap:6px 9px;align-items:baseline;
}
.stream-word{font-family:var(--type-font);font-size:var(--type-size);padding:2px 7px;border-radius:4px;color:var(--fg)}
.stream-word.current{background:var(--tint);color:var(--accent);outline:1px solid var(--accent);font-weight:650}
.stream-word.ok{color:var(--good)}
.stream-word.err{color:var(--bad);background:var(--bad-bg)}

.focus-word-card{text-align:center;padding:34px 16px;border:1px solid var(--line);border-radius:6px;background:var(--bg);margin-bottom:14px}
.focus-word-main{font-family:var(--type-font);font-size:38px;font-weight:750;color:var(--heading)}
.focus-word-next{font-size:14px;color:var(--muted);margin-top:8px}
.scroll-track{
  padding:16px 18px;border:1px solid var(--line);border-radius:6px;background:var(--bg);
  font-family:monospace;font-size:25px;white-space:nowrap;overflow:hidden;
}
.guide-banner{
  display:flex;justify-content:center;align-items:center;gap:12px;flex-wrap:wrap;
  padding:10px;border-radius:6px;background:var(--tint);color:var(--heading);margin-bottom:12px;
}
.guide-key-pill{
  min-width:50px;height:40px;padding:0 12px;display:inline-grid;place-items:center;
  border-radius:6px;background:var(--panel);border:2px solid var(--accent);
  font-size:19px;font-weight:800;color:var(--accent);
}

/* Fluid Virtual Keyboard — fits any column width without clipping or overflow */
.vk-wrap{
  width:100%;max-width:100%;overflow:hidden;margin-top:14px;padding:10px;
  border:1px solid var(--line);border-radius:8px;background:var(--panel);
}
.vk-row{display:flex;justify-content:center;gap:3px;width:100%;margin-bottom:4px}
.vk-row:last-child{margin-bottom:0}
.vk-key{
  flex:1 1 0;min-width:0;height:30px;padding:0 2px;border-radius:4px;
  border:1px solid var(--line);background:var(--bg);
  display:inline-flex;align-items:center;justify-content:center;
  font-size:11px;font-weight:600;text-transform:uppercase;color:var(--fg);
  white-space:nowrap;overflow:hidden;text-overflow:clip;
}
.vk-key.wide-bs{flex:1.65 1 0;text-transform:none;font-size:11px}
.vk-key.wide{flex:0 1 52%;max-width:220px;height:28px;text-transform:none;font-size:11px}
.vk-key.target-key{background:var(--accent)!important;color:#FFFFFF!important;border-color:var(--accent)!important}
body[data-theme="nord"] .vk-key.target-key{color:#2E3440!important}
.vk-key.f1,.vk-key.f9{border-bottom:2.5px solid #D97706}
.vk-key.f2,.vk-key.f8{border-bottom:2.5px solid #7C3AED}
.vk-key.f3,.vk-key.f7{border-bottom:2.5px solid #2563EB}
.vk-key.f4,.vk-key.f6{border-bottom:2.5px solid #059669}
.vk-key.f5{border-bottom:2.5px solid #52647B}

/* Stats & Charts */
.stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}
.stat-box{padding:14px 8px;text-align:center;border:1px solid var(--line);border-radius:6px;background:var(--panel)}
.stat-box small{display:block;font-size:11px;font-weight:600}
.stat-box strong{display:block;font-size:25px;color:var(--heading);margin-top:3px;font-variant-numeric:tabular-nums}
.stat-box.good strong{color:var(--good)}
.stat-box.bad strong{color:var(--bad)}

svg.line-chart{width:100%;height:135px;display:block;overflow:visible}

.table-wrap{overflow-x:auto}
table.data-tbl{width:100%;border-collapse:collapse;font-size:13px}
table.data-tbl th,table.data-tbl td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:left}
table.data-tbl th{font-size:11px;text-transform:uppercase;color:var(--muted)}

/* Native modal <dialog> per modern-web-guidance */
dialog{
  padding:0;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--fg);
  max-width:740px;width:calc(100% - 28px);box-shadow:0 16px 40px rgba(15,23,42,.24);
}
dialog[open]{display:block}
dialog:modal{overscroll-behavior:contain;max-height:88vh;overflow:auto}
dialog::backdrop{background:rgba(15,23,42,.5);overflow:hidden;overscroll-behavior:contain}
.dlg-head{
  display:flex;justify-content:space-between;align-items:center;padding:14px 18px;
  border-bottom:1px solid var(--line);background:var(--tint);
}
.dlg-head h1{font-size:17px;margin:0}
.dlg-body{padding:18px}
.guide-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.guide-card{
  text-align:left;padding:10px 12px;border:1px solid var(--line);border-radius:6px;background:var(--bg);
  display:flex;justify-content:space-between;align-items:center;gap:8px;
}
.guide-card:hover{border-color:var(--accent);background:var(--tint)}

footer{
  border-top:1px solid var(--line);color:var(--muted);padding:16px 24px;
  max-width:1100px;width:100%;margin:auto;font-size:12px;
  display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;
}

@media(max-width:900px){
  .grid,.grid-lessons{grid-template-columns:1fr}
  .stats-grid{grid-template-columns:repeat(2,1fr)}
}
@media(max-width:640px){
  .head{padding:14px}
  .nav-wrap{padding:0 14px}
  .nav-links{gap:18px}
  main{padding:18px 14px 40px}
  h1{font-size:26px}
  .pb{padding:15px}
  .two,.guide-grid{grid-template-columns:1fr}
  .ico{width:32px;height:32px;font-size:15px}
  .vk-key{height:27px;font-size:10px}
  footer{padding:14px}
}
</style>
</head>
<body data-theme="light" data-resolved-theme="light" data-cursor="line" data-cursor-anim="smooth" data-err="bg">

<header>
  <div class="head">
    <button type="button" class="brand-btn" data-go="home" aria-label="657 On Parmak Ana Sayfa">657<span>.</span><small>onparmak</small></button>
    <a href="https://657.com.tr/" target="_blank" rel="noopener">657.com.tr ↗</a>
  </div>
</header>

<nav class="topnav" aria-label="On Parmak Ana Menü">
  <div class="nav-wrap">
    <div class="nav-links" id="navLinks"></div>
    <ul id="moreMenu" class="more-menu" popover>
      <li><button type="button" data-go="styles" data-close-pop><span>Yazma stilleri (8)</span><small>›</small></button></li>
      <li><button type="button" data-go="settings" data-close-pop><span>Tema ve gelişmiş ayarlar</span><small>›</small></button></li>
      <li class="menu-sep"><button type="button" data-go="extras" data-close-pop><span>Canlı Sınav · Oyunlar · Kriterler</span><small>›</small></button></li>
      <li><button type="button" data-open-guide data-close-pop><span>16 Ekran Prototip Rehberi</span><small>⌘</small></button></li>
    </ul>
  </div>
</nav>

<main id="main"></main>

<footer>
  <div>© 657.com.tr · On Parmak — Etkileşimli tasarım prototipi (örnek veriler içerir)</div>
  <div class="row">
    <button type="button" class="link" data-open-guide>16 Ekran Prototip Rehberi</button>
    <span class="muted">·</span>
    <button type="button" class="link" data-go="settings">Tema &amp; Ayarlar</button>
  </div>
</footer>

<dialog id="guideDialog" closedby="any" aria-labelledby="guideDialogTitle">
  <div class="dlg-head">
    <h1 id="guideDialogTitle">16 Ekran Tasarım Prototipi Rehberi</h1>
    <form method="dialog"><button type="submit" value="close" class="sm">Kapat</button></form>
  </div>
  <div class="dlg-body">
    <p class="muted" style="margin-top:0">Bölüm 18 kapsamında hazırlanan 16 etkileşimli ekranın tamamına aşağıdan geçebilirsiniz. Arşiv metinleri <code style="font-size:12px">klavye-metinleri.json</code> dosyasından alınmış örnek alt kümedir (tam arşiv: 20 grup, 331 benzersiz metin).</p>
    <div id="guideList" class="guide-grid"></div>
  </div>
</dialog>

<dialog id="quickSettingsDialog" closedby="any" aria-labelledby="qsDialogTitle">
  <div class="dlg-head">
    <h1 id="qsDialogTitle">Görünüm ve Yazma Ayarları</h1>
    <form method="dialog"><button type="submit" value="close" class="sm">Tamam</button></form>
  </div>
  <div class="dlg-body" id="qsDialogBody"></div>
</dialog>

<script>
const ARCHIVE_DATA = __ARCHIVE_DATA__;

const KLAVYE_F = [
  [{ch:'1',p:1},{ch:'2',p:2},{ch:'3',p:3},{ch:'4',p:4},{ch:'5',p:4},{ch:'6',p:6},{ch:'7',p:6},{ch:'8',p:7},{ch:'9',p:8},{ch:'0',p:9},{ch:'backspace',lbl:'⌫',p:9,bs:true}],
  [{ch:'f',p:1},{ch:'g',p:2},{ch:'ğ',p:3},{ch:'ı',p:4},{ch:'o',p:4},{ch:'d',p:6},{ch:'r',p:6},{ch:'n',p:7},{ch:'h',p:8},{ch:'p',p:9},{ch:'q',p:9},{ch:'w',p:9}],
  [{ch:'u',p:1},{ch:'i',p:2},{ch:'e',p:3},{ch:'a',p:4},{ch:'ü',p:4},{ch:'t',p:6},{ch:'k',p:6},{ch:'m',p:7},{ch:'l',p:8},{ch:'y',p:9},{ch:'ş',p:9},{ch:'x',p:9}],
  [{ch:'j',p:1},{ch:'ö',p:2},{ch:'v',p:3},{ch:'c',p:4},{ch:'ç',p:4},{ch:'z',p:6},{ch:'s',p:6},{ch:'b',p:7},{ch:'.',p:8},{ch:',',p:9}],
  [{ch:' ',lbl:'Boşluk',p:5,wide:true}]
];

const KLAVYE_Q = [
  [{ch:'1',p:1},{ch:'2',p:2},{ch:'3',p:3},{ch:'4',p:4},{ch:'5',p:4},{ch:'6',p:6},{ch:'7',p:6},{ch:'8',p:7},{ch:'9',p:8},{ch:'0',p:9},{ch:'backspace',lbl:'⌫',p:9,bs:true}],
  [{ch:'q',p:1},{ch:'w',p:2},{ch:'e',p:3},{ch:'r',p:4},{ch:'t',p:4},{ch:'y',p:6},{ch:'u',p:6},{ch:'ı',p:7},{ch:'o',p:8},{ch:'p',p:9},{ch:'ğ',p:9},{ch:'ü',p:9}],
  [{ch:'a',p:1},{ch:'s',p:2},{ch:'d',p:3},{ch:'f',p:4},{ch:'g',p:4},{ch:'h',p:6},{ch:'j',p:6},{ch:'k',p:7},{ch:'l',p:8},{ch:'ş',p:9},{ch:'i',p:9},{ch:',',p:9}],
  [{ch:'z',p:1},{ch:'x',p:2},{ch:'c',p:3},{ch:'v',p:4},{ch:'b',p:4},{ch:'n',p:6},{ch:'m',p:6},{ch:'ö',p:7},{ch:'ç',p:8},{ch:'.',p:9}],
  [{ch:' ',lbl:'Boşluk',p:5,wide:true}]
];

const PARMAK_ADLARI = {
  1:'Sol Serçe',2:'Sol Yüzük',3:'Sol Orta',4:'Sol İşaret',
  5:'Başparmak',6:'Sağ İşaret',7:'Sağ Orta',8:'Sağ Yüzük',9:'Sağ Serçe'
};

const STYLES = [
  {id:'classic',name:'657 Klasik',badge:'Varsayılan',desc:'Mevcut 657 yazma ekranı: üstte kaynak metin, altta yazma alanı ve ilk tuşta süre başlatma.'},
  {id:'inline',name:'Satır üzerinde',badge:'Monkeytype tarzı',desc:'Ayrı yazma kutusu olmadan doğrudan satır üzerinde yazma, hareketli imleç ve taşma gösterimi.'},
  {id:'words',name:'Kelime akışı',badge:'10FastFingers tarzı',desc:'Aktif kelime vurgulu akış; boşluk tuşuyla sonraki kelimeye hızlı geçiş.'},
  {id:'focus',name:'Tek kelime',badge:'Odak',desc:'Ekran merkezinde tek aktif kelime ve isteğe bağlı sonraki kelime önizlemesi.'},
  {id:'scroll',name:'Kayan satır',badge:'Tek hat',desc:'Kesintisiz tek satırda sağdan sola akan yazı şeridi.'},
  {id:'guide',name:'Rehberli yazma',badge:'Eğitim',desc:'Sıradaki tuş ve parmak rehberi vurgulu sanal klavye + isteğe bağlı sesli geri bildirim.'},
  {id:'blind',name:'Kör yazma',badge:'İleri',desc:'Yazılan karakterler gizlenir; doğruluk ve hız sonucu çalışma sonunda açıklanır.'},
  {id:'zen',name:'Zen',badge:'Serbest',desc:'Referans metinsiz serbest yazma; doğruluk oranı hesaplanmaz.'}
];

const STUDY_METHODS = [
  ['standart','Süreli Standart Sınav'],['tamamla','Metni Bitirme'],['blok','Parça Parça Odak (15)'],
  ['zor','Zor Kelimeler'],['sik-kelime','Sık Kelime Akışı'],['zayif-tus','Zayıf Tuşlarım'],
  ['hece','Hece ve Ritim'],['hatasiz','Hatasız Ritim'],['dikte','Sesli Dikte (Önizleme)'],
  ['en-sik-200','En Sık 200 Kelime'],['en-zor-karma','En Zor Karma'],['hatali-kelimeler','Hatalı Kelimelerim']
];

const SIK_KELIMELER = [
  've','bir','bu','da','de','için','ile','olarak','daha','çok','ama','ancak','veya','ise','kadar','göre','sonra','önce',
  'her','tüm','karar','kanun','mahkeme','dosya','dava','taraf','hakim','savcı','katip','zabıt','icra','tebligat','rapor',
  'bilirkişi','tanık','delil','hüküm','gerekçe','dilekçe','duruşma','tarih','sayılı','madde','fıkra','bent','uyarınca',
  'adalet','bakanlık','personel','genel','müdürlük','kurul','komisyon','atama','görev','yetki','başvuru','belge','bilgi',
  'ceza','cevap','çalışma','çözüm','değer','durum','düzen','emek','evrak','faiz','harç','hata','hedef','hizmet','hukuk',
  'ilam','ilke','imza','inceleme','infaz','işlem','itiraz','izin','kabul','kalem','kayıt','kesin','kıdem','kişi','kural',
  'kurum','makam','memur','metin','miktar','mübaşir','müzekkere','noter','onay','örnek','özet','resmi','savunma','senet',
  'sicil','sistem','sözleşme','sonuç','suç','süre','şart','şikayet','talep','tazminat','tedbir','temyiz','tensip','tutanak',
  'uyap','uzlaşma','ücret','ünvan','vade','vekil','vergi','yargı','yasal','yazı','yönetim','zaman','zorunlu'
];

const ALINTILAR = [
  {kaynak:'T.C. Anayasası m. 2',metin:'Türkiye Cumhuriyeti toplumun huzuru millî dayanışma ve adalet anlayışı içinde insan haklarına saygılı Atatürk milliyetçiliğine bağlı başlangıçta belirtilen temel ilkelere dayanan demokratik lâik ve sosyal bir hukuk Devletidir.'},
  {kaynak:'657 sayılı DMK m. 6',metin:'Devlet memurları Türkiye Cumhuriyeti Anayasasına ve kanunlarına sadakatla bağlı kalmak ve milletin hizmetinde Türkiye Cumhuriyeti kanunlarını sadakatla uygulamak zorundadırlar.'},
  {kaynak:'5271 sayılı CMK m. 160',metin:'Cumhuriyet savcısı ihbar veya başka bir suretle bir suçun işlendiği izlenimini veren bir hâli öğrenir öğrenmez kamu davasını açmaya yer olup olmadığına karar vermek üzere hemen işin gerçeğini araştırmaya başlar.'}
];

const LESSON_TIERS = [
  {tier:'Başlangıç',cls:'f',items:[
    ['Klavye ve oturuş düzeni','Temel sıra parmak yerleşimi ve bilek açısı',['ak ka at ta il li el le','u i e a ü t k m l y ş','temel sıra duruşu el ele']],
    ['Temel sıra','Ana sıra harfleriyle kas hafızası',['ak ka at ta aka kata taka','em me ek ke il li el le','ul lu uy yu uş şu kalem']],
    ['Sol el çalışmaları','Sol el parmak bağımsızlığı',['elma emek ilke alem ütü','af ef if of üf av ev öv','ceza cevap vade vakıf']],
    ['Sağ el çalışmaları','Sağ el uzanım ve ritim',['karar kanun katip noter','delil duruşma rapor resmi','sözleşme sicil senet zabıt']],
    ['İki el birlikte','El değişimi ve akıcı heceler',['adalet kalem memur makam','tutanak karar tanık kanun','sistem düzen bilgi belge']],
    ['Üst sıra','Üst sıra harflerine uzanıp dönüş',['foya gala odak okul ortak','hakim harç hukuk hüküm','duruşma dilekçe parlamento']],
    ['Alt sıra','Alt sıra tuşlarında doğruluk',['cevap ceza çaba çözüm ödev','savcı senet sicil sözleşme','başvuru bilirkişi bordro']],
    ['Temel kelimeler','Kısa günlük ve adli kelimeler',['hakim savcı dosya dava karar','kanun belge imza mühür kalem','yetki görev atama onay']],
    ['Genel tekrar','Başlangıç aşaması karma metin',['mahkeme kaleminde görevli katip tutanakları düzenler','düzenli çalışma yazım hızını ve doğruluğu artırır','her gün on dakika temiz teknikle çalışmak gerekir']]
  ]},
  {tier:'Orta seviye',cls:'exm',items:[
    ['Türkçe karakterler','ğ, ü, ş, ı, İ, ö, ç odak çalışması',['ağaç çağdaş şeffaf özgürlük','öğle örnek özür ücret ünvan','şık şikâyet şüpheli ığdır']],
    ['Sık kullanılan heceler','İkili ve üçlü Türkçe hece kalıpları',['kar kan kat hak hük dav','ma me mi mu na ne ni nu','tra sta pre bil ver sor']],
    ['Kelime çalışmaları','Adalet ve idari mevzuat sözlüğü',['soruşturma kovuşturma tebligat tensip','yetkisizlik görevsizlik birleştirme','bilirkişi incelemesi ve keşif tutanağı']],
    ['Büyük harfler','Karşı el Shift koordinasyonu',['Ankara İstanbul İzmir Bursa','TBMM PGM CTE HSK UYAP SGK','Adalet Bakanlığı Personel Genel Müdürlüğü']],
    ['Noktalama işaretleri','Nokta, virgül, iki nokta, soru işareti',['Dava açıldı, tensip düzenlendi.','Gerekçe: Deliller toplandı; hüküm kuruldu.','Süre ne zaman başlar? Kontrol ediniz!']],
    ['Sayılar','Sayı sırası ve tarih/madde yazımı',['2026 yılı 657 sayılı Kanun 86. madde','180 saniyede en az 90 net kelime','14.04.2020 tarihli 7242 sayılı düzenleme']],
    ['Cümle çalışmaları','Tam cümlelerde nefes ve tempo',['Türkiye Cumhuriyeti mahkemeleri bağımsızdır.','Taraflara çıkarılan tebligat parçası dosyaya konuldu.','Duruşma zaptı okunarak imzaya açıldı.']]
  ]},
  {tier:'İleri seviye',cls:'q',items:[
    ['Zor kelimeler','Uzun ekli ve nadir harfli terimler',['değerlendirme kesinleştirme yetkilendirme','sürdürülebilirlik münhasıran muvazaalı','şeffaflık yükümlülük jüri jandarma']],
    ['Zor tuş kombinasyonları','Aynı el ve aynı parmak geçişleri',['olgu oyuk üzgün öngörü fidan','müteakip müvekkil mükerrer','teşekkül teessüs istikrar']],
    ['Uzun metinler','Kesintisiz paragraf dayanıklılığı',['suç toplumda oluşan düzenin devamını sağlamak ve temel haklar ile özgürlüklerin korunabilmesi için gereken hukuki değerlerin ihlalidir','fail cezai nitelikteki hukuka aykırı fiili işleyen kişidir ve suçların çoğunluğu herkes tarafından işlenebilir','hakim kararını yalnızca duruşmaya getirilmiş ve huzurda tartışılmış hukuka uygun delillere dayandırabilir']],
    ['Ritim çalışmaları','Eşit aralıklı vuruş disiplini',['her vuruş eşit aralıkta akıcı ve sakin olmalı','hız acele ederek değil ritim kurarak kazanılır','doğruluk yerleşmeden zorlanan hız hata üretir']],
    ['Hız geliştirme','Kısa kelime patlamaları',['bir iki üç karar kanun dava dosya taraf belge','hemen hızlı temiz net akıcı doğru ritim','adalet hukuk düzen sistem kayıt işlem']],
    ['Doğruluk geliştirme','Sıfır geri silme hedefi',['yanlışsız yazım geri silme kaybını ortadan kaldırır','göz metni önceden okur parmaklar sakinçe izler','temiz doksan beş net yüz yirmi hatalıdan değerlidir']],
    ['Kâtiplik metni çalışmaları','Resmî sınav temposu provası',['duruşmaya usulüne uygun olarak davet edilmiş olan taraflar belirlenen gün ve saatte hazır bulunurlar','kovuşturma evresinin başlamasından hükmün kesinleşmesine kadar geçen süreçte savunma hakkı esastır','takip talebiyle birlikte icra dairesi borçluya ödeme emri gönderir ve itiraz süresini izler']]
  ]}
];

const GUIDE_SCREENS = [
  [1,'Ana Sayfa','2 sütunlu sade giriş, kişisel çalışma ve öğrenme kartları',{go:'home'}],
  [2,'Klavye Sınavı Ayar Ekranı','Sade sınav formu, kurum, metin, süre, imla ve simülasyon',{go:'exam'}],
  [3,'Mevcut 657 Klasik Yazma','Varsayılan 657 yazma alanı ve üst kaynak metin',{go:'work',style:'classic',kind:'exam'}],
  [4,'Alternatif Yazma Stili Seçimi','8 yazma stili kartı ve tek tıkla başlatma',{go:'styles'}],
  [5,'Satır Üzerinde Yazma','Monkeytype tarzı gerçek satır içi imleç ve taşma',{go:'work',style:'inline',kind:'speed'}],
  [6,'Kelime Akışı','10FastFingers tarzı boşluk geçişli kelime havuzu',{go:'work',style:'words',kind:'speed'}],
  [7,'F Klavye Dersleri','TS 2117 sanal klavye ve 3 kademeli F dersleri',{go:'lessons-f'}],
  [8,'Q Klavye Dersleri','Türkçe Q sanal klavye ve bağımsız Q ilerlemesi',{go:'lessons-q'}],
  [9,'E Klavye Dersleri','TS 13771 doğrulama notu ve bağımsız E dersleri',{go:'lessons-e'}],
  [10,'Aktif Ders Çalışma Ekranı','3 seviye, sanal klavye parmak rehberi ve ilerleme',{go:'lesson-work',kb:'f',lessonIdx:0}],
  [11,'Egzersiz Seçim Ekranı','Keybr tarzı zayıf tuş analizi ve 8 egzersiz',{go:'exercise'}],
  [12,'Hız Testi','Sadeleştirilmiş tür, süre/kelime, alıntı ve özel metin',{go:'speed'}],
  [13,'Sonuç Ekranı','Resmî 90 net vs WPM/Raw/CPM + saniye SVG grafiği',{go:'result'}],
  [14,'Metin Arşivi','20 gerçek grup, kurum/arama filtresi ve önizleme',{go:'archive'}],
  [15,'Çalışma Geçmişi','F/Q/E ayrı geçmiş, rekorlar, grafik ve CSV',{go:'history'}],
  [16,'Tema ve Gelişmiş Ayarlar','657 Açık/Koyu/Nord + yazı tipi, imleç ve hata biçimi',{go:'settings'}]
];

const STORAGE_KEY = '657:proto:v1:state';
const THEME_KEY = '657:proto:v1:theme';

const SAMPLE_RECORDS = [
  {id:'s1',kb:'f',kind:'exam',style:'classic',date:'01.12.2026 14:20',wpm:62,rawWpm:65,cpm:310,acc:96.4,netKelime:112,dogruKelime:114,hataliKelime:4,basarili:true,sec:180,backspaces:5,consistency:88,errors:['ğ','ş'],series:[54,59,61,63,62]},
  {id:'s2',kb:'f',kind:'speed',style:'inline',date:'01.12.2026 10:05',wpm:74,rawWpm:77,cpm:370,acc:97.1,netKelime:74,dogruKelime:72,hataliKelime:2,basarili:true,sec:60,backspaces:2,consistency:91,errors:['ç'],series:[68,72,75,74]},
  {id:'s3',kb:'q',kind:'exam',style:'classic',date:'30.11.2026 19:40',wpm:51,rawWpm:56,cpm:255,acc:91.8,netKelime:86,dogruKelime:89,hataliKelime:8,basarili:false,sec:180,backspaces:11,consistency:82,errors:['ü','ö','ğ'],series:[48,50,52,51]},
  {id:'s4',kb:'e',kind:'speed',style:'words',date:'29.11.2026 16:15',wpm:44,rawWpm:47,cpm:220,acc:94.0,netKelime:44,dogruKelime:43,hataliKelime:3,basarili:true,sec:60,backspaces:3,consistency:85,errors:['ı','ş'],series:[40,43,45,44]}
];

const SAMPLE_KEY_STATS = {
  f: {ğ:{err:7,ms:295},ş:{err:5,ms:265},ü:{err:4,ms:230},j:{err:3,ms:340},ç:{err:2,ms:210}},
  q: {ğ:{err:9,ms:320},ü:{err:6,ms:290},ö:{err:5,ms:275},ş:{err:4,ms:255},ı:{err:3,ms:240}},
  e: {ş:{err:4,ms:280},ı:{err:3,ms:260},ğ:{err:2,ms:305}}
};

function loadState() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch {}
  let theme = 'light';
  try { theme = localStorage.getItem(THEME_KEY) || 'light'; } catch {}
  return {
    page: 'home',
    kb: 'f',
    style: 'classic',
    theme: theme,
    kurumFilter: 'Tümü',
    groupId: ARCHIVE_DATA.gruplar[0]?.id || 'pgm-2026',
    textIdx: 0,
    duration: 180,
    imla: 'imlasiz',
    method: 'standart',
    officialSim: false,
    countdownOn: true,
    speedMode: 'time',
    speedDurSelect: '60',
    customDuration: 90,
    wordCountSelect: '25',
    customWordCount: 40,
    quoteIdx: 0,
    customText: '',
    optNumbers: false,
    optPunct: false,
    optTurkish: true,
    optDifficulty: 'karma',
    optSound: false,
    optVKeyboard: 'auto',
    optFocusMode: false,
    fontFamily: 'sans',
    fontSize: 21,
    lineHeight: 1.85,
    cursorStyle: 'line',
    cursorAnim: 'smooth',
    errStyle: 'bg',
    stageWidth: 820,
    showLiveStats: true,
    lessonKb: 'f',
    lessonIdx: 0,
    lessonLevel: 0,
    exerciseIdx: 0,
    archiveSearch: '',
    archiveKurum: 'Tümü',
    historyKb: 'f',
    done: { f:[0,1,2], q:[0], e:[] },
    records: SAMPLE_RECORDS,
    keyStats: SAMPLE_KEY_STATS,
    lastActivity: { kb:'f', lessonIdx:3, label:'Sağ el çalışmaları (Ders 4)' },
    ...saved,
    theme: theme
  };
}

let S = loadState();
let W = {
  back: 'home',
  title: 'Klavye Çalışması',
  kind: 'exam',
  style: 'classic',
  target: '',
  rawSource: '',
  typed: '',
  started: 0,
  timer: null,
  cdTimer: null,
  cdLeft: 0,
  backspaces: 0,
  secBuckets: {},
  composing: false,
  lessonIdx: -1,
  result: null,
  wordsState: null,
  beepCtx: null
};

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const flatLessons = () => LESSON_TIERS.flatMap((t) => t.items.map((it) => ({tier:t.tier,cls:t.cls,title:it[0],desc:it[1],levels:it[2]})));
const speedDurationSec = () => S.speedDurSelect === 'custom' ? Math.max(10, Number(S.customDuration || 60)) : Number(S.speedDurSelect || 60);
const speedWordCount = () => S.wordCountSelect === 'custom' ? Math.max(5, Number(S.customWordCount || 25)) : Number(S.wordCountSelect || 25);

function persist() {
  try {
    const {
      kb,style,kurumFilter,groupId,textIdx,duration,imla,method,officialSim,countdownOn,
      speedMode,speedDurSelect,customDuration,wordCountSelect,customWordCount,optNumbers,optPunct,
      optTurkish,optDifficulty,optSound,optVKeyboard,optFocusMode,fontFamily,fontSize,lineHeight,
      cursorStyle,cursorAnim,errStyle,stageWidth,showLiveStats,done,records,keyStats,lastActivity,historyKb
    } = S;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      kb,style,kurumFilter,groupId,textIdx,duration,imla,method,officialSim,countdownOn,
      speedMode,speedDurSelect,customDuration,wordCountSelect,customWordCount,optNumbers,optPunct,
      optTurkish,optDifficulty,optSound,optVKeyboard,optFocusMode,fontFamily,fontSize,lineHeight,
      cursorStyle,cursorAnim,errStyle,stageWidth,showLiveStats,done,records:records.slice(0,40),keyStats,lastActivity,historyKb
    }));
    localStorage.setItem(THEME_KEY, S.theme);
  } catch {}
}

function applyThemeAndVisuals() {
  let resolved = S.theme;
  if (S.theme === 'system') {
    resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.body.dataset.theme = resolved;
  document.body.dataset.resolvedTheme = resolved;
  const mc = document.querySelector('meta[name="color-scheme"]');
  if (mc) {
    mc.content = S.theme === 'system' ? 'light dark' : (resolved === 'light' ? 'light' : 'dark');
  }
  document.body.dataset.cursor = S.cursorStyle;
  document.body.dataset.cursorAnim = S.cursorAnim;
  document.body.dataset.err = S.errStyle;
  const r = document.documentElement.style;
  const fonts = {
    sans: 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif',
    inter: '"Inter",system-ui,-apple-system,sans-serif',
    mono: 'ui-monospace,"Cascadia Mono","Consolas",monospace'
  };
  r.setProperty('--type-font', fonts[S.fontFamily] || fonts.sans);
  r.setProperty('--type-size', `${S.fontSize}px`);
  r.setProperty('--type-leading', String(S.lineHeight));
  r.setProperty('--stage-max', `${S.stageWidth}px`);
}

window.addEventListener('storage', (e) => {
  if (e.key === THEME_KEY) {
    S.theme = e.newValue || 'light';
    applyThemeAndVisuals();
    if (S.page === 'settings') render();
  }
});

// Exact text prep & evaluation logic from src/lib/klavye-degerlendirme.ts
function metinHazirla(ham, mod) {
  const duz = String(ham || '').replace(/\s+/g, ' ').trim();
  if (mod === 'imlali') return duz;
  if (mod === 'imlasiz-ozel') {
    return duz.toLocaleLowerCase('tr-TR').replace(/[.,;:!?"\u201c\u201d()[\]{}–—…]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return duz.toLocaleLowerCase('tr-TR').replace(/['’‘"“”.,;:!?()[\]{}\-–—/\\…*+]/g, ' ').replace(/\s+/g, ' ').trim();
}
function isFazlaVurus(hedef, yazilan) {
  if (yazilan.length <= hedef.length) return false;
  let i=0, j=0;
  while (i < hedef.length && j < yazilan.length) {
    if (hedef[i] === yazilan[j]) { i++; j++; }
    else if (j > 0 && yazilan[j] === yazilan[j-1]) { j++; }
    else if (j + 1 < yazilan.length && yazilan[j] === hedef[i]) { j++; }
    else return false;
  }
  while (j < yazilan.length && j > 0 && yazilan[j] === yazilan[j-1]) j++;
  return i === hedef.length && j === yazilan.length;
}
function isEksikVurus(hedef, yazilan) {
  if (yazilan.length >= hedef.length || !yazilan.length) return false;
  let i=0, j=0;
  while (i < hedef.length && j < yazilan.length) { if (hedef[i] === yazilan[j]) { i++; j++; } else { i++; } }
  return j === yazilan.length;
}
function isHarfYerDegistirme(hedef, yazilan) {
  if (hedef.length !== yazilan.length || hedef.length < 2) return false;
  const diffs = [];
  for (let i=0;i<hedef.length;i++) if (hedef[i] !== yazilan[i]) diffs.push(i);
  return diffs.length === 2 && hedef[diffs[0]] === yazilan[diffs[1]] && hedef[diffs[1]] === yazilan[diffs[0]];
}
function hataTuruBelirle(hedef, yazilan) {
  if (hedef === yazilan) return 'dogru';
  if (!/[.,;:!?0-9]/.test(hedef) && /[.,;:!?0-9]/.test(yazilan)) return 'karakter';
  if (isHarfYerDegistirme(hedef, yazilan)) return 'harf-yer-degistirme';
  if (isFazlaVurus(hedef, yazilan)) return 'fazla-vurus';
  if (isEksikVurus(hedef, yazilan)) return 'eksik-vurus';
  return 'karisik';
}
function sinavDegerlendir(hedefMetin, yazilanHam, gecenSaniye, sinavSuresi = 180) {
  const kirpilmis = yazilanHam.trim();
  const fazlaBoslukHatasi = (kirpilmis.match(/ {2,}|\n+/g) || []).length;
  const hedefKelimeler = hedefMetin.trim() ? hedefMetin.trim().split(/\s+/) : [];
  const yazilanKelimeler = kirpilmis ? kirpilmis.split(/\s+/) : [];
  const hataDagilimi = { fazlaVurus:0, eksikVurus:0, harfYerDegistirme:0, karakter:0, kelimeBolme:0, kelimeBirlestirme:0, fazlaBosluk:fazlaBoslukHatasi, karisik:0 };
  const detay = [];
  const zayif = new Map();
  let ti=0, ui=0, dogruKelime=0, hataliKelime=fazlaBoslukHatasi, atlananKelime=0;

  while (ui < yazilanKelimeler.length && ti < hedefKelimeler.length) {
    const tWord = hedefKelimeler[ti], uWord = yazilanKelimeler[ui];
    if (tWord === uWord) { detay.push({hedef:tWord,yazilan:uWord,durum:'dogru'}); dogruKelime++; ti++; ui++; continue; }
    if (ti + 1 < hedefKelimeler.length && uWord === tWord + hedefKelimeler[ti+1]) {
      detay.push({hedef:`${tWord} ${hedefKelimeler[ti+1]}`,yazilan:uWord,durum:'kelime-birlestirme'});
      hataDagilimi.kelimeBirlestirme++; hataliKelime++; ti += 2; ui += 1; continue;
    }
    let bolme = false;
    for (let span=2; span<=4 && ui+span<=yazilanKelimeler.length; span++) {
      const p = yazilanKelimeler.slice(ui, ui+span);
      if (p.join('') === tWord) {
        detay.push({hedef:tWord,yazilan:p.join(' '),durum:'kelime-bolme'});
        hataDagilimi.kelimeBolme++; hataliKelime++; ti++; ui+=span; bolme=true; break;
      }
    }
    if (bolme) continue;

    let skip = -1;
    for (let look=1; look<=10 && ti+look<hedefKelimeler.length; look++) {
      if (hedefKelimeler[ti+look] === uWord) {
        const nextOk = ui+1<yazilanKelimeler.length && ti+look+1<hedefKelimeler.length && hedefKelimeler[ti+look+1]===yazilanKelimeler[ui+1];
        if (nextOk || look <= 2) { skip = look; break; }
      }
    }
    if (skip > 0) {
      for (let k=0; k<skip; k++) { detay.push({hedef:hedefKelimeler[ti+k],yazilan:'',durum:'atlanan'}); atlananKelime++; }
      ti += skip; continue;
    }
    const tur = hataTuruBelirle(tWord, uWord);
    detay.push({hedef:tWord,yazilan:uWord,durum:tur});
    hataliKelime++;
    for (let k=0;k<Math.max(tWord.length,uWord.length);k++) {
      if (tWord[k] && tWord[k] !== uWord[k]) {
        const ch = tWord[k].toLocaleLowerCase('tr-TR');
        if (/[a-zçğıöşü]/.test(ch)) zayif.set(ch, (zayif.get(ch)||0)+1);
      }
    }
    if (tur==='fazla-vurus') hataDagilimi.fazlaVurus++;
    else if (tur==='eksik-vurus') hataDagilimi.eksikVurus++;
    else if (tur==='harf-yer-degistirme') hataDagilimi.harfYerDegistirme++;
    else if (tur==='karakter') hataDagilimi.karakter++;
    else hataDagilimi.karisik++;
    ti++; ui++;
  }
  while (ui < yazilanKelimeler.length) {
    detay.push({hedef:'',yazilan:yazilanKelimeler[ui],durum:'karisik'});
    hataDagilimi.karisik++; hataliKelime++; ui++;
  }
  const toplamYazilan = yazilanKelimeler.length;
  const netKelime = Math.max(0, dogruKelime - fazlaBoslukHatasi);
  const hataOrani = toplamYazilan > 0 ? Number(((hataliKelime / toplamYazilan) * 100).toFixed(2)) : 0;
  const anlamButunlugu = toplamYazilan > 0 ? hataOrani <= 25 : true;
  const atlamaSiniriAsildi = atlananKelime >= 22;
  const hedefBaraj = Math.round((sinavSuresi / 180) * 90);
  const nedenler = [];
  if (netKelime < hedefBaraj) nedenler.push(`Net kelime sayısı (${netKelime}) barajın (${hedefBaraj}) altında kaldı.`);
  if (!anlamButunlugu) nedenler.push(`Hata oranı (%${hataOrani}) resmî %25 anlam bütünlüğü sınırını aştı.`);
  if (atlamaSiniriAsildi) nedenler.push(`Atlanan kelime sayısı (${atlananKelime}) resmî 22 sınırına ulaştı.`);
  const basarili = toplamYazilan > 0 && nedenler.length === 0;
  return {
    toplamYazilan, dogruKelime, hataliKelime, netKelime, atlananKelime, fazlaBoslukHatasi,
    hataOrani, anlamButunlugu, atlamaSiniriAsildi, hedefBaraj, basarili, nedenler,
    dks: Math.round(netKelime / (Math.max(gecenSaniye,1)/60)),
    ucDakikaEsdegeri: Math.round((netKelime / Math.max(gecenSaniye,1)) * 180),
    hataDagilimi,
    zayifTuslar: [...zayif.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([tus,hata])=>({tus,hata})),
    hataliListe: detay.filter((x)=>x.durum!=='dogru' && x.durum!=='atlanan').slice(0,12)
  };
}

function getGroup(id) {
  return ARCHIVE_DATA.gruplar.find((g) => g.id === id) || ARCHIVE_DATA.gruplar[0];
}
function filteredGroups(kurum) {
  if (!kurum || kurum === 'Tümü') return ARCHIVE_DATA.gruplar;
  if (kurum === 'Diğer') return ARCHIVE_DATA.gruplar.filter((g) => !['PGM','CTE','HSK'].includes(g.kurum));
  return ARCHIVE_DATA.gruplar.filter((g) => g.kurum === kurum);
}
function kbName(kb) { return `${kb.toUpperCase()} Klavye`; }
function kbButtonsHTML(active = S.kb) {
  return `<div class="row">${['f','q','e'].map((k)=>`<button type="button" data-set-kb="${k}" class="${active===k?'active':''}">${k.toUpperCase()} Klavye</button>`).join('')}</div>`;
}
function fmtClock(sec) {
  const n = Math.max(0, Math.ceil(sec));
  return String(Math.floor(n / 60)).padStart(2,'0') + ':' + String(n % 60).padStart(2,'0');
}

function virtualKeyboardHTML(kb, highlightChar = '') {
  if (kb === 'e') {
    return `
      <div class="notice-box e-box" style="margin-top:14px">
        <div class="row spread" style="margin-bottom:6px">
          <strong>E Klavye (TSE TS 13771) — Sanal Klavye</strong>
          <small>Doğrulama Notu</small>
        </div>
        <p style="margin:0 0 6px">Doğrulanmış yerleşim ilkesi: Tüm sesli harfler sol elde, temel sıra sol başı <strong>E, A, İ, I</strong> eksenindedir (sol el 15, sağ el 17 harf).</p>
        <p style="margin:0">Resmî TSE TS 13771 sağ el tüm satır tuş tablosu doğrulaması bekleniyor — tahminî dizilim üretilmemiştir.</p>
      </div>`;
  }
  const rows = kb === 'q' ? KLAVYE_Q : KLAVYE_F;
  const target = (highlightChar || '').toLocaleLowerCase('tr-TR');
  let fingerLabel = '';
  for (const r of rows) for (const k of r) if (k.ch === target) fingerLabel = PARMAK_ADLARI[k.p] || '';
  return `
    <div class="vk-wrap" aria-label="${kbName(kb)} sanal klavye">
      <div class="row spread" style="margin-bottom:8px;font-size:12px">
        <span class="muted"><strong>${kbName(kb)}</strong> parmak rehberi</span>
        <span class="muted">${fingerLabel ? `Sıradaki parmak: <strong>${esc(fingerLabel)}</strong>` : 'Renkler parmak bölgelerini gösterir'}</span>
      </div>
      ${rows.map((row) => `<div class="vk-row">${row.map((k) => {
        const isHit = target && k.ch === target;
        const cls = ['vk-key', `f${k.p}`, k.wide ? 'wide' : '', k.bs ? 'wide-bs' : '', isHit ? 'target-key' : ''].filter(Boolean).join(' ');
        return `<span class="${cls}" title="${esc(PARMAK_ADLARI[k.p])}">${esc(k.lbl || k.ch)}</span>`;
      }).join('')}</div>`).join('')}
    </div>`;
}

function playTickBeep(ok = true) {
  if (!S.optSound && W.style !== 'guide') return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!W.beepCtx) W.beepCtx = new AC();
    const osc = W.beepCtx.createOscillator();
    const gain = W.beepCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = ok ? 560 : 210;
    gain.gain.value = 0.025;
    osc.connect(gain); gain.connect(W.beepCtx.destination);
    osc.start(); osc.stop(W.beepCtx.currentTime + 0.045);
  } catch {}
}

function buildSmartExerciseText(kb, exIdx) {
  const stats = S.keyStats[kb] || {};
  const weakKeys = Object.entries(stats).sort((a,b) => (b[1].err*100 + b[1].ms) - (a[1].err*100 + a[1].ms)).map((x)=>x[0]);
  if (exIdx === 0) {
    const keys = weakKeys.length ? weakKeys.slice(0,4) : ['ğ','ş','ü','ç'];
    const matching = SIK_KELIMELER.filter((w) => keys.some((k) => w.includes(k)));
    const pool = matching.length ? matching : ['ağaç','şeffaf','özgürlük','çalışma','şüpheli','öğle','üzere'];
    return Array.from({length:28}, (_,i) => pool[i % pool.length]).join(' ');
  }
  if (exIdx === 1) {
    const recs = S.records.filter((r)=>r.kb===kb).flatMap((r)=>r.errors||[]);
    const focus = recs.length ? recs : ['karar','tebligat','müzekkere','bilirkişi','uzlaştırma','değerlendirme'];
    const pool = SIK_KELIMELER.filter((w) => focus.some((k) => w.includes(k))).slice(0,16);
    const arr = pool.length ? pool : focus;
    return Array.from({length:26}, (_,i) => arr[i % arr.length]).join(' ');
  }
  if (exIdx === 2) return SIK_KELIMELER.slice(0,45).join(' ');
  if (exIdx === 3) return 'değerlendirme görevlendirme kesinleştirme sınıflandırma sorumluluk sürdürülebilirlik yetkilendirme yükümlülük jandarma şeffaflık ağaçlandırma';
  if (exIdx === 4) return '2026 yılı 657 sayılı Kanun m. 86; 14.04.2020 tarih ve 7242/11 sk. %25 sınır, 90 net! Süre: 3:00.';
  if (exIdx === 5) return 'ak ka at ta el le em me kar kan kat hak hük dav del dur tes tut rap sor ma me mi mu ra re ri ru';
  if (exIdx === 6) return 'Ankara İstanbul İzmir Bursa Adana Antalya TBMM PGM CTE HSK UYAP SGK Adalet Bakanlığı Yargıtay Danıştay';
  return 'Sesli Dikte Önizlemesi: Zabıt katibi duruşma tutanaklarını eksiksiz ve zamanında UYAP sistemine kaydeder.';
}

function buildConfigPanel(isSpeed = false) {
  const groups = filteredGroups(S.kurumFilter);
  const activeGroup = groups.find((g) => g.id === S.groupId) || groups[0];
  if (activeGroup && activeGroup.id !== S.groupId) S.groupId = activeGroup.id;
  const items = activeGroup?.ornekler || [];
  const safeIdx = Math.min(S.textIdx, Math.max(0, items.length - 1));
  S.textIdx = safeIdx;

  if (!isSpeed) {
    return `
      <section class="panel">
        <div class="ph exm"><span>⌨ Kişisel çalışma</span></div>
        <div class="pb">
          <div class="field">
            <label for="cfgGrup">Metin grubu</label>
            <select id="cfgGrup" data-setting="groupId">
              ${groups.map((g)=>`<option value="${esc(g.id)}" ${g.id===S.groupId?'selected':''}>${esc(g.baslik)} (${g.toplamMetin})</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="cfgMetin">Çalışma metni</label>
            <div class="row">
              <div class="grow">
                <select id="cfgMetin" data-setting="textIdx">
                  ${items.map((m,i)=>`<option value="${i}" ${i===safeIdx?'selected':''}>${esc(m.ad)} — ${esc(m.metin.slice(0,46))}…</option>`).join('')}
                </select>
              </div>
              <button type="button" data-action="random-text" title="Rastgele metin">↻</button>
            </div>
          </div>
          <div class="two">
            <div class="field">
              <label for="cfgSure">Süre</label>
              <select id="cfgSure" data-setting="duration">
                ${[[30,'30 saniye'],[60,'1 dakika'],[120,'2 dakika'],[180,'3 dakika'],[240,'4 dakika'],[300,'5 dakika'],[600,'10 dakika']].map(([v,l])=>`<option value="${v}" ${Number(S.duration)===v?'selected':''}>${l}</option>`).join('')}
              </select>
            </div>
            <div class="field">
              <label for="cfgImla">Yazım biçimi</label>
              <select id="cfgImla" data-setting="imla">
                <option value="imlasiz" ${S.imla==='imlasiz'?'selected':''}>İmlasız</option>
                <option value="imlasiz-ozel" ${S.imla==='imlasiz-ozel'?'selected':''}>İmlasız (Özel)</option>
                <option value="imlali" ${S.imla==='imlali'?'selected':''}>İmlalı</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label>Klavye düzeni</label>
            ${kbButtonsHTML()}
          </div>
          <details>
            <summary>Gelişmiş seçenekler · ${esc(STYLES.find((x)=>x.id===S.style)?.name)}</summary>
            <div class="adv-body">
              <div class="two">
                <div class="field">
                  <label for="cfgKurum">Kurum filtresi</label>
                  <select id="cfgKurum" data-setting="kurumFilter">
                    ${['Tümü','PGM','CTE','HSK','Diğer'].map((k)=>`<option value="${k}" ${S.kurumFilter===k?'selected':''}>${k}</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="cfgMethod">Çalışma yöntemi</label>
                  <select id="cfgMethod" data-setting="method">
                    ${STUDY_METHODS.map(([id,lbl])=>`<option value="${id}" ${S.method===id?'selected':''}>${esc(lbl)}</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="cfgStyle">Yazma stili</label>
                  <select id="cfgStyle" data-setting="style">
                    ${STYLES.map((st)=>`<option value="${st.id}" ${S.style===st.id?'selected':''}>${esc(st.name)} (${esc(st.badge)})</option>`).join('')}
                  </select>
                </div>
                <div class="field">
                  <label for="cfgTheme">Tema</label>
                  <select id="cfgTheme" data-setting="theme">
                    ${[['light','657 Açık'],['dark','Koyu'],['nord','Nord'],['system','Sistem']].map(([v,l])=>`<option value="${v}" ${S.theme===v?'selected':''}>${l}</option>`).join('')}
                  </select>
                </div>
              </div>
              <label class="row" style="font-size:13px;margin-bottom:6px"><input type="checkbox" data-setting="officialSim" ${S.officialSim?'checked':''}> Sınav simülasyonu (657 Klasik kilidi)</label>
              <label class="row" style="font-size:13px"><input type="checkbox" data-setting="countdownOn" ${S.countdownOn?'checked':''}> 5 sn sınav geri sayımı</label>
            </div>
          </details>
          <div class="sep"></div>
          <div class="row spread">
            <small>Örnek veriler · Varsayılan: 657 Klasik</small>
            <button type="button" class="primary" data-action="start-exam">Çalışmayı başlat →</button>
          </div>
        </div>
      </section>`;
  }

  // Clean unified Speed Test form matching attached prototype
  const m = S.speedMode;
  const showWordOpts = ['time','count'].includes(m);
  return `
    <section class="panel">
      <div class="ph exm"><span>◷ Hız testi ayarları</span></div>
      <div class="pb">
        <div class="field">
          <label for="spMode">Çalışma türü</label>
          <select id="spMode" data-setting="speedMode">
            <option value="time" ${m==='time'?'selected':''}>Süreli</option>
            <option value="count" ${m==='count'?'selected':''}>Kelime sayısı</option>
            <option value="quotes" ${m==='quotes'?'selected':''}>Alıntılar</option>
            <option value="text" ${m==='text'?'selected':''}>Metin tamamlama</option>
            <option value="custom" ${m==='custom'?'selected':''}>Özel metin</option>
            <option value="free" ${m==='free'?'selected':''}>Serbest yazma (Zen)</option>
          </select>
        </div>

        ${m==='quotes' ? `
          <div class="field">
            <label for="spQuote">Alıntı metni</label>
            <select id="spQuote" data-setting="quoteIdx">
              ${ALINTILAR.map((q,i)=>`<option value="${i}" ${Number(S.quoteIdx)===i?'selected':''}>${esc(q.kaynak)} — ${esc(q.metin.slice(0,44))}…</option>`).join('')}
            </select>
          </div>` : ''}

        ${m==='text' ? `
          <div class="field">
            <label for="spGrup">Metin grubu</label>
            <select id="spGrup" data-setting="groupId">
              ${ARCHIVE_DATA.gruplar.map((g)=>`<option value="${esc(g.id)}" ${g.id===S.groupId?'selected':''}>${esc(g.baslik)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="spMetin">Çalışma metni</label>
            <div class="row">
              <div class="grow">
                <select id="spMetin" data-setting="textIdx">
                  ${(getGroup(S.groupId).ornekler||[]).map((o,i)=>`<option value="${i}" ${i===safeIdx?'selected':''}>${esc(o.ad)} — ${esc(o.metin.slice(0,42))}…</option>`).join('')}
                </select>
              </div>
              <button type="button" data-action="random-text" title="Rastgele metin">↻</button>
            </div>
          </div>` : ''}

        ${m==='custom' ? `
          <div class="field">
            <label for="spCustom">Kendi metnin</label>
            <textarea id="spCustom" data-setting="customText" rows="4" placeholder="Metninizi girin…">${esc(S.customText)}</textarea>
          </div>` : ''}

        ${m==='free' ? '' : `
          <div class="two">
            <div class="field">
              <label for="${m==='count'?'spCnt':'spDur'}">${m==='count'?'Kelime sayısı':(m==='time'?'Süre':'Yazım biçimi')}</label>
              ${m==='count' ? `
                <select id="spCnt" data-setting="wordCountSelect">
                  ${[['10','10 kelime'],['25','25 kelime'],['50','50 kelime'],['100','100 kelime'],['200','200 kelime'],['custom','Özel sayı…']].map(([v,l])=>`<option value="${v}" ${S.wordCountSelect===v?'selected':''}>${l}</option>`).join('')}
                </select>` : (m==='time' ? `
                <select id="spDur" data-setting="speedDurSelect">
                  ${[['15','15 saniye'],['30','30 saniye'],['60','1 dakika'],['120','2 dakika'],['180','3 dakika'],['300','5 dakika'],['custom','Özel süre…']].map(([v,l])=>`<option value="${v}" ${S.speedDurSelect===v?'selected':''}>${l}</option>`).join('')}
                </select>` : `
                <select id="spImla" data-setting="imla">
                  <option value="imlasiz" ${S.imla==='imlasiz'?'selected':''}>İmlasız</option>
                  <option value="imlali" ${S.imla==='imlali'?'selected':''}>İmlalı</option>
                </select>`)}
            </div>
            <div class="field">
              <label for="spDiff">${showWordOpts?'Kelime zorluğu':'Yazma stili'}</label>
              ${showWordOpts ? `
                <select id="spDiff" data-setting="optDifficulty">
                  <option value="temel" ${S.optDifficulty==='temel'?'selected':''}>Temel kelimeler</option>
                  <option value="karma" ${S.optDifficulty==='karma'?'selected':''}>Karma (Önerilen)</option>
                  <option value="zor" ${S.optDifficulty==='zor'?'selected':''}>Zor kelimeler</option>
                </select>` : `
                <select id="spDiff" data-setting="style">
                  ${STYLES.map((st)=>`<option value="${st.id}" ${S.style===st.id?'selected':''}>${esc(st.name)}</option>`).join('')}
                </select>`}
            </div>
          </div>`}

        ${m==='time' && S.speedDurSelect==='custom' ? `
          <div class="field"><label for="spCustomDur">Özel süre (saniye)</label><input id="spCustomDur" type="number" min="10" max="1800" value="${esc(S.customDuration)}" data-setting="customDuration"></div>` : ''}
        ${m==='count' && S.wordCountSelect==='custom' ? `
          <div class="field"><label for="spCustomCnt">Özel kelime sayısı</label><input id="spCustomCnt" type="number" min="5" max="500" value="${esc(S.customWordCount)}" data-setting="customWordCount"></div>` : ''}

        <div class="field">
          <label>Klavye düzeni</label>
          ${kbButtonsHTML()}
        </div>

        <details>
          <summary>Gelişmiş seçenekler · ${esc(STYLES.find((x)=>x.id===S.style)?.name)}</summary>
          <div class="adv-body">
            <div class="two">
              <div class="field">
                <label for="spStyleAdv">Yazma stili</label>
                <select id="spStyleAdv" data-setting="style" ${m==='free'?'disabled':''}>
                  ${STYLES.map((st)=>`<option value="${st.id}" ${S.style===st.id?'selected':''}>${esc(st.name)} (${esc(st.badge)})</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label for="spThemeAdv">Tema</label>
                <select id="spThemeAdv" data-setting="theme">
                  ${[['light','657 Açık'],['dark','Koyu'],['nord','Nord'],['system','Sistem']].map(([v,l])=>`<option value="${v}" ${S.theme===v?'selected':''}>${l}</option>`).join('')}
                </select>
              </div>
            </div>
            ${showWordOpts ? `
              <label class="row" style="font-size:13px;margin-bottom:6px"><input type="checkbox" data-setting="optNumbers" ${S.optNumbers?'checked':''}> Sayılar</label>
              <label class="row" style="font-size:13px;margin-bottom:6px"><input type="checkbox" data-setting="optPunct" ${S.optPunct?'checked':''}> Noktalama işaretleri</label>
              <label class="row" style="font-size:13px;margin-bottom:6px"><input type="checkbox" data-setting="optTurkish" ${S.optTurkish?'checked':''}> Türkçe karakter yoğunluğu</label>` : ''}
            <label class="row" style="font-size:13px;margin-bottom:6px"><input type="checkbox" data-setting="optSound" ${S.optSound?'checked':''}> Tuş sesi</label>
            <label class="row" style="font-size:13px"><input type="checkbox" data-setting="optFocusMode" ${S.optFocusMode?'checked':''}> Odak modu</label>
          </div>
        </details>
        <div class="sep"></div>
        <div class="row spread">
          <small>WPM hesabı kâtiplik resmî puanından ayrıdır</small>
          <button type="button" class="primary" data-action="start-speed">Çalışmayı başlat →</button>
        </div>
      </div>
    </section>`;
}

function renderHome() {
  const cont = S.lastActivity || { kb:'f', lessonIdx:0, label:'Klavye ve oturuş düzeni' };
  const fDone = (S.done.f || []).length, qDone = (S.done.q || []).length, eDone = (S.done.e || []).length;
  const totalL = flatLessons().length;
  return `
    <div class="hero">
      <div>
        <div class="eyebrow">ÜCRETSİZ KLAVYE EĞİTİMİ</div>
        <h1>On Parmak Klavye</h1>
        <div class="muted">Öğren. Çalış. Hızlan.</div>
      </div>
      <div class="row">
        <span class="ico f">F</span><span class="ico q">Q</span><span class="ico e">E</span>
      </div>
    </div>

    <div class="grid">
      <div>${buildConfigPanel(false)}</div>
      <div>
        <section class="panel">
          <div class="ph f"><span>Öğrenme ve gelişim</span></div>
          <button type="button" class="item" data-go="lessons-f">
            <span class="ico f">F</span>
            <span class="grow"><strong>F Klavye dersleri</strong><br><small>Başlangıçtan ileri seviyeye (${fDone}/${totalL})</small></span>
            <span class="muted">›</span>
          </button>
          <button type="button" class="item" data-go="lessons-q">
            <span class="ico q">Q</span>
            <span class="grow"><strong>Q Klavye dersleri</strong><br><small>Başlangıçtan ileri seviyeye (${qDone}/${totalL})</small></span>
            <span class="muted">›</span>
          </button>
          <button type="button" class="item" data-go="lessons-e">
            <span class="ico e">E</span>
            <span class="grow"><strong>E Klavye dersleri</strong><br><small>TS 13771 bilimsel düzen (${eDone}/${totalL})</small></span>
            <span class="muted">›</span>
          </button>
          <button type="button" class="item" data-go="speed">
            <span class="ico exm">◷</span>
            <span class="grow"><strong>Klavye hız testi</strong><br><small>Yazma hızını ve doğruluğunu ölç</small></span>
            <span class="muted">›</span>
          </button>
          <button type="button" class="item" data-go="exercise">
            <span class="ico ex">↗</span>
            <span class="grow"><strong>Egzersizler</strong><br><small>Zayıf tuşlar, hatalı kelimeler ve akıllı çalışmalar</small></span>
            <span class="muted">›</span>
          </button>
        </section>

        <section class="panel">
          <div class="ph"><span>Kaldığın yerden devam et &amp; Arşiv</span></div>
          <div class="pb">
            <div class="row spread" style="margin-bottom:10px">
              <div><strong>${esc(cont.label)}</strong><br><small>${kbName(cont.kb)}</small></div>
              <button type="button" class="sm primary" data-action="continue-last">Devam et →</button>
            </div>
            <div class="sep"></div>
            <div class="row spread">
              <div><strong>Resmî sınav metinleri</strong><br><small>${ARCHIVE_DATA.toplamGrup} grup · ${ARCHIVE_DATA.toplamBenzersizMetin} benzersiz metin</small></div>
              <button type="button" class="link" data-go="archive">Arşivi incele →</button>
            </div>
          </div>
        </section>
      </div>
    </div>`;
}

function renderExamSetup() {
  return `
    <div class="narrow">
      <div class="hero">
        <div>
          <h1>Klavye uygulama sınavı</h1>
          <div class="muted">Kâtiplik sınavlarına hazırlan.</div>
        </div>
      </div>
      ${buildConfigPanel(false)}
    </div>`;
}

function renderSpeedSetup() {
  return `
    <div class="narrow">
      <div class="hero">
        <div>
          <h1>Klavye hız testi</h1>
          <div class="muted">Kendi çalışma biçimini seç.</div>
        </div>
      </div>
      ${buildConfigPanel(true)}
    </div>`;
}

function renderStylesPage() {
  return `
    <div class="hero">
      <div>
        <h1>Alternatif yazma stilleri</h1>
        <div class="muted">657 Klasik varsayılandır; tüm stiller aynı yazma motorunu paylaşır.</div>
      </div>
    </div>
    <div class="two">
      ${STYLES.map((st) => `
        <section class="panel" style="margin-bottom:0;${S.style===st.id?'border-color:var(--accent)':''}">
          <div class="ph ${S.style===st.id?'exm':''}">
            <span>${esc(st.name)}</span>
            <small>${esc(st.badge)}</small>
          </div>
          <div class="pb">
            <p style="margin:0 0 14px;min-height:42px">${esc(st.desc)}</p>
            <div class="row spread">
              <button type="button" class="sm ${S.style===st.id?'active':''}" data-select-style="${st.id}">${S.style===st.id?'✓ Seçili':'Seç'}</button>
              <button type="button" class="sm primary" data-launch-style="${st.id}">Başlat →</button>
            </div>
          </div>
        </section>`).join('')}
    </div>`;
}

function renderLessonsPage(kb) {
  S.lessonKb = kb; S.kb = kb; persist();
  const list = flatLessons();
  const completed = S.done[kb] || [];
  const pct = Math.round((completed.length / list.length) * 100);
  const nextIdx = Math.max(0, list.findIndex((_,i) => !completed.includes(i)));
  const colorCls = kb === 'f' ? 'f' : (kb === 'q' ? 'q' : 'e');
  const subtitle = kb === 'f'
    ? 'Doğru teknikle, adım adım TS 2117 F klavye öğren.'
    : (kb === 'q' ? 'Doğru teknikle, adım adım Türkçe Q klavye öğren.' : 'TSE TS 13771 E klavye dersleri · Eşit ve bağımsız ilerleme.');

  return `
    <div class="hero">
      <div>
        <h1>${kbName(kb)} dersleri</h1>
        <div class="muted">${subtitle}</div>
      </div>
    </div>
    <div class="row" style="margin-bottom:20px">
      <button type="button" data-go="lessons-f" class="${kb==='f'?'active':''}">F Klavye</button>
      <button type="button" data-go="lessons-q" class="${kb==='q'?'active':''}">Q Klavye</button>
      <button type="button" data-go="lessons-e" class="${kb==='e'?'active':''}">E Klavye</button>
    </div>

    <div class="grid-lessons">
      <div>
        <section class="panel">
          <div class="ph ${colorCls}"><span>Eğitim ilerlemesi</span></div>
          <div class="pb">
            <div class="row spread"><b>${completed.length} / ${list.length} ders</b><b>%${pct}</b></div>
            <div class="bar" style="margin:12px 0"><i style="width:${pct}%"></i></div>
            <button type="button" class="primary" style="width:100%" data-start-lesson="${kb}:${nextIdx}">Kaldığın yerden devam et →</button>
          </div>
        </section>

        <section class="panel">
          <div class="ph"><span>Nasıl çalışmalıyım?</span></div>
          <div class="pb">
            Önce doğruluk, sonra ritim, en son hız. Klavyeye bakmadan ve sıraya bağlı kalmaksızın çalışabilirsiniz.
            ${virtualKeyboardHTML(kb, kb==='f'?'a':(kb==='q'?'f':'e'))}
          </div>
        </section>
      </div>

      <div>
        ${LESSON_TIERS.map((tier) => {
          const offset = list.findIndex((x) => x.tier === tier.tier);
          return `
            <section class="panel">
              <div class="ph ${tier.cls}"><span>${esc(tier.tier)}</span><small>${tier.items.length} ders</small></div>
              ${tier.items.map((it, j) => {
                const idx = offset + j;
                const isDone = completed.includes(idx);
                return `
                  <button type="button" class="item" data-start-lesson="${kb}:${idx}">
                    <small>${String(idx+1).padStart(2,'0')}</small>
                    <span class="grow"><strong>${esc(it[0])}</strong><br><small>${esc(it[1])}</small></span>
                    <span class="muted">${isDone ? '✓' : '›'}</span>
                  </button>`;
              }).join('')}
            </section>`;
        }).join('')}
      </div>
    </div>`;
}

function renderExercisePage() {
  const kb = S.kb;
  const stats = S.keyStats[kb] || {};
  const sortedWeak = Object.entries(stats).sort((a,b) => (b[1].err*100 + b[1].ms) - (a[1].err*100 + a[1].ms));
  const cards = [
    ['Zayıf Tuşlarım (Akıllı Üretici)','En çok hata yaptığınız ve en yavaş bastığınız harflerden özel çalışma üretir'],
    ['Hatalı Kelimelerim','Geçmiş sınavlarda hata yaptığınız kelimeler ve benzerleriyle tekrar'],
    ['En Sık 200 Kelime','Türkçe ve adli yazışmalarda en sık geçen kelimeler'],
    ['Zor Kelimeler','Uzun, ekli ve özel Türkçe karakterli kelimeler'],
    ['Sayılar ve Noktalama','Kanun maddesi, tarih, oran ve noktalama işaretleri'],
    ['Hece ve Ritim','Eşit süreli vuruş ritmi kazandıran iki ve üç harfli heceler'],
    ['Büyük Harfler ve Shift','Karşı el Shift koordinasyonu ve kurum/şehir adları'],
    ['Sesli Dikte (Önizleme)','Duyduğunu yazma pratiği (canlı sitedeki adaptif motor)']
  ];
  return `
    <div class="hero">
      <div>
        <h1>Klavye egzersizleri</h1>
        <div class="muted">Geliştirmek istediğin beceriyi seç; her klavye düzeni bağımsız analiz edilir.</div>
      </div>
    </div>
    <div style="margin-bottom:18px">${kbButtonsHTML()}</div>

    <section class="panel">
      <div class="ph ex"><span>Kişisel zayıf tuş analizi (${kbName(kb)})</span><small>Örnek + canlı veri</small></div>
      <div class="pb row spread">
        <div class="row">
          ${sortedWeak.slice(0,5).map(([ch,v])=>`<span class="pill-tag bad">${esc(ch.toLocaleUpperCase('tr-TR'))} · ${v.err} hata · ${v.ms} ms</span>`).join('') || '<span class="muted">Henüz veri yok</span>'}
        </div>
        <button type="button" class="primary sm" data-start-exercise="0">Zayıf tuşları çalış →</button>
      </div>
    </section>

    <section class="panel">
      <div class="ph ex"><span>Çalışma yöntemleri</span></div>
      ${cards.map(([t,d],i)=>`
        <button type="button" class="item" data-start-exercise="${i}">
          <span class="ico ex">↗</span>
          <span class="grow"><strong>${esc(t)}</strong><br><small>${esc(d)}</small></span>
          <span class="muted">›</span>
        </button>`).join('')}
    </section>`;
}

function renderArchivePage() {
  const q = S.archiveSearch.trim().toLocaleLowerCase('tr-TR');
  const groups = filteredGroups(S.archiveKurum).filter((g) =>
    !q || g.baslik.toLocaleLowerCase('tr-TR').includes(q) || g.ornekler.some((o)=>o.metin.toLocaleLowerCase('tr-TR').includes(q))
  );
  return `
    <div class="hero">
      <div>
        <h1>Metin arşivi</h1>
        <div class="muted">Örnek veri alt kümesi · Gerçek arşiv: ${ARCHIVE_DATA.toplamGrup} grup, ${ARCHIVE_DATA.toplamBenzersizMetin} benzersiz metin.</div>
      </div>
    </div>

    <section class="panel">
      <div class="pb two">
        <div class="field">
          <label for="archKurum">Kurum filtresi</label>
          <select id="archKurum" data-setting="archiveKurum">
            ${['Tümü','PGM','CTE','HSK','Diğer'].map((k)=>`<option value="${k}" ${S.archiveKurum===k?'selected':''}>${k}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="archSearch">Grup veya metin ara</label>
          <input id="archSearch" type="text" data-setting="archiveSearch" value="${esc(S.archiveSearch)}" placeholder="Örn: 2026, icra, duruşma…">
        </div>
      </div>
    </section>

    ${groups.map((g)=>`
      <section class="panel">
        <div class="ph">
          <span>${esc(g.baslik)}</span>
          <div class="row">
            <small>${g.toplamMetin} metin</small>
            <button type="button" class="sm" data-download-group="${esc(g.id)}">.txt</button>
          </div>
        </div>
        ${g.ornekler.map((o, idx)=>`
          <button type="button" class="item" data-pick-archive="${esc(g.id)}:${idx}">
            <span class="ico exm">▤</span>
            <span class="grow"><strong>${esc(o.ad)}</strong> <small>(~${o.tamKelime} kelime)</small><br><small>${esc(o.metin.slice(0,110))}…</small></span>
            <span class="muted">Çalış ›</span>
          </button>`).join('')}
      </section>`).join('') || '<div class="notice-box">Aramanıza uygun grup bulunamadı.</div>'}`;
}

function renderHistoryPage() {
  const kb = S.historyKb || S.kb;
  const list = (S.records || []).filter((r) => r.kb === kb);
  const bestWpm = list.reduce((m,r)=>Math.max(m, r.wpm||0), 0);
  const bestNet = list.reduce((m,r)=>Math.max(m, r.netKelime||0), 0);
  const totalSec = list.reduce((m,r)=>m+(r.sec||0), 0);
  const avgAcc = list.filter((r)=>r.acc!==null).length
    ? (list.filter((r)=>r.acc!==null).reduce((a,b)=>a+b.acc,0) / list.filter((r)=>r.acc!==null).length).toFixed(1)
    : '—';

  const pts = list.slice(0,7).reverse().map((r,i)=>({x:i,y:r.wpm||0}));
  const maxY = Math.max(80, ...pts.map((p)=>p.y));
  const poly = pts.length > 1
    ? pts.map((p,i)=>`${(i/(pts.length-1))*540},${110 - (p.y/maxY)*95}`).join(' ')
    : (pts.length === 1 ? `0,${110-(pts[0].y/maxY)*95} 540,${110-(pts[0].y/maxY)*95}` : '');

  return `
    <div class="hero">
      <div>
        <h1>Çalışma geçmişi</h1>
        <div class="muted">F, Q ve E istatistikleri ayrı tutulur ve bu tarayıcıda saklanır.</div>
      </div>
      <button type="button" class="sm" data-action="export-csv">CSV İndir</button>
    </div>
    <div class="row" style="margin-bottom:18px">
      ${['f','q','e'].map((k)=>`<button type="button" data-hist-kb="${k}" class="${kb===k?'active':''}">${k.toUpperCase()} Klavye</button>`).join('')}
    </div>

    <div class="stats-grid">
      <div class="stat-box"><small>En Yüksek WPM</small><strong>${bestWpm || '—'}</strong></div>
      <div class="stat-box good"><small>En Yüksek Net</small><strong>${bestNet || '—'}</strong></div>
      <div class="stat-box"><small>Ortalama Doğruluk</small><strong>${avgAcc==='—'?'—':'%'+avgAcc}</strong></div>
      <div class="stat-box"><small>Toplam Süre</small><strong>${Math.max(1,Math.round(totalSec/60))} dk</strong></div>
    </div>

    <section class="panel">
      <div class="ph ${kb}"><span>Hız gelişimi (${kbName(kb)})</span><small>Son ${pts.length} deneme</small></div>
      <div class="pb">
        ${pts.length ? `
          <svg viewBox="0 0 560 125" class="line-chart" style="height:125px" role="img" aria-label="Hız gelişim grafiği">
            <line x1="0" y1="110" x2="540" y2="110" stroke="var(--line)" stroke-width="1"/>
            <polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="${poly}"/>
            ${pts.map((p,i)=>{
              const cx = pts.length>1 ? (i/(pts.length-1))*540 : 270;
              const cy = 110 - (p.y/maxY)*95;
              return `<circle cx="${cx}" cy="${cy}" r="4" fill="var(--panel)" stroke="var(--accent)" stroke-width="2"/><text x="${cx}" y="${cy-8}" text-anchor="middle" font-size="11" fill="var(--muted)">${p.y}</text>`;
            }).join('')}
          </svg>` : '<div class="muted">Bu düzen için henüz kayıt yok.</div>'}
      </div>
    </section>

    <section class="panel">
      <div class="ph"><span>Son çalışmalar (${list.length})</span></div>
      <div class="table-wrap">
        <table class="data-tbl">
          <thead><tr><th>Tarih</th><th>Tür</th><th>Stil</th><th>WPM / Raw</th><th>Net</th><th>Doğruluk</th><th>Süre</th></tr></thead>
          <tbody>
            ${list.map((r)=>`
              <tr>
                <td>${esc(r.date)}</td>
                <td>${r.kind==='exam'?'Sınav':(r.kind==='lesson'?'Ders':(r.kind==='exercise'?'Egzersiz':'Hız Testi'))}</td>
                <td>${esc(STYLES.find((x)=>x.id===r.style)?.name || r.style)}</td>
                <td><strong>${r.wpm}</strong> / ${r.rawWpm ?? r.wpm}</td>
                <td>${r.netKelime ?? '—'}</td>
                <td>${r.acc === null ? '—' : '%'+r.acc}</td>
                <td>${r.sec} sn</td>
              </tr>`).join('') || '<tr><td colspan="7" class="muted">Henüz çalışma yok.</td></tr>'}
          </tbody>
        </table>
      </div>
    </section>`;
}

function renderSettingsBody(isModal = false) {
  return `
    <div class="${isModal?'':'narrow'}">
      ${isModal ? '' : `
      <div class="hero">
        <div>
          <h1>Tema ve gelişmiş ayarlar</h1>
          <div class="muted">Temalar ve görünüm seçenekleri yazma motorundan bağımsız çalışır.</div>
        </div>
      </div>`}

      <section class="panel">
        <div class="ph"><span>Tema</span><small>${esc(S.theme)}</small></div>
        <div class="pb">
          <div class="row">
            ${[['light','657 Açık'],['dark','Koyu'],['nord','Nord'],['system','Sistem']].map(([id,lbl])=>`<button type="button" data-set-theme="${id}" class="${S.theme===id?'active':''}">${lbl}</button>`).join('')}
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="ph"><span>Yazma alanı ve imleç</span></div>
        <div class="pb">
          <div class="two">
            <div class="field">
              <label for="stFont${isModal?'M':''}">Yazı tipi</label>
              <select id="stFont${isModal?'M':''}" data-setting="fontFamily">
                <option value="sans" ${S.fontFamily==='sans'?'selected':''}>Sistem Sans</option>
                <option value="inter" ${S.fontFamily==='inter'?'selected':''}>Inter / Sans</option>
                <option value="mono" ${S.fontFamily==='mono'?'selected':''}>Monospace</option>
              </select>
            </div>
            <div class="field">
              <label for="stSize${isModal?'M':''}">Yazı boyutu (${S.fontSize} px)</label>
              <input id="stSize${isModal?'M':''}" type="range" min="16" max="30" step="1" value="${S.fontSize}" data-setting="fontSize">
            </div>
            <div class="field">
              <label for="stLead${isModal?'M':''}">Satır aralığı</label>
              <select id="stLead${isModal?'M':''}" data-setting="lineHeight">
                <option value="1.5" ${Number(S.lineHeight)===1.5?'selected':''}>Sıkı (1.5)</option>
                <option value="1.85" ${Number(S.lineHeight)===1.85?'selected':''}>Rahat (1.85)</option>
                <option value="2.15" ${Number(S.lineHeight)===2.15?'selected':''}>Geniş (2.15)</option>
              </select>
            </div>
            <div class="field">
              <label for="stWidth${isModal?'M':''}">Yazma alanı genişliği</label>
              <select id="stWidth${isModal?'M':''}" data-setting="stageWidth">
                <option value="680" ${Number(S.stageWidth)===680?'selected':''}>Dar (680 px)</option>
                <option value="820" ${Number(S.stageWidth)===820?'selected':''}>Standart (820 px)</option>
                <option value="1040" ${Number(S.stageWidth)===1040?'selected':''}>Geniş (1040 px)</option>
              </select>
            </div>
            <div class="field">
              <label for="stCursor${isModal?'M':''}">İmleç biçimi</label>
              <select id="stCursor${isModal?'M':''}" data-setting="cursorStyle">
                <option value="line" ${S.cursorStyle==='line'?'selected':''}>İnce Çizgi</option>
                <option value="block" ${S.cursorStyle==='block'?'selected':''}>Blok</option>
                <option value="underline" ${S.cursorStyle==='underline'?'selected':''}>Alt Çizgi</option>
              </select>
            </div>
            <div class="field">
              <label for="stAnim${isModal?'M':''}">İmleç animasyonu</label>
              <select id="stAnim${isModal?'M':''}" data-setting="cursorAnim">
                <option value="smooth" ${S.cursorAnim==='smooth'?'selected':''}>Akıcı</option>
                <option value="static" ${S.cursorAnim==='static'?'selected':''}>Sabit</option>
              </select>
            </div>
            <div class="field">
              <label for="stErr${isModal?'M':''}">Hata gösterme biçimi</label>
              <select id="stErr${isModal?'M':''}" data-setting="errStyle">
                <option value="bg" ${S.errStyle==='bg'?'selected':''}>Arka plan vurgusu</option>
                <option value="underline" ${S.errStyle==='underline'?'selected':''}>Dalgalı alt çizgi</option>
                <option value="color" ${S.errStyle==='color'?'selected':''}>Yalnızca metin rengi</option>
              </select>
            </div>
            <div class="field">
              <label for="stVk${isModal?'M':''}">Sanal klavye</label>
              <select id="stVk${isModal?'M':''}" data-setting="optVKeyboard">
                <option value="auto" ${S.optVKeyboard==='auto'?'selected':''}>Ders &amp; Rehberlide göster</option>
                <option value="always" ${S.optVKeyboard==='always'?'selected':''}>Her zaman göster</option>
                <option value="off" ${S.optVKeyboard==='off'?'selected':''}>Gizle</option>
              </select>
            </div>
          </div>
          <div class="sep"></div>
          <label class="row" style="font-size:13px;margin-bottom:6px"><input type="checkbox" data-setting="optSound" ${S.optSound?'checked':''}> Tuş sesi</label>
          <label class="row" style="font-size:13px"><input type="checkbox" data-setting="showLiveStats" ${S.showLiveStats?'checked':''}> Yazarken canlı hız/doğruluk göster</label>
        </div>
      </section>
    </div>`;
}

function renderExtrasPage() {
  return `
    <div class="narrow">
      <div class="hero">
        <div>
          <h1>Diğer modüller</h1>
          <div class="muted">Mevcut onparmak.657.com.tr modülleri yeni tasarımla korunur.</div>
        </div>
      </div>
      <section class="panel">
        <div class="ph"><span>Korunan modüller (#Rule 0)</span></div>
        <div class="item"><span class="ico exm">⚡</span><span class="grow"><strong>Canlı Sınav (/canli-sinav/)</strong><br><small>Eş zamanlı ortak metin, geri sayım ve sıralama tablosu</small></span><span class="muted">Korunuyor</span></div>
        <div class="item"><span class="ico f">🎮</span><span class="grow"><strong>Türkçe Oyunlar (/oyunlar/)</strong><br><small>Kelime Yağmuru, Hız Jeti (60 Sn), Parmak Refleks</small></span><span class="muted">Korunuyor</span></div>
        <div class="item"><span class="ico ex">📊</span><span class="grow"><strong>Zorluk Sıralaması (/zorluk-siralamasi/)</strong><br><small>246 analizli metin ve 5 En Zor Karma paketi</small></span><span class="muted">Korunuyor</span></div>
        <div class="item"><span class="ico q">⚖</span><span class="grow"><strong>Kâtiplik Kriterleri (/kriterler/)</strong><br><small>90 net barajı, %25 bütünlük ve 22 atlanan kelime kuralları</small></span><span class="muted">Korunuyor</span></div>
      </section>
      <button type="button" class="link" data-go="home">← Ana Sayfaya Dön</button>
    </div>`;
}

function renderWorkPage() {
  const st = W.style;
  const stMeta = STYLES.find((x)=>x.id===st) || STYLES[0];
  const isOfficialLocked = W.kind === 'exam' && S.officialSim;
  const hideLive = isOfficialLocked || !S.showLiveStats || st === 'blind' || st === 'zen';
  const showVK = (S.optVKeyboard === 'always') || (S.optVKeyboard === 'auto' && (st === 'guide' || W.kind === 'lesson'));

  let lessonBar = '';
  if (W.kind === 'lesson' && W.lessonIdx >= 0) {
    const lesson = flatLessons()[W.lessonIdx];
    lessonBar = `
      <div class="row spread" style="margin-bottom:12px">
        <div class="row">
          ${lesson.levels.map((_,lv)=>`<button type="button" data-lesson-lvl="${lv}" class="sm ${S.lessonLevel===lv?'active':''}">Seviye ${lv+1}</button>`).join('')}
        </div>
        <small>${esc(lesson.tier)} · ${esc(lesson.title)}</small>
      </div>`;
  }

  let stageHTML = '';
  if (st === 'inline') {
    stageHTML = `
      <div class="inline-stage" id="inlineStage" tabindex="0" role="group" aria-label="Satır üzerinde yazma alanı">
        <div id="inlineTarget" class="typing-text"></div>
        <input id="inlineCapture" class="inline-capture" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Satır içi klavye girdisi">
      </div>
      <div style="margin-top:6px"><small>Metin alanına tıklayıp doğrudan satır üzerine yazın.</small></div>`;
  } else if (st === 'words') {
    stageHTML = `
      <div id="wordStream" class="word-stream-box" aria-live="off"></div>
      <input id="typingInput" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Aktif kelimeyi yazıp boşluğa basın…" style="font-size:20px;padding:12px">`;
  } else if (st === 'focus') {
    stageHTML = `
      <div class="focus-word-card">
        <div id="focusMain" class="focus-word-main"></div>
        <div id="focusNext" class="focus-word-next"></div>
      </div>
      <textarea id="typingInput" class="type-area" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Kelimeyi yazın…"></textarea>`;
  } else if (st === 'scroll') {
    stageHTML = `
      <div id="scrollTrack" class="scroll-track" aria-live="off"></div>
      <div class="sep"></div>
      <textarea id="typingInput" class="type-area" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Kayan satırı yazın…"></textarea>`;
  } else if (st === 'guide') {
    stageHTML = `
      <div id="guideBanner" class="guide-banner"></div>
      <div id="classicSource" class="classic-source typing-text"></div>
      <textarea id="typingInput" class="type-area" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Vurgulanan tuşa basın…"></textarea>`;
  } else if (st === 'blind') {
    stageHTML = `
      <div id="classicSource" class="classic-source typing-text">${esc(W.target)}</div>
      <textarea id="typingInput" class="type-area blind-input" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Yazılan karakterler gizlenir…"></textarea>`;
  } else if (st === 'zen') {
    stageHTML = `
      <div class="notice-box" style="margin-bottom:10px">Serbest yazma (Zen) — referans metin yok, doğruluk hesaplanmaz.</div>
      <textarea id="typingInput" class="type-area" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Serbestçe yazmaya başlayın…"></textarea>`;
  } else {
    stageHTML = `
      <div id="classicSource" class="classic-source typing-text"></div>
      <textarea id="typingInput" class="type-area" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="Yazmaya başlayınız…"></textarea>`;
  }

  return `
    <div class="stage-shell">
      <div class="row spread" style="margin-bottom:16px">
        <div>
          <small>${kbName(S.kb)} · ${esc(stMeta.name)}${isOfficialLocked ? ' · Resmî Simülasyon' : ''}</small>
          <h1>${esc(W.title)}</h1>
        </div>
        <div class="row" style="gap:12px">
          <div id="workClock" class="clock">${fmtClock(isTimedWork() ? currentDurationSec() : 0)}</div>
          <button type="button" class="sm" data-open-qs>⚙ Ayarlar</button>
        </div>
      </div>

      ${W.cdLeft > 0 ? `<div id="cdBanner" class="countdown-banner">Sınav başlıyor: ${W.cdLeft}</div>` : ''}

      <section class="panel">
        <div class="ph ${W.kind==='lesson'?'f':(W.kind==='exercise'?'ex':'exm')}">
          <span>${st==='zen'?'Serbest alan':'Uygulama metni'}</span>
          <div class="live-strip" id="liveStrip">${hideLive ? '<span>Canlı skor gizli</span>' : '<span>İlk tuşla süre başlar</span>'}</div>
        </div>
        <div class="pb">
          ${lessonBar}
          ${stageHTML}
          <div id="vkSlot">${showVK ? virtualKeyboardHTML(S.kb, W.target[W.typed.length] || '') : ''}</div>
        </div>
      </section>

      <div class="row spread">
        <button type="button" class="link" data-go="${esc(W.back)}">← Çalışma seçimine dön</button>
        <div class="row">
          <button type="button" data-action="retry-work">↻ Yeniden başlat</button>
          <button type="button" class="primary" data-action="finish-work">Bitir ve Değerlendir →</button>
        </div>
      </div>
    </div>`;
}

function renderResultPage() {
  const r = W.result || S.records[0];
  if (!r) return '<div class="notice-box">Henüz sonuç yok.</div>';
  const isExam = r.kind === 'exam' && r.examEval;
  const pts = (r.series && r.series.length) ? r.series : [r.wpm];
  const maxY = Math.max(80, ...pts);
  const poly = pts.length > 1
    ? pts.map((v,i)=>`${(i/(pts.length-1))*540},${125 - (v/maxY)*105}`).join(' ')
    : `0,${125-(pts[0]/maxY)*105} 540,${125-(pts[0]/maxY)*105}`;

  return `
    <div class="narrow">
      <div class="hero">
        <div>
          <h1>${isExam ? (r.examEval.basarili ? 'Başarılı (Baraj Geçildi)' : 'Baraj Altı / Tekrar Çalış') : 'Çalışma sonucu'}</h1>
          <div class="muted">${kbName(r.kb)} · ${esc(STYLES.find((x)=>x.id===r.style)?.name || r.style)} · ${r.sec} sn</div>
        </div>
      </div>

      ${isExam ? `
      <section class="panel">
        <div class="ph ${r.examEval.basarili?'f':'ex'}">
          <span>Resmî Kâtiplik Puanı (90 Net Barajı)</span>
          <small>${r.examEval.basarili ? 'GEÇTİ' : 'KALDI'}</small>
        </div>
        <div class="pb">
          <div class="stats-grid">
            <div class="stat-box ${r.examEval.basarili?'good':'bad'}"><small>Net Kelime</small><strong>${r.examEval.netKelime}</strong></div>
            <div class="stat-box"><small>Doğru</small><strong>${r.examEval.dogruKelime}</strong></div>
            <div class="stat-box"><small>Hatalı</small><strong>${r.examEval.hataliKelime}</strong></div>
            <div class="stat-box"><small>3 Dk Eşdeğeri</small><strong>${r.examEval.ucDakikaEsdegeri}</strong></div>
          </div>
          <div class="row" style="margin-bottom:10px">
            <span class="pill-tag ${r.examEval.anlamButunlugu?'good':'bad'}">Bütünlük: %${r.examEval.hataOrani} / %25</span>
            <span class="pill-tag ${!r.examEval.atlamaSiniriAsildi?'good':'bad'}">Atlanan: ${r.examEval.atlananKelime} / 22</span>
            <span class="pill-tag">Fazla Boşluk: ${r.examEval.fazlaBoslukHatasi}</span>
          </div>
          ${r.examEval.nedenler.length ? `<div class="notice-box warn">${r.examEval.nedenler.map((x)=>esc(x)).join('<br>')}</div>` : '<div class="notice-box">Resmî 3 dakika eşdeğeri 90 net ve bütünlük şartları sağlandı.</div>'}
        </div>
      </section>` : ''}

      <section class="panel">
        <div class="ph"><span>Hız ve doğruluk metrikleri</span></div>
        <div class="pb">
          <div class="stats-grid">
            <div class="stat-box"><small>WPM (Net)</small><strong>${r.wpm}</strong></div>
            <div class="stat-box"><small>Raw WPM</small><strong>${r.rawWpm}</strong></div>
            <div class="stat-box"><small>CPM</small><strong>${r.cpm}</strong></div>
            <div class="stat-box"><small>Doğruluk</small><strong>${r.acc === null ? '—' : '%'+r.acc}</strong></div>
            <div class="stat-box"><small>Doğru Krk.</small><strong>${r.correctChars ?? '—'}</strong></div>
            <div class="stat-box"><small>Hatalı Krk.</small><strong>${r.wrongChars ?? '—'}</strong></div>
            <div class="stat-box"><small>Geri Silme</small><strong>${r.backspaces ?? 0}</strong></div>
            <div class="stat-box"><small>Tutarlılık</small><strong>${r.consistency !== null ? '%'+r.consistency : '—'}</strong></div>
          </div>
          <details>
            <summary>Metrik hesaplama yöntemleri</summary>
            <div class="adv-body notice-box" style="margin-top:8px">
              <strong>WPM:</strong> (Doğru krk / 5) ÷ dk · <strong>Raw WPM:</strong> (Toplam vuruş / 5) ÷ dk · <strong>CPM:</strong> Doğru krk ÷ dk · <strong>Resmî Kâtiplik Net:</strong> Doğru kelime − fazla boşluk.
            </div>
          </details>
        </div>
      </section>

      <section class="panel">
        <div class="ph"><span>Süre içi hız grafiği</span></div>
        <div class="pb">
          <svg viewBox="0 0 560 140" class="line-chart" role="img" aria-label="Hız grafiği">
            <line x1="0" y1="125" x2="540" y2="125" stroke="var(--line)" stroke-width="1"/>
            <polyline fill="none" stroke="var(--accent)" stroke-width="2.5" points="${poly}"/>
            ${pts.map((v,i)=>{
              const cx = pts.length>1 ? (i/(pts.length-1))*540 : 270;
              const cy = 125 - (v/maxY)*105;
              return `<circle cx="${cx}" cy="${cy}" r="4" fill="var(--panel)" stroke="var(--accent)" stroke-width="2"/><text x="${cx}" y="${cy-8}" text-anchor="middle" font-size="11" fill="var(--muted)">${v}</text>`;
            }).join('')}
          </svg>
          <p class="muted" style="margin:8px 0 0;font-size:13px">Hatalı tuşlar: ${esc((r.errors||[]).join(', ') || '—')}</p>
        </div>
      </section>

      <div class="row">
        <button type="button" class="primary" data-action="retry-work">Tekrarla</button>
        <button type="button" data-action="new-work-text">Yeni metin</button>
        ${(r.errors||[]).length ? '<button type="button" data-start-exercise="0">Hataları çalış →</button>' : ''}
        ${W.kind==='lesson' && W.lessonIdx>=0 && W.lessonIdx+1<flatLessons().length ? '<button type="button" data-action="next-lesson">Sonraki ders →</button>' : ''}
        <button type="button" data-go="history">Geçmiş</button>
        <button type="button" data-action="share-result">Paylaş</button>
      </div>
    </div>`;
}

function isTimedWork() {
  if (W.kind === 'exam') return S.method !== 'tamamla' && S.method !== 'blok';
  if (W.kind === 'speed') return S.speedMode === 'time';
  return false;
}
function currentDurationSec() {
  return W.kind === 'speed' ? speedDurationSec() : Number(S.duration || 180);
}

function generateWorkTarget() {
  if (W.style === 'zen') return '';
  if (W.kind === 'lesson') {
    const l = flatLessons()[W.lessonIdx];
    return l.levels[S.lessonLevel] || l.levels[0];
  }
  if (W.kind === 'exercise') return buildSmartExerciseText(S.kb, S.exerciseIdx);
  if (W.kind === 'speed') {
    if (S.speedMode === 'free') return '';
    if (S.speedMode === 'custom') return (S.customText || '').trim() || 'Lütfen kendi metninizi girin.';
    if (S.speedMode === 'quotes') return (ALINTILAR[S.quoteIdx] || ALINTILAR[0]).metin;
    if (S.speedMode === 'text') {
      const grp = getGroup(S.groupId);
      const item = grp.ornekler[S.textIdx] || grp.ornekler[0];
      return item ? metinHazirla(item.metin, S.imla) : SIK_KELIMELER.slice(0,50).join(' ');
    }
    let pool = [...SIK_KELIMELER];
    if (S.optDifficulty === 'temel') pool = pool.filter((w)=>w.length<=5);
    else if (S.optDifficulty === 'zor') pool = pool.filter((w)=>w.length>=6 || /[ğşçöü]/i.test(w));
    if (S.optTurkish) pool.push('ağaç','çağdaş','özgürlük','şikâyet','şüpheli','öğle','üzere');
    if (S.optNumbers) pool.push('2026','657','90','180','86');
    const n = S.speedMode === 'count' ? speedWordCount() : Math.max(70, speedDurationSec() * 2);
    return Array.from({length:n}, (_,i) => {
      let w = pool[(i * 7 + Math.floor(Math.random()*pool.length)) % pool.length];
      if (S.optPunct && i % 5 === 4) w += (i % 10 === 9 ? '.' : ',');
      return w;
    }).join(' ');
  }
  const grp = getGroup(S.groupId);
  const item = grp.ornekler[S.textIdx] || grp.ornekler[0];
  const raw = item ? item.metin : ALINTILAR[0].metin;
  if (S.method === 'en-sik-200') return SIK_KELIMELER.slice(0,75).join(' ');
  if (S.method === 'zor') return raw.split(/\s+/).filter((w)=>w.length>=7 || /[ğçşöü]/i.test(w)).slice(0,45).join(' ') || raw;
  return metinHazirla(raw, S.imla);
}

function launchWork(kind, backPage, title, opts = {}) {
  clearInterval(W.timer); clearInterval(W.cdTimer);
  W.kind = kind;
  W.back = backPage;
  W.title = title;
  W.style = opts.forceStyle || (kind === 'exam' && S.officialSim ? 'classic' : (kind === 'speed' && S.speedMode === 'free' ? 'zen' : S.style));
  W.lessonIdx = opts.lessonIdx ?? -1;
  W.rawSource = opts.keep ? W.rawSource : generateWorkTarget();
  W.target = W.rawSource;
  W.typed = '';
  W.started = 0;
  W.backspaces = 0;
  W.secBuckets = {};
  W.cdLeft = (kind === 'exam' && S.countdownOn && !opts.noCountdown) ? 5 : 0;
  W.wordsState = W.style === 'words'
    ? { words: W.target.split(/\s+/), statuses: [], idx: 0, pageStart: 0, typedWords: [] }
    : null;
  S.page = 'work';
  render();
  if (W.cdLeft > 0) {
    W.cdTimer = setInterval(() => {
      W.cdLeft--;
      const b = $('cdBanner');
      if (W.cdLeft <= 0) { clearInterval(W.cdTimer); if (b) b.remove(); startTypingTimer(); }
      else if (b) b.textContent = `Sınav başlıyor: ${W.cdLeft}`;
    }, 1000);
  }
}

function startTypingTimer() {
  if (W.started) return;
  W.started = performance.now();
  W.timer = setInterval(() => {
    const sec = (performance.now() - W.started) / 1000;
    const clk = $('workClock');
    if (clk) clk.textContent = fmtClock(isTimedWork() ? currentDurationSec() - sec : sec);
    paintLiveStrip();
    if (isTimedWork() && sec >= currentDurationSec()) finishWork();
  }, 150);
}

function computeLiveMetrics() {
  const sec = W.started ? Math.max(1, (performance.now() - W.started) / 1000) : 1;
  const typedText = W.style === 'words' && W.wordsState
    ? [...W.wordsState.typedWords, W.typed].join(' ').trim()
    : W.typed;
  const chars = [...typedText];
  const ref = [...W.target];
  const correctChars = W.target ? chars.filter((c,i)=>c===ref[i]).length : chars.length;
  const wpm = Math.round((correctChars / 5) * 60 / sec);
  const rawWpm = Math.round((chars.length / 5) * 60 / sec);
  const cpm = Math.round(correctChars * 60 / sec);
  const acc = (W.style === 'zen' || !W.target) ? null : (chars.length ? Number(((correctChars / chars.length) * 100).toFixed(1)) : 100);
  return { sec: Math.round(sec), typedText, chars: chars.length, correctChars, wrongChars: Math.max(0, chars.length - correctChars), wpm, rawWpm, cpm, acc };
}

function paintLiveStrip() {
  const el = $('liveStrip');
  if (!el) return;
  const isLocked = W.kind === 'exam' && S.officialSim;
  if (isLocked || !S.showLiveStats || W.style === 'blind' || W.style === 'zen') return;
  const m = computeLiveMetrics();
  el.innerHTML = W.started
    ? `<span><strong>${m.wpm}</strong> WPM</span><span><strong>${m.cpm}</strong> CPM</span><span>Doğruluk: <strong>${m.acc===null?'—':'%'+m.acc}</strong></span>`
    : '<span>İlk tuşla süre başlar</span>';
}

function paintTypingStage() {
  const st = W.style;
  if (st === 'inline') {
    const box = $('inlineTarget');
    if (!box) return;
    const targetWords = W.target.split(' ');
    const typedWords = W.typed.split(' ');
    const activeW = Math.min(typedWords.length - 1, targetWords.length - 1);
    let html = '';
    for (let wi=0; wi<targetWords.length; wi++) {
      const tw = targetWords[wi], uw = typedWords[wi] || '', isCur = wi === activeW;
      let wordHtml = '';
      for (let ci=0; ci<tw.length; ci++) {
        let cls = 'mt-ch';
        if (wi < activeW) cls += uw[ci] === tw[ci] ? ' good' : ' bad';
        else if (isCur) {
          if (ci < uw.length) cls += uw[ci] === tw[ci] ? ' good' : ' bad';
          else if (ci === uw.length) cls += ' caret';
        }
        wordHtml += `<span class="${cls}">${esc(tw[ci])}</span>`;
      }
      if ((wi < activeW || isCur) && uw.length > tw.length) wordHtml += `<span class="mt-ch extra">${esc(uw.slice(tw.length))}</span>`;
      if (isCur && uw.length >= tw.length) wordHtml += `<span class="mt-ch caret">&nbsp;</span>`;
      html += `<span class="mt-word ${isCur?'active':''}">${wordHtml}</span>`;
    }
    box.innerHTML = html;
    const act = box.querySelector('.mt-word.active');
    if (act && act.scrollIntoView) act.scrollIntoView({block:'nearest'});
  } else if (st === 'words' && W.wordsState) {
    const ws = W.wordsState, box = $('wordStream');
    if (!box) return;
    const pageEnd = Math.min(ws.words.length, ws.pageStart + 24);
    box.innerHTML = ws.words.slice(ws.pageStart, pageEnd).map((w, j) => {
      const i = ws.pageStart + j;
      const cls = i === ws.idx ? 'current' : (i < ws.idx ? (ws.statuses[i] ? 'ok' : 'err') : '');
      return `<span class="stream-word ${cls}">${esc(w)}</span>`;
    }).join('');
  } else if (st === 'focus') {
    const tw = W.target.split(/\s+/), uw = W.typed.split(/\s+/);
    const idx = Math.min(uw.length - 1, tw.length - 1);
    if ($('focusMain')) $('focusMain').textContent = tw[idx] || '✓';
    if ($('focusNext')) $('focusNext').textContent = tw[idx+1] ? `Sonraki: ${tw[idx+1]}` : 'Son kelime';
  } else if (st === 'scroll') {
    const tr = $('scrollTrack');
    if (tr) {
      const pos = W.typed.length, begin = Math.max(0, pos - 14);
      tr.innerHTML = [...W.target].slice(begin, pos + 44).map((c, j) => {
        const p = begin + j;
        const cls = p < pos ? (W.typed[p]===c ? 'mt-ch good' : 'mt-ch bad') : (p===pos ? 'mt-ch caret' : 'mt-ch');
        return `<span class="${cls}">${esc(c)}</span>`;
      }).join('');
    }
  } else if (st === 'classic' || st === 'guide') {
    const src = $('classicSource');
    if (src) {
      const tw = W.target.split(/\s+/), uw = W.typed.split(/\s+/);
      const idx = Math.min(Math.max(0, uw.length - 1), tw.length - 1);
      src.innerHTML = tw.map((w,i)=>{
        const cls = i===idx ? 'active' : (i<idx ? (uw[i]===w?'ok':'err') : '');
        return `<span class="classic-word ${cls}">${esc(w)}</span>`;
      }).join(' ');
      const act = src.querySelector('.classic-word.active');
      if (act && act.scrollIntoView) act.scrollIntoView({block:'nearest'});
    }
    if (st === 'guide' && $('guideBanner')) {
      const nextCh = W.target[W.typed.length] || '';
      const disp = nextCh === ' ' ? 'BOŞLUK' : (nextCh ? nextCh.toLocaleUpperCase('tr-TR') : '✓');
      $('guideBanner').innerHTML = `<span>Sıradaki tuş:</span><span class="guide-key-pill">${esc(disp)}</span>`;
    }
  }

  const vkSlot = $('vkSlot');
  if (vkSlot && vkSlot.children.length) {
    let nextCh = W.target[W.typed.length] || '';
    if (W.style === 'words' && W.wordsState) nextCh = (W.wordsState.words[W.wordsState.idx] || '')[W.typed.length] || ' ';
    vkSlot.innerHTML = virtualKeyboardHTML(S.kb, nextCh);
  }
  paintLiveStrip();
}

function finishWork() {
  if (S.page !== 'work') return;
  clearInterval(W.timer); clearInterval(W.cdTimer);
  const m = computeLiveMetrics();
  const examEval = (W.kind === 'exam' && W.style !== 'zen') ? sinavDegerlendir(W.target, m.typedText, m.sec, currentDurationSec()) : null;
  const errChars = [];
  if (W.target && W.style !== 'zen') {
    const ref = [...W.target], got = [...m.typedText];
    for (let i=0;i<got.length;i++) if (ref[i] && got[i] !== ref[i] && ref[i] !== ' ') errChars.push(ref[i].toLocaleLowerCase('tr-TR'));
  }
  const uniqueErr = [...new Set(errChars)].slice(0,8);
  const buckets = Object.keys(W.secBuckets).sort((a,b)=>Number(a)-Number(b)).map((k)=>Math.round((W.secBuckets[k]/5)*60/5));
  const series = buckets.length ? buckets : [m.wpm];
  const mean = series.reduce((a,b)=>a+b,0) / series.length;
  const variance = series.reduce((a,b)=>a+Math.pow(b-mean,2),0) / series.length;
  const consistency = W.style === 'zen' ? null : Math.max(0, Math.min(100, Math.round(100 - Math.sqrt(variance))));

  const rec = {
    id: 'r' + Date.now(), kb: S.kb, kind: W.kind, style: W.style, date: new Date().toLocaleString('tr-TR'),
    wpm: m.wpm, rawWpm: m.rawWpm, cpm: m.cpm, acc: m.acc,
    correctChars: m.correctChars, wrongChars: m.wrongChars, backspaces: W.backspaces, consistency,
    netKelime: examEval ? examEval.netKelime : Math.round(m.typedText.split(/\s+/).filter(Boolean).length * ((m.acc||100)/100)),
    dogruKelime: examEval ? examEval.dogruKelime : null,
    hataliKelime: examEval ? examEval.hataliKelime : null,
    basarili: examEval ? examEval.basarili : true,
    sec: m.sec, errors: uniqueErr, series, examEval
  };
  S.records.unshift(rec);
  uniqueErr.forEach((ch)=>{
    if (!S.keyStats[S.kb]) S.keyStats[S.kb] = {};
    const cur = S.keyStats[S.kb][ch] || {err:0,ms:220};
    S.keyStats[S.kb][ch] = {err:cur.err + 1, ms:cur.ms};
  });
  if (W.kind === 'lesson' && W.lessonIdx >= 0 && m.typedText.length >= Math.min(12, W.target.length)) {
    S.done[S.kb] = [...new Set([...(S.done[S.kb]||[]), W.lessonIdx])];
    S.lastActivity = { kb:S.kb, lessonIdx:W.lessonIdx, label:`${flatLessons()[W.lessonIdx].title} (${kbName(S.kb)})` };
  }
  W.result = rec; persist(); S.page = 'result'; render();
}

function attachWorkHandlers() {
  const input = $('typingInput') || $('inlineCapture');
  if (!input) return;
  if (W.style === 'inline' && $('inlineStage')) $('inlineStage').addEventListener('click', () => input.focus());

  input.value = W.typed;
  input.addEventListener('compositionstart', () => { W.composing = true; });
  input.addEventListener('compositionend', () => { W.composing = false; handleInput(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace') W.backspaces++;
    if (W.style === 'words' && W.wordsState && e.key === ' ') {
      e.preventDefault();
      if (!W.started) startTypingTimer();
      const ws = W.wordsState, val = input.value.trim();
      if (!val) return;
      ws.typedWords.push(val);
      ws.statuses[ws.idx] = (val === ws.words[ws.idx]);
      ws.idx++;
      if (ws.idx >= ws.pageStart + 24) ws.pageStart = ws.idx;
      W.typed = ''; input.value = '';
      paintTypingStage();
      if (ws.idx >= ws.words.length) finishWork();
    }
  });
  input.addEventListener('paste', (e) => { if (W.kind === 'exam' && S.officialSim) e.preventDefault(); });

  function handleInput() {
    if (W.composing) return;
    if (!W.started) {
      if (W.cdLeft > 0) { input.value = ''; return; }
      startTypingTimer();
    }
    const prevLen = W.typed.length;
    W.typed = input.value;
    const sec = (performance.now() - W.started) / 1000, bIdx = Math.floor(sec / 5);
    if (W.typed.length > prevLen) {
      W.secBuckets[bIdx] = (W.secBuckets[bIdx] || 0) + (W.typed.length - prevLen);
      playTickBeep(W.typed[W.typed.length - 1] === W.target[W.typed.length - 1]);
    }
    paintTypingStage();
    if (W.target && W.style !== 'zen' && W.style !== 'words' && W.typed.length >= W.target.length && W.typed === W.target) finishWork();
  }

  input.addEventListener('input', handleInput);
  paintTypingStage();
  setTimeout(() => { try { input.focus(); } catch {} }, 0);
}

function renderNav() {
  const navItems = [
    ['home','Ana Sayfa'],
    ['exam','Klavye Sınavı'],
    ['speed','Hız Testi'],
    ['lessons-' + S.kb,'Dersler'],
    ['exercise','Egzersizler'],
    ['archive','Metin Arşivi'],
    ['history','Geçmiş']
  ];
  const activeKey = S.page === 'work' ? (W.back.startsWith('lessons-') ? 'lessons-' + S.kb : W.back) : S.page;
  $('navLinks').innerHTML = navItems.map(([k, lbl]) => {
    const isAct = activeKey === k || (k.startsWith('lessons-') && (activeKey.startsWith('lessons-') || activeKey === 'lesson-work'));
    return `<button type="button" data-go="${k}" class="nav-tab ${isAct?'active':''}">${lbl}</button>`;
  }).join('') + `<button type="button" class="nav-tab ${['styles','settings','extras'].includes(S.page)?'active':''}" popovertarget="moreMenu" aria-haspopup="menu">Diğer ▾</button>`;
}

function populateGuideDialog() {
  $('guideList').innerHTML = GUIDE_SCREENS.map(([num,title,desc]) => `
    <button type="button" class="guide-card" data-guide-jump="${num}">
      <span><strong style="font-size:13px">${num}. ${esc(title)}</strong><br><small>${esc(desc)}</small></span>
      <span class="muted">›</span>
    </button>`).join('');
}

function render() {
  applyThemeAndVisuals();
  renderNav();
  const main = $('main');
  main.classList.toggle('zen-mode', S.page === 'work' && W.style === 'zen');

  const crumbMap = {
    'home':'','exam':'Klavye Sınavı','speed':'Hız Testi','styles':'Yazma Stilleri',
    'lessons-f':'F Klavye Dersleri','lessons-q':'Q Klavye Dersleri','lessons-e':'E Klavye Dersleri',
    'exercise':'Egzersizler','archive':'Metin Arşivi','history':'Geçmiş',
    'settings':'Tema ve Ayarlar','extras':'Diğer Modüller','work':'Çalışma','result':'Sonuç'
  };

  let body = '';
  if (S.page === 'home') body = renderHome();
  else if (S.page === 'exam') body = renderExamSetup();
  else if (S.page === 'speed') body = renderSpeedSetup();
  else if (S.page === 'styles') body = renderStylesPage();
  else if (S.page === 'lessons-f') body = renderLessonsPage('f');
  else if (S.page === 'lessons-q') body = renderLessonsPage('q');
  else if (S.page === 'lessons-e') body = renderLessonsPage('e');
  else if (S.page === 'exercise') body = renderExercisePage();
  else if (S.page === 'archive') body = renderArchivePage();
  else if (S.page === 'history') body = renderHistoryPage();
  else if (S.page === 'settings') body = renderSettingsBody(false);
  else if (S.page === 'extras') body = renderExtrasPage();
  else if (S.page === 'work') body = renderWorkPage();
  else if (S.page === 'result') body = renderResultPage();

  const hideCrumb = S.page === 'work' && (W.style === 'zen' || S.optFocusMode);
  main.innerHTML = (hideCrumb ? '' : `<div class="crumb">657 / On Parmak${crumbMap[S.page] ? ' / ' + crumbMap[S.page] : ''}</div>`) + body;
  if (S.page === 'work') attachWorkHandlers();
}

function setupDialogs() {
  for (const id of ['guideDialog', 'quickSettingsDialog']) {
    const dlg = $(id);
    if (!dlg) continue;
    dlg.addEventListener('close', () => { dlg.returnValue = ''; });
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dlg.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOut = false;
      dlg.addEventListener('pointerdown', (e) => { pressedOut = outside(e); });
      dlg.addEventListener('pointerup', (e) => { if (pressedOut && outside(e)) dlg.close(); });
    }
  }
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.hasAttribute('data-close-pop')) {
    const pop = $('moreMenu');
    if (pop && pop.hidePopover) try { pop.hidePopover(); } catch {}
  }
  if (btn.hasAttribute('data-open-guide')) { populateGuideDialog(); $('guideDialog').showModal(); return; }
  if (btn.hasAttribute('data-open-qs')) { $('qsDialogBody').innerHTML = renderSettingsBody(true); $('quickSettingsDialog').showModal(); return; }
  if (btn.dataset.guideJump) {
    const g = GUIDE_SCREENS.find((x)=>x[0]===Number(btn.dataset.guideJump));
    $('guideDialog').close();
    if (!g) return;
    const t = g[3];
    if (t.go === 'work') {
      S.style = t.style;
      launchWork(t.kind || 'exam', t.kind==='speed'?'speed':'home', `${STYLES.find((x)=>x.id===t.style)?.name} Önizlemesi`, {forceStyle:t.style, noCountdown:true});
    } else if (t.go === 'lesson-work') {
      S.kb = t.kb || 'f'; S.lessonLevel = 0;
      const l = flatLessons()[t.lessonIdx || 0];
      launchWork('lesson', 'lessons-' + S.kb, l.title, {lessonIdx:t.lessonIdx||0, forceStyle:'guide', noCountdown:true});
    } else if (t.go === 'result') {
      W.result = S.records[0]; W.kind = 'exam';
      W.result.examEval = sinavDegerlendir('adalet bakanlığı kanun karar mahkeme dosya', 'adalet bakanlığı kanun karar mahkeme dosya', 60, 180);
      S.page = 'result'; render();
    } else {
      clearInterval(W.timer); clearInterval(W.cdTimer);
      S.page = t.go; render();
    }
    return;
  }

  if (btn.dataset.go) { clearInterval(W.timer); clearInterval(W.cdTimer); S.page = btn.dataset.go; persist(); render(); return; }
  if (btn.dataset.setKb) { S.kb = btn.dataset.setKb; persist(); render(); return; }
  if (btn.dataset.histKb) { S.historyKb = btn.dataset.histKb; persist(); render(); return; }
  if (btn.dataset.setTheme) {
    S.theme = btn.dataset.setTheme; persist(); applyThemeAndVisuals();
    if ($('quickSettingsDialog').open) $('qsDialogBody').innerHTML = renderSettingsBody(true);
    render(); return;
  }
  if (btn.dataset.selectStyle) { S.style = btn.dataset.selectStyle; persist(); render(); return; }
  if (btn.dataset.launchStyle) {
    S.style = btn.dataset.launchStyle; persist();
    launchWork('exam', 'styles', `${STYLES.find((x)=>x.id===S.style)?.name} Çalışması`, {forceStyle:S.style, noCountdown:true});
    return;
  }
  if (btn.dataset.startLesson) {
    const [kb, idxStr] = btn.dataset.startLesson.split(':');
    S.kb = kb; S.lessonLevel = 0;
    const idx = Number(idxStr), l = flatLessons()[idx];
    launchWork('lesson', 'lessons-' + kb, l.title, {lessonIdx:idx, forceStyle:'guide', noCountdown:true});
    return;
  }
  if (btn.dataset.lessonLvl !== undefined) {
    S.lessonLevel = Number(btn.dataset.lessonLvl);
    launchWork('lesson', 'lessons-' + S.kb, flatLessons()[W.lessonIdx].title, {lessonIdx:W.lessonIdx, forceStyle:'guide', noCountdown:true});
    return;
  }
  if (btn.dataset.startExercise !== undefined) {
    S.exerciseIdx = Number(btn.dataset.startExercise);
    launchWork('exercise', 'exercise', 'Klavye egzersizi', {noCountdown:true});
    return;
  }
  if (btn.dataset.pickArchive) {
    const [gid, idxStr] = btn.dataset.pickArchive.split(':');
    S.groupId = gid; S.textIdx = Number(idxStr);
    launchWork('exam', 'archive', getGroup(gid).baslik, {noCountdown:false});
    return;
  }
  if (btn.dataset.downloadGroup) {
    const g = getGroup(btn.dataset.downloadGroup);
    const txt = g.ornekler.map((o)=>`=== ${o.ad} ===\n${o.metin}`).join('\n\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([txt], {type:'text/plain;charset=utf-8'}));
    a.download = `${g.id}-ornek.txt`;
    a.click();
    return;
  }

  const act = btn.dataset.action;
  if (act === 'random-text') {
    const grp = getGroup(S.groupId);
    S.textIdx = (S.textIdx + 1) % Math.max(1, grp.ornekler.length);
    persist(); render();
  } else if (act === 'start-exam') {
    launchWork('exam', S.page === 'exam' ? 'exam' : 'home', getGroup(S.groupId).baslik);
  } else if (act === 'start-speed') {
    launchWork('speed', 'speed', 'Klavye hız testi', {noCountdown:true});
  } else if (act === 'continue-last') {
    const lIdx = S.lastActivity?.lessonIdx || 0;
    S.kb = S.lastActivity?.kb || 'f';
    launchWork('lesson', 'lessons-' + S.kb, flatLessons()[lIdx].title, {lessonIdx:lIdx, forceStyle:'guide', noCountdown:true});
  } else if (act === 'retry-work') {
    launchWork(W.kind, W.back, W.title, {keep:true, lessonIdx:W.lessonIdx, forceStyle:W.style, noCountdown:true});
  } else if (act === 'new-work-text') {
    const grp = getGroup(S.groupId);
    S.textIdx = (S.textIdx + 1) % Math.max(1, grp.ornekler.length);
    launchWork(W.kind, W.back, W.title, {keep:false, lessonIdx:W.lessonIdx, forceStyle:W.style, noCountdown:true});
  } else if (act === 'next-lesson') {
    const next = Math.min(flatLessons().length - 1, W.lessonIdx + 1);
    launchWork('lesson', 'lessons-' + S.kb, flatLessons()[next].title, {lessonIdx:next, forceStyle:'guide', noCountdown:true});
  } else if (act === 'finish-work') {
    finishWork();
  } else if (act === 'export-csv') {
    const rows = ['Tarih,Klavye,Tur,Stil,WPM,RawWPM,Net,Dogruluk,Sure'];
    S.records.forEach((r)=>rows.push(`"${r.date}",${r.kb},${r.kind},${r.style},${r.wpm},${r.rawWpm},${r.netKelime??''},${r.acc??''},${r.sec}`));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.join('\n')], {type:'text/csv;charset=utf-8'}));
    a.download = '657-onparmak-gecmis-ornek.csv';
    a.click();
  } else if (act === 'share-result') {
    const r = W.result || S.records[0];
    const txt = `657 On Parmak · ${kbName(r.kb)} · ${r.wpm} WPM${r.acc!==null?' · %'+r.acc+' doğruluk':''}`;
    if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(()=>{});
    btn.textContent = '✓ Kopyalandı';
  }
});

document.addEventListener('change', (e) => {
  const el = e.target, k = el.dataset.setting;
  if (!k) return;
  if (el.type === 'checkbox') S[k] = el.checked;
  else if (el.type === 'range' || ['textIdx','duration','quoteIdx','fontSize','lineHeight','stageWidth','customDuration','customWordCount'].includes(k)) {
    S[k] = Number(el.value);
  } else {
    S[k] = el.value;
  }
  if (k === 'kurumFilter') {
    const gs = filteredGroups(S.kurumFilter);
    if (gs.length) { S.groupId = gs[0].id; S.textIdx = 0; }
  }
  if (k === 'groupId') S.textIdx = 0;
  persist();
  applyThemeAndVisuals();
  if ($('quickSettingsDialog').open) $('qsDialogBody').innerHTML = renderSettingsBody(true);
  if (S.page !== 'work') render();
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.setting === 'archiveSearch') {
    S.archiveSearch = el.value; render();
    const inp = $('archSearch');
    if (inp) { inp.focus(); inp.setSelectionRange(S.archiveSearch.length, S.archiveSearch.length); }
  } else if (el.dataset.setting === 'fontSize') {
    S.fontSize = Number(el.value); applyThemeAndVisuals();
  }
});

setupDialogs();
render();
</script>
</body>
</html>
"""


def main() -> None:
    archive = build_archive_subset()
    OUT_FILE.parent.mkdir(parents=True, exist_ok=True)
    html = HTML_TEMPLATE.replace(
        "__ARCHIVE_DATA__",
        json.dumps(archive, ensure_ascii=False, separators=(",", ":")),
    )
    OUT_FILE.write_text(html, encoding="utf-8")
    print(f"Generated {OUT_FILE} ({len(html.encode('utf-8'))} bytes, {archive['toplamGrup']} groups)")


if __name__ == "__main__":
    main()
