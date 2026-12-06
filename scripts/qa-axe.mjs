// Accessibility: axe-core (WCAG 2.0/2.1/2.2 A + AA rules) on every route × en/ar × light/dark, desktop and mobile.
// Writes qa/axe-report.json (every violation with its nodes) and qa/axe-summary.txt. Exits 1 on any violation.
// Usage: node scripts/qa-axe.mjs [baseUrl]   (default http://localhost:3100)
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { writeFile, mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const routes = ["", "/services", "/services/moroccan-bath", "/services/permanent-makeup", "/spa", "/hair", "/skin", "/brows-lips", "/huffs", "/team", "/branches", "/branches/zamalek", "/reviews", "/book", "/policy", "/does-not-exist"];
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const browser = await chromium.launch(process.env.QA_BROWSER === "chromium" ? {} : { channel: "msedge" });
const results = [];

for (const [width, scheme] of [[1280, "light"], [1280, "dark"], [390, "light"], [390, "dark"]])
  for (const locale of ["en", "ar"]) {
    // Desktop passes run with motion on (scroll-driven states as a visitor first sees them), mobile with reduced motion.
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, reducedMotion: width < 768 ? "reduce" : "no-preference", isMobile: width < 768, hasTouch: width < 768 });
    await ctx.addInitScript(() => { try { sessionStorage.setItem("mc-intro", "1"); } catch {} });
    const page = await ctx.newPage();
    for (const r of routes) {
      await page.goto(`${base}/${locale}${r}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      // Let entrance animations settle: a half-faded hero button is not the colour a visitor reads.
      // Only finite, time-based animations; scroll-driven and infinite ones (marquee) never "finish".
      await page.evaluate(() => Promise.all(document.getAnimations()
        .filter((a) => a.timeline === document.timeline && Number.isFinite(a.effect?.getComputedTiming().endTime))
        .map((a) => a.finished.catch(() => {}))));
      const { violations, incomplete } = await new AxeBuilder({ page }).withTags(tags).analyze();
      results.push({
        url: `/${locale}${r}`, width, scheme,
        violations: violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => ({ target: n.target.join(" "), summary: n.failureSummary })) })),
        incomplete: incomplete.map((v) => ({ id: v.id, nodes: v.nodes.length })),
      });
    }
    await ctx.close();
  }
await browser.close();

const total = results.reduce((n, r) => n + r.violations.length, 0);
const lines = results.map((r) => `${r.violations.length ? "✗" : "✓"} ${String(r.width).padStart(4)} ${r.scheme.padEnd(5)} ${r.url.padEnd(30)} ${r.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length})`).join(", ") || "0 violations"}`);
const needsReview = [...new Set(results.flatMap((r) => r.incomplete.map((i) => i.id)))];
const summary = `axe-core ${tags.join(", ")} (${new Date().toISOString()}), base ${base}\n${results.length} page checks, ${total} violations\n\n${lines.join("\n")}\n\nNeeds manual review (axe "incomplete", e.g. text over images or glass): ${needsReview.join(", ") || "none"}\n`;
await mkdir(new URL("../qa/", import.meta.url), { recursive: true });
await writeFile(new URL("../qa/axe-report.json", import.meta.url), JSON.stringify(results, null, 2));
await writeFile(new URL("../qa/axe-summary.txt", import.meta.url), summary);
console.log(summary.split("\n").filter((l) => !l.startsWith("✓")).join("\n"));
process.exit(total ? 1 : 0);
