// Horizontal overflow check: content that is wider than the box clipping it (cut-off text, buttons past a card edge)
// and pages that scroll sideways. Intentional scrollers (rails, marquee, chip rows) and aria-hidden art are skipped.
// Every route × en/ar × 375 / 768 / 1280. Exits 1 on any finding → qa/overflow.txt
// Usage: node scripts/qa-overflow.mjs [baseUrl]   (default http://localhost:3100)
import { chromium } from "playwright";
import { writeFile, mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const routes = ["", "/services", "/services/moroccan-bath", "/services/divine-aqua-therapy", "/services/manicure-pedicure", "/spa", "/hair", "/skin", "/brows-lips", "/huffs", "/team", "/branches", "/branches/sheikh-zayed", "/reviews", "/book", "/policy", "/styleguide", "/does-not-exist"];
const browser = await chromium.launch(process.env.QA_BROWSER === "chromium" ? {} : { channel: "msedge" });
const found = [];

for (const width of [375, 768, 1280])
  for (const locale of ["en", "ar"]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce", isMobile: width < 768, hasTouch: width < 768 });
    await ctx.addInitScript(() => { try { sessionStorage.setItem("mc-intro", "1"); } catch {} });
    const page = await ctx.newPage();
    for (const r of routes) {
      await page.goto(`${base}/${locale}${r}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const issues = await page.evaluate(() => {
        const out = [];
        const doc = document.documentElement;
        if (doc.scrollWidth > doc.clientWidth + 1) out.push(`page scrolls sideways: ${doc.scrollWidth}px > ${doc.clientWidth}px`);
        const label = (e) => `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`;
        const leaves = [...document.querySelectorAll("body *")].filter((e) =>
          (e.matches("img, svg, button, a, input, select, textarea") || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) &&
          !e.closest("[aria-hidden='true'], .sr-only, .skip-link, template, [hidden], dialog:not([open])"));
        for (const e of leaves) {
          const r = e.getBoundingClientRect();
          if (!r.width || !r.height) continue;
          for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
            const cs = getComputedStyle(a);
            if (cs.overflowX === "visible") continue;
            if (cs.overflowX === "auto" || cs.overflowX === "scroll") break; // a scroller: overflow is the point
            const ar = a.getBoundingClientRect();
            const over = Math.max(ar.left - r.left, r.right - ar.right);
            if (over > 1.5) out.push(`${label(e)} "${(e.textContent || e.getAttribute("alt") || "").trim().slice(0, 40)}" overflows ${label(a)} by ${Math.round(over)}px`);
            break;
          }
        }
        return [...new Set(out)];
      });
      for (const i of issues) found.push(`${String(width).padStart(4)} ${locale} /${locale}${r}: ${i}`);
    }
    await ctx.close();
  }
await browser.close();

const report = `Overflow check (${new Date().toISOString()}), base ${base}\n${found.length ? found.join("\n") : "No clipped or overflowing content."}\n`;
await mkdir(new URL("../qa/", import.meta.url), { recursive: true });
await writeFile(new URL("../qa/overflow.txt", import.meta.url), report);
console.log(report);
process.exit(found.length ? 1 : 0);
