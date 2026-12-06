// Links: crawls every page in the sitemap (en + ar) and checks
//  - every internal link and asset answers 200 (no 404s, no redirects to a missing page)
//  - every tel: link is the official booking line (the HUFFS product-orders line is allowed on the HUFFS page only), every WhatsApp link is wa.me/<official number> (with an optional ?text=)
//  - every target="_blank" link has rel="noopener"
//  - with --external: every outside link answers (HEAD, falling back to GET; 403/429 from bot-walled sites is reported, not failed)
// Writes qa/links.txt. Exits 1 on any failure.
// Usage: node scripts/qa-links.mjs [baseUrl] [--external]   (default http://localhost:3100)
import { readFile, writeFile, mkdir } from "node:fs/promises";

const args = process.argv.slice(2);
const external = args.includes("--external");
const base = args.find((a) => !a.startsWith("--")) ?? "http://localhost:3100";
const business = JSON.parse(await readFile(new URL("../content/business.json", import.meta.url), "utf8"));
const { tel, whatsapp } = business.booking;
const huffsTel = JSON.parse(await readFile(new URL("../content/huffs.json", import.meta.url), "utf8")).contact?.tel;

const fail = [];
const note = [];
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const siteOrigin = sitemap.match(/<loc>(https?:\/\/[^/<]+)/)?.[1];
const pages = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))];
const internal = new Map(); // path → first page that links it
const outside = new Map();
let anchors = 0;

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
for (const p of pages) {
  const res = await fetch(base + p);
  if (res.status !== 200) { fail.push(`${p}: page answers ${res.status}`); continue; }
  const html = await res.text();
  for (const m of html.matchAll(/<a\s([^>]*)>/g)) {
    anchors++;
    const attrs = m[1];
    const href = decode(attrs.match(/href="([^"]*)"/)?.[1] ?? "");
    if (!href) { fail.push(`${p}: <a> without href`); continue; }
    if (/target="_blank"/.test(attrs) && !/rel="[^"]*noopener/.test(attrs)) fail.push(`${p}: ${href} opens a new tab without rel="noopener"`);
    if (href.startsWith("tel:")) { if (href !== tel && !(href === huffsTel && p.endsWith("/huffs"))) fail.push(`${p}: tel link ${href} is not the official line ${tel}`); continue; }
    if (/wa\.me|whatsapp\.com/.test(href)) {
      const u = new URL(href);
      if (`${u.origin}${u.pathname}` !== whatsapp) fail.push(`${p}: WhatsApp link ${href} is not ${whatsapp}`);
      if ([...u.searchParams.keys()].some((k) => k !== "text")) fail.push(`${p}: WhatsApp link ${href} has parameters other than text`);
      continue;
    }
    if (href.startsWith("mailto:") || href.startsWith("#")) continue;
    const u = new URL(href, base + p);
    if (u.origin === base || u.origin === siteOrigin) { const k = u.pathname; if (!internal.has(k)) internal.set(k, p); }
    else if (!outside.has(u.href)) outside.set(u.href, p);
  }
  for (const m of html.matchAll(/<(?:img|source)\s[^>]*?(?:src|srcset)="([^"]+)"/g))
    for (const part of m[1].split(",")) {
      const src = decode(part.trim().split(/\s+/)[0]);
      if (src.startsWith("/") && !internal.has(src.split("?")[0])) internal.set(src.split("?")[0], p);
    }
}

for (const [path, from] of internal) {
  const res = await fetch(base + path, { redirect: "manual" });
  if (res.status >= 300 && res.status < 400) {
    const to = res.headers.get("location");
    const final = await fetch(new URL(to, base + path));
    if (final.status !== 200) fail.push(`${path} (linked from ${from}) redirects to ${to}, which answers ${final.status}`);
  } else if (res.status !== 200) fail.push(`${path} (linked from ${from}) answers ${res.status}`);
}

if (external)
  for (const [href, from] of outside) {
    try {
      let res = await fetch(href, { method: "HEAD", redirect: "follow", signal: AbortSignal.timeout(15000) });
      if (res.status === 405 || res.status === 404) res = await fetch(href, { redirect: "follow", signal: AbortSignal.timeout(15000) });
      if ([401, 403, 429, 999].includes(res.status)) note.push(`${href}: ${res.status} (the site blocks automated checks; open it by hand)`);
      else if (res.status >= 400) fail.push(`${href} (linked from ${from}) answers ${res.status}`);
    } catch (e) { note.push(`${href}: no answer (${e.name}); open it by hand`); }
  }

const report = [
  `Link check (${new Date().toISOString()}), base ${base}`,
  `${pages.length} pages · ${anchors} links · ${internal.size} internal URLs checked · ${outside.size} external URLs ${external ? "checked" : "listed (run with --external to check them)"}`,
  `Official line: ${tel} · WhatsApp: ${whatsapp}`,
  "",
  fail.length ? `FAILURES\n${fail.map((f) => `  ✗ ${f}`).join("\n")}` : "No failures.",
  note.length ? `\nNOTES\n${note.map((n) => `  · ${n}`).join("\n")}` : "",
  `\nExternal links\n${[...outside.keys()].sort().map((h) => `  ${h}`).join("\n")}`,
].join("\n");
await mkdir(new URL("../qa/", import.meta.url), { recursive: true });
await writeFile(new URL("../qa/links.txt", import.meta.url), report + "\n");
console.log(report.split("\nExternal links")[0]);
process.exit(fail.length ? 1 : 0);
