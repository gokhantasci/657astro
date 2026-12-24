// Üretimde /opt/kickstats/scripts/x-657-feed.mjs olarak durur; kickhex-657-x-feed.service çalıştırır (TimeoutStartSec=300).
import { readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { getXSession } from "@kickstats/db";

const OUT_PATH = "/var/www/657-x-feed/657-x-feed.json";
const SOURCES_URL = "https://api.github.com/repos/gokhantasci/657astro/contents/src/data/x-kaynaklari.json";

async function loadHandles(prev) {
  try {
    const r = await fetch(SOURCES_URL, { headers: { Accept: "application/vnd.github.raw+json", "User-Agent": "kickhex-657-x-feed" }, signal: AbortSignal.timeout(10000) });
    if (r.ok) {
      const list = await r.json();
      if (Array.isArray(list) && list.length) {
        return list.map((x) => String(x.handle || "").replace(/^@/, "").trim()).filter(Boolean);
      }
    }
  } catch {}
  return Object.keys(prev.handles || {});
}

async function main() {
  await mkdir("/var/www/657-x-feed", { recursive: true });
  const prev = await readFile(OUT_PATH, "utf8").then(JSON.parse).catch(() => ({ handles: {} }));
  const handles = await loadHandles(prev);
  if (!handles.length) {
    console.log("No handles configured.");
    return;
  }
  const session = await getXSession();
  if (!session?.authToken || !session?.ct0) {
    console.error("No X session available.");
    process.exit(1);
  }

  const py = `
import json, random, re, sys, time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.firefox.options import Options

inp = json.loads(sys.stdin.read())
session = inp["session"]
handles = inp["handles"]

opts = Options()
opts.page_load_strategy = "eager"
opts.add_argument("-headless")
driver = webdriver.Firefox(options=opts)
driver.set_page_load_timeout(20)
out = {}
# Süre dolarsa toplananlar yine yazılır; sıra her turda karışır ki hep aynı hesap açıkta kalmasın.
bitis = time.time() + 255
random.shuffle(handles)
try:
    driver.get("https://x.com/robots.txt")
    driver.add_cookie({"name": "auth_token", "value": session["authToken"], "domain": ".x.com", "path": "/", "secure": True})
    driver.add_cookie({"name": "ct0", "value": session["ct0"], "domain": ".x.com", "path": "/", "secure": True})
    for handle in handles:
        if time.time() > bitis:
            break
        try:
            driver.get(f"https://x.com/{handle}")
            for _ in range(12):
                time.sleep(0.3)
                if driver.find_elements(By.CSS_SELECTOR, "article a[href*='/status/']"):
                    time.sleep(0.6)
                    break
            ids = []
            seen = set()
            pat = re.compile(rf"/{re.escape(handle)}/status/(\\d{{15,22}})", re.I)
            for a in driver.find_elements(By.CSS_SELECTOR, "article a[href*='/status/']"):
                href = a.get_attribute("href") or ""
                m = pat.search(href)
                if m and m.group(1) not in seen:
                    seen.add(m.group(1))
                    ids.append(m.group(1))
                    if len(ids) >= 5:
                        break
            if ids:
                out[handle] = ids
        except Exception:
            continue
finally:
    driver.quit()
print(json.dumps(out))
`;

  const pyBin = process.env.X_POST_PYTHON || "/opt/kickstats-media/xvenv/bin/python";
  const res = spawnSync(pyBin, ["-c", py], {
    input: JSON.stringify({ session, handles }),
    encoding: "utf8",
    timeout: 285000,
  });
  if (res.status !== 0) {
    console.error(res.stderr);
    process.exit(res.status || 1);
  }
  const fresh = JSON.parse(res.stdout.trim() || "{}");
  const merged = { ...(prev.handles || {}) };
  for (const [handle, ids] of Object.entries(fresh)) {
    const prevIds = Array.isArray(merged[handle]) ? merged[handle] : [];
    const combined = [...new Set([...ids, ...prevIds])].slice(0, 10);
    merged[handle] = combined;
  }
  const payload = { updatedAt: new Date().toISOString(), handles: merged };
  await writeFile(`${OUT_PATH}.tmp`, JSON.stringify(payload, null, 2) + "\n");
  await rename(`${OUT_PATH}.tmp`, OUT_PATH);
  console.log(`Updated ${Object.keys(fresh).length}/${handles.length} X handles.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
