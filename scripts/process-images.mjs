// Processes every image in scripts/images.config.mjs (an entry may set its own `widths`):
//  - auto-orient, strip EXIF/GPS (sharp drops metadata unless asked to keep it)
//  - optional crop / trim, gentle warm grade for mixed-source photos (never faces retouched)
//  - AVIF + WebP at 480/768/1080/1600/2400 (never upscaled past the source)
//  - 20px blur placeholder (base64) and dominant colour
// Outputs to assets/processed/<group>/ and mirrors to public/img/; writes content/images.generated.json.
// Also renders 1200×630 OG cards per page into public/og/.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { images, widths } from "./images.config.mjs";

const root = path.resolve(import.meta.dirname, "..");
const pub = path.join(root, "public/img");
fs.mkdirSync(pub, { recursive: true });
const manifest = {};

// Warm, soft "LUT-like" curve: a touch of lift in the shadows, warmer mids, slightly less saturation.
const grade = (img) => img.linear([1.02, 1.0, 0.965], [4, 2, -1]).modulate({ saturation: 0.94, brightness: 1.01 });

for (const item of images) {
  const srcPath = path.join(root, item.src);
  if (!fs.existsSync(srcPath)) { console.warn(`MISSING ${item.src}`); continue; }
  let base = sharp(srcPath).rotate();
  if (item.crop) base = base.extract(item.crop);
  if (item.trim) base = base.trim({ threshold: 1 });
  const prepared = await base.toBuffer();
  let img = sharp(prepared);
  if (item.grade) img = grade(img);
  const buffer = await img.toBuffer();
  const meta = await sharp(buffer).metadata();
  const outDir = path.join(root, "assets/processed", item.group);
  fs.mkdirSync(outDir, { recursive: true });

  const list = item.widths ?? widths; // small marks (the logo) list their own widths
  const sizes = list.filter((w) => w < meta.width);
  sizes.push(Math.min(meta.width, list.at(-1)));
  const unique = [...new Set(sizes)].sort((a, b) => a - b);
  for (const w of unique) {
    const r = sharp(buffer).resize({ width: w, withoutEnlargement: true });
    const avif = `${item.id}-${w}.avif`, webp = `${item.id}-${w}.webp`;
    // hq: before/after results, where detail (frizz, shine) is the point, get gentler compression.
    await r.clone().avif({ quality: item.hq ? 66 : item.alpha ? 60 : 52, effort: 5 }).toFile(path.join(outDir, avif));
    await r.clone().webp({ quality: item.hq ? 88 : 78, alphaQuality: 90 }).toFile(path.join(outDir, webp));
    fs.copyFileSync(path.join(outDir, avif), path.join(pub, avif));
    fs.copyFileSync(path.join(outDir, webp), path.join(pub, webp));
  }
  const blurBuf = await sharp(buffer).resize(20).webp({ quality: 40 }).toBuffer();
  const { dominant } = await sharp(buffer).stats();
  const hex = "#" + [dominant.r, dominant.g, dominant.b].map((v) => v.toString(16).padStart(2, "0")).join("");
  manifest[item.id] = {
    width: meta.width, height: meta.height, widths: unique, alpha: !!item.alpha,
    blur: `data:image/webp;base64,${blurBuf.toString("base64")}`, color: hex,
    alt: item.alt, post: item.post ?? null, group: item.group,
    ...(item.generated ? { generated: true } : {}),
  };
  console.log(`${item.id.padEnd(20)} ${meta.width}x${meta.height} → ${unique.join(", ")}`);
}
fs.writeFileSync(path.join(root, "content/images.generated.json"), JSON.stringify(manifest, null, 1));

