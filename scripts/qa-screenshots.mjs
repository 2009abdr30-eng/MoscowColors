// Screenshot matrix → qa/screens/
//   home: 390 / 768 / 1280 / 1600 × light / dark × en / ar (full page)
//   inner pages: 1280 and 390, light, en + ar
//   plus a first-screen shot of the home hero with motion on (after the entrance settles)
// Full-page shots use reduced motion so scroll-driven reveals below the fold are in their resting state.
// Uses the installed Microsoft Edge (Playwright channel "msedge"); set QA_BROWSER=chromium to use Playwright's own build.
// Usage: node scripts/qa-screenshots.mjs [baseUrl]   (default http://localhost:3100)
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const base = process.argv[2] ?? "http://localhost:3100";
const out = new URL("../qa/screens/", import.meta.url);
await mkdir(out, { recursive: true });
const file = (name) => fileURLToPath(new URL(name, out));

const browser = await chromium.launch(process.env.QA_BROWSER === "chromium" ? {} : { channel: "msedge" });
const widths = [390, 768, 1280, 1600];
const inner = ["/services", "/services/moroccan-bath", "/spa", "/huffs", "/team", "/branches", "/branches/zamalek", "/reviews", "/book", "/policy", "/does-not-exist"];
let n = 0;

async function shot({ path, width, scheme = "light", locale = "en", fullPage = true, motion = false, name }) {
  const ctx = await browser.newContext({
    viewport: { width, height: width < 768 ? 844 : 900 },
    deviceScaleFactor: 1,
    colorScheme: scheme,
    reducedMotion: motion ? "no-preference" : "reduce",
    isMobile: width < 768,
    hasTouch: width < 768,
  });
  // Skip the once-per-session intro so it never covers a shot.
  await ctx.addInitScript(() => { try { sessionStorage.setItem("mc-intro", "1"); } catch {} });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(`${base}/${locale}${path}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  if (fullPage) {
    // Walk the page once so lazy images and observers fire, then return to the top.
    await page.evaluate(async () => {
      const step = innerHeight * 0.8;
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); }
      scrollTo(0, 0);
    });
    await page.waitForLoadState("networkidle");
  }
  await page.waitForTimeout(motion ? 1800 : 400);
  await page.screenshot({ path: file(name), fullPage });
  await ctx.close();
  n++;
  if (errors.length) console.warn(`  ${name}: ${errors.length} console error(s): ${errors.slice(0, 3).join(" | ")}`);
}

for (const locale of ["en", "ar"])
  for (const scheme of ["light", "dark"])
    for (const width of widths) await shot({ path: "", width, scheme, locale, name: `home-${locale}-${scheme}-${width}.png` });

for (const locale of ["en", "ar"])
  for (const p of inner)
    for (const width of [1280, 390]) await shot({ path: p, width, locale, name: `${p.slice(1).replace(/\//g, "_")}-${locale}-${width}.png` });

for (const width of [1440, 390]) await shot({ path: "", width, fullPage: false, motion: true, name: `hero-motion-${width}.png` });
await shot({ path: "", width: 1440, fullPage: false, motion: true, scheme: "dark", name: `hero-motion-dark-1440.png` });

await browser.close();
console.log(`qa-screenshots: ${n} screenshots in qa/screens/`);
