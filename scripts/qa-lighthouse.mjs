// Lighthouse (mobile, simulated slow 4G + 4× CPU) on the key pages, plus the home page on the desktop preset.
// Each page runs 3 times (LH_RUNS to change) and the median run by performance score is kept: single runs vary by ±5.
// Uses the installed Microsoft Edge (set CHROME_PATH to use another Chromium). Writes qa/lighthouse/<name>.report.html|json
// and qa/lighthouse/summary.txt. Exits 1 if a median run scores under 95 in any category, or LCP ≥ 2.0 s / CLS ≥ 0.05.
// Usage: node scripts/qa-lighthouse.mjs [baseUrl]   (default http://localhost:3100)
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const base = process.argv[2] ?? "http://localhost:3100";
const RUNS = Number(process.env.LH_RUNS ?? 3);
const edge = ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
const chromePath = process.env.CHROME_PATH ?? edge;
const cli = fileURLToPath(new URL("../node_modules/lighthouse/cli/index.js", import.meta.url));
const outDir = new URL("../qa/lighthouse/", import.meta.url);
await mkdir(outDir, { recursive: true });

const pages = [
  ["home-en-mobile", "/en"], ["home-ar-mobile", "/ar"], ["service-en-mobile", "/en/services/moroccan-bath"],
  ["huffs-en-mobile", "/en/huffs"], ["book-ar-mobile", "/ar/book"], ["home-en-desktop", "/en", "desktop"],
];
const rows = [];
let fail = false;

for (const [name, path, preset] of pages) {
  const out = fileURLToPath(new URL(name, outDir));
  const tries = [];
  for (let k = 0; k < RUNS; k++) {
    const r = spawnSync(process.execPath, [cli, base + path, "--quiet", "--output=json", "--output=html", `--output-path=${out}`,
      // The browser speaks the page's language, as a visitor's would: an English-UI Edge runs its translator's
      // language detection on Arabic pages (~300 ms of main thread that belongs to the browser, not the site).
      "--only-categories=performance,accessibility,best-practices,seo", `--chrome-flags=--headless=new --no-first-run --lang=${path.startsWith("/ar") ? "ar" : "en"}`,
      ...(preset ? [`--preset=${preset}`] : [])], { env: { ...process.env, CHROME_PATH: chromePath }, encoding: "utf8" });
    if (r.status !== 0) { rows.push(`✗ ${name.padEnd(18)} lighthouse failed: ${(r.stderr || "").split("\n").slice(-3).join(" ")}`); fail = true; break; }
    const json = await readFile(`${out}.report.json`, "utf8");
    tries.push({ json, html: await readFile(`${out}.report.html`, "utf8"), lhr: JSON.parse(json) });
  }
  if (!tries.length) continue;
  tries.sort((x, y) => x.lhr.categories.performance.score - y.lhr.categories.performance.score);
  const mid = tries[Math.floor(tries.length / 2)];
  await writeFile(`${out}.report.json`, mid.json);
  await writeFile(`${out}.report.html`, mid.html);

  const s = Object.fromEntries(Object.entries(mid.lhr.categories).map(([k, c]) => [k, Math.round(c.score * 100)]));
  const a = mid.lhr.audits;
  const lcp = a["largest-contentful-paint"].numericValue / 1000, cls = a["cumulative-layout-shift"].numericValue, tbt = a["total-blocking-time"].numericValue;
  const bad = Object.values(s).some((v) => v < 95) || lcp >= 2 || cls >= 0.05;
  if (bad) fail = true;
  const perfs = tries.map((x) => Math.round(x.lhr.categories.performance.score * 100)).join(", ");
  rows.push(`${bad ? "✗" : "✓"} ${name.padEnd(18)} perf ${s.performance}  a11y ${s.accessibility}  best ${s["best-practices"]}  seo ${s.seo}   LCP ${lcp.toFixed(2)} s  CLS ${cls.toFixed(3)}  TBT ${Math.round(tbt)} ms   (perf runs: ${perfs})`);
}

const version = JSON.parse(await readFile(new URL("../node_modules/lighthouse/package.json", import.meta.url), "utf8")).version;
const summary = `Lighthouse ${version} (${new Date().toISOString()}), base ${base}, browser ${chromePath}
Median of ${RUNS} runs per page, browser language = page language. Targets: every category ≥ 95, LCP < 2.0 s, CLS < 0.05.
Lab values on a local production build; INP needs field data (TBT stands in for it here).

${rows.join("\n")}
`;
await writeFile(new URL("summary.txt", outDir), summary);
console.log(summary);
process.exit(fail ? 1 : 0);