// ---------- OG cards ----------
const og = [
  { slug: "home", title: "Beauty lounge & spa in Zamalek and Sheikh Zayed", eyebrow: "Moscow Colors" },
  { slug: "services", title: "Spa, hair, skin, brows & lips, nails", eyebrow: "Treatments" },
  { slug: "spa", title: "Moroccan bath, massage and Aqua rituals", eyebrow: "Spa & Body" },
  { slug: "hair", title: "Hair treatments, cuts, styling and extensions", eyebrow: "Hair" },
  { slug: "skin", title: "Deep facials, HydraFacial and back cleansing", eyebrow: "Skin" },
  { slug: "brows-lips", title: "Permanent makeup, lashes and removal", eyebrow: "Brows, Lips & Eyes" },
  { slug: "huffs", title: "Professional care for everyday hair", eyebrow: "HUFFS", product: "huffs-cutout-1000" },
  { slug: "team", title: "The specialists our guests ask for by name", eyebrow: "Team" },
  { slug: "branches", title: "Sheikh Zayed and Zamalek", eyebrow: "Branches" },
  { slug: "reviews", title: "In our guests' own words", eyebrow: "Reviews" },
  { slug: "book", title: "Book by phone or WhatsApp", eyebrow: "Book" },
  { slug: "policy", title: "Booking & deposit policy", eyebrow: "Policy" },
];
const ogDir = path.join(root, "public/og");
fs.mkdirSync(ogDir, { recursive: true });
fs.mkdirSync(path.join(root, "assets/processed/og"), { recursive: true });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const wrap = (text, max = 26) => {
  const words = text.split(" "); const lines = [""];
  for (const w of words) { if ((lines.at(-1) + " " + w).trim().length > max) lines.push(w); else lines[lines.length - 1] = (lines.at(-1) + " " + w).trim(); }
  return lines;
};
for (const card of og) {
  const lines = wrap(card.title, card.product ? 20 : 26);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <radialGradient id="a" cx="78%" cy="22%" r="70%"><stop offset="0" stop-color="#E9CFC7"/><stop offset="1" stop-color="#F7F3EE" stop-opacity="0"/></radialGradient>
    <radialGradient id="b" cx="12%" cy="95%" r="60%"><stop offset="0" stop-color="#C9AE85" stop-opacity=".55"/><stop offset="1" stop-color="#F7F3EE" stop-opacity="0"/></radialGradient>
    <radialGradient id="c" cx="55%" cy="110%" r="50%"><stop offset="0" stop-color="#5F8277" stop-opacity=".22"/><stop offset="1" stop-color="#F7F3EE" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#F7F3EE"/><rect width="1200" height="630" fill="url(#a)"/><rect width="1200" height="630" fill="url(#b)"/><rect width="1200" height="630" fill="url(#c)"/>
  <text x="80" y="112" font-family="Georgia, 'Times New Roman', serif" font-size="26" letter-spacing="6" fill="#755E3B">${esc(card.eyebrow.toUpperCase())}</text>
  <line x1="80" y1="140" x2="200" y2="140" stroke="#A78F6C" stroke-width="2"/>
  ${lines.map((l, i) => `<text x="76" y="${250 + i * 84}" font-family="Georgia, 'Times New Roman', serif" font-size="74" letter-spacing="-1.5" fill="#231A1F">${esc(l)}</text>`).join("\n  ")}
  <text x="80" y="560" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="26" fill="#5B4C54">Moscow Colors · Call or WhatsApp +20 112 207 5533</text>
</svg>`;
  let card_ = sharp(Buffer.from(svg));
  if (card.product && manifest[card.product]) {
    const prod = await sharp(path.join(root, images.find((i) => i.id === card.product).src)).trim({ threshold: 1 }).resize({ height: 520 }).toBuffer();
    card_ = sharp(await card_.png().toBuffer()).composite([{ input: prod, left: 860, top: 55 }]);
  }
  const out = path.join(ogDir, `${card.slug}.png`);
  await card_.png({ compressionLevel: 9 }).toFile(out);
  fs.copyFileSync(out, path.join(root, "assets/processed/og", `${card.slug}.png`));
}
console.log(`OG cards: ${og.length}`);
