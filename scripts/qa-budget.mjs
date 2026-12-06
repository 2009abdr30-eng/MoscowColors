// JS weight per page: sums the gzip size of every script the HTML loads (what a first visit downloads).
// Usage: node scripts/qa-budget.mjs [baseUrl]   (default http://localhost:3100) → qa/js-budget.txt
import { gzipSync } from "node:zlib";
import { writeFile, mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const pages = ["/en", "/ar", "/en/services/moroccan-bath", "/en/huffs", "/en/book"];
const BUDGET_HOME_KB = 180;
const lines = [];
let fail = false;

for (const p of pages) {
  const html = await (await fetch(base + p)).text();
  // noModule scripts (legacy polyfills) are skipped: modern browsers never download them.
  const srcs = [...new Set([...html.matchAll(/<script([^>]+)>/g)].filter((m) => !/nomodule/i.test(m[1])).map((m) => m[1].match(/src="([^"]+)"/)?.[1]).filter(Boolean))];
  let total = 0;
  for (const s of srcs) {
    const buf = Buffer.from(await (await fetch(new URL(s, base))).arrayBuffer());
    total += gzipSync(buf, { level: 9 }).length;
  }
  const kb = total / 1024;
  const over = (p === "/en" || p === "/ar") && kb > BUDGET_HOME_KB;
  if (over) fail = true;
  lines.push(`${p.padEnd(32)} ${String(srcs.length).padStart(3)} scripts  ${kb.toFixed(1).padStart(7)} KB gzip${over ? `  ✗ over ${BUDGET_HOME_KB} KB` : ""}`);
}

const out = `JS budget (${new Date().toISOString()}), base ${base}\nHome budget: ${BUDGET_HOME_KB} KB gzip\n\n${lines.join("\n")}\n`;
await mkdir(new URL("../qa/", import.meta.url), { recursive: true });
await writeFile(new URL("../qa/js-budget.txt", import.meta.url), out);
console.log(out);
process.exit(fail ? 1 : 0);
