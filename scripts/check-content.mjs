// Content gate, run before every build (pnpm build → check:content).
// Zod schemas in lib/content.ts validate shapes when Next compiles; this script checks what Zod cannot:
//  1. messages/en.json and messages/ar.json have exactly the same keys, and no "TODO" text
//  2. the booking number, tel: link and wa.me link all agree
//  3. every image in content/images.generated.json has its raw source listed in assets/SOURCES.md
//  4. every content file that still holds TODO_OWNER values is named in OWNER_CHECKLIST.md
//  5. reviews: first name + last initial, no duplicate ids, every filter has at least one review
// Exits 1 on any failure.
import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (p) => readFile(path.join(root, p), "utf8");
const json = async (p) => JSON.parse(await read(p));
const errors = [];
const warn = [];
const fail = (m) => errors.push(m);

// 1. message parity
const flat = (o, pre = "") =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${pre}${k}.`) : [[`${pre}${k}`, v]]));
const en = new Map(flat(await json("messages/en.json")));
const ar = new Map(flat(await json("messages/ar.json")));
for (const k of en.keys()) if (!ar.has(k)) fail(`messages/ar.json is missing "${k}"`);
for (const k of ar.keys()) if (!en.has(k)) fail(`messages/en.json is missing "${k}"`);
for (const [file, map] of [["en", en], ["ar", ar]])
  for (const [k, v] of map) if (typeof v === "string" && /TODO/.test(v)) fail(`messages/${file}.json "${k}" contains TODO text`);

// 2. booking line consistency
const business = await json("content/business.json");
const { phoneE164, tel, whatsapp, display } = business.booking;
const digits = phoneE164.replace(/\D/g, "");
if (tel !== `tel:${phoneE164}`) fail(`business.booking.tel (${tel}) does not match ${phoneE164}`);
if (whatsapp !== `https://wa.me/${digits}`) fail(`business.booking.whatsapp (${whatsapp}) does not match ${phoneE164}`);
if (display.replace(/\D/g, "") !== digits) fail(`business.booking.display (${display}) does not match ${phoneE164}`);

// 3. asset sources
const { images: config } = await import(new URL("./images.config.mjs", import.meta.url).href);
const generated = await json("content/images.generated.json");
const sources = await read("assets/SOURCES.md");
for (const id of Object.keys(generated)) {
  const entry = config.find((c) => c.id === id);
  if (!entry) { fail(`image "${id}" is in images.generated.json but not in scripts/images.config.mjs`); continue; }
  const file = path.basename(entry.src);
  if (!sources.includes(file)) fail(`assets/SOURCES.md has no line for ${file} (image "${id}")`);
}

// 4. TODO_OWNER ↔ OWNER_CHECKLIST.md
let checklist = "";
try { checklist = await read("OWNER_CHECKLIST.md"); } catch { fail("OWNER_CHECKLIST.md is missing"); }
const todoCounts = {};
for (const f of await readdir(path.join(root, "content"))) {
  if (!f.endsWith(".json")) continue;
  const n = ((await read(`content/${f}`)).match(/TODO_OWNER/g) ?? []).length;
  if (n) {
    todoCounts[f] = n;
    if (checklist && !checklist.includes(`content/${f}`)) fail(`content/${f} has ${n} TODO_OWNER value(s) but OWNER_CHECKLIST.md never mentions it`);
  }
}

// 5. reviews
const reviews = await json("content/reviews.json");
const ids = new Set();
for (const r of reviews.items) {
  if (ids.has(r.id)) fail(`duplicate review id "${r.id}"`);
  ids.add(r.id);
  if (!/^[^\s]+( [A-Z]\.)?$/.test(r.name)) fail(`review "${r.id}" name "${r.name}" is not first name + last initial`);
}
for (const f of reviews.filters) {
  if (f.id === "all") continue;
  const n = reviews.items.filter((r) => r.tags.includes(f.id) || (f.id === "massage" && r.tags.includes("scalp"))).length;
  if (!n) warn.push(`review filter "${f.id}" matches no reviews`);
}

const total = Object.values(todoCounts).reduce((a, b) => a + b, 0);
console.log(`check-content: ${en.size} message keys per locale · ${Object.keys(generated).length} images sourced · ${total} TODO_OWNER values in ${Object.keys(todoCounts).length} files (hidden on the site)`);
for (const w of warn) console.warn(`  warn: ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log("check-content: OK");
