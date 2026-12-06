// Extracts dominant colours from the logo and the Instagram set with a small k-means.
// Writes assets/brand/extracted-colors.json. Run: pnpm palette
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import { formatHex, oklch } from "culori";

const root = path.resolve(import.meta.dirname, "..");
const sources = {
  logo: [path.join(root, "assets/raw/instagram/_profile-avatar-150.jpg")],
  instagram: fs
    .readdirSync(path.join(root, "assets/raw/instagram"))
    .filter((f) => /^ig-.*\.jpg$/.test(f))
    .map((f) => path.join(root, "assets/raw/instagram", f)),
  huffs: ["product-1000ml.jpg", "product-plainwithbackground.jpg", "product-store.jpg"].map((f) =>
    path.join(root, "assets/raw/huffs", f),
  ),
};

async function pixels(file, size = 48) {
  const { data } = await sharp(file).resize(size, size, { fit: "cover" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = [];
  for (let i = 0; i < data.length; i += 3) out.push([data[i], data[i + 1], data[i + 2]]);
  return out;
}

function kmeans(points, k = 6, iterations = 24) {
  // Deterministic seeding: spread across sorted luminance.
  const sorted = [...points].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  let centers = Array.from({ length: k }, (_, i) => sorted[Math.floor(((i + 0.5) / k) * sorted.length)].slice());
  let assign = new Array(points.length).fill(0);
  for (let it = 0; it < iterations; it++) {
    for (let p = 0; p < points.length; p++) {
      let best = 0, bd = Infinity;
      for (let c = 0; c < k; c++) {
        const d = (points[p][0] - centers[c][0]) ** 2 + (points[p][1] - centers[c][1]) ** 2 + (points[p][2] - centers[c][2]) ** 2;
        if (d < bd) { bd = d; best = c; }
      }
      assign[p] = best;
    }
    const sums = Array.from({ length: k }, () => [0, 0, 0, 0]);
    points.forEach((pt, p) => { const s = sums[assign[p]]; s[0] += pt[0]; s[1] += pt[1]; s[2] += pt[2]; s[3]++; });
    centers = sums.map((s, i) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : centers[i]));
  }
  const counts = new Array(k).fill(0);
  assign.forEach((a) => counts[a]++);
  return centers
    .map((c, i) => {
      const hex = formatHex({ mode: "rgb", r: c[0] / 255, g: c[1] / 255, b: c[2] / 255 });
      const o = oklch(hex);
      return { hex, share: +(counts[i] / points.length).toFixed(3), oklch: `oklch(${(o.l * 100).toFixed(1)}% ${o.c.toFixed(3)} ${(o.h ?? 0).toFixed(1)})` };
    })
    .sort((a, b) => b.share - a.share);
}

const result = { generatedAt: new Date().toISOString(), note: "Dominant colours (k-means). Logo = Instagram avatar, 150px; the only logo file found publicly.", groups: {} };
for (const [group, files] of Object.entries(sources)) {
  const pts = (await Promise.all(files.filter((f) => fs.existsSync(f)).map((f) => pixels(f)))).flat();
  result.groups[group] = kmeans(pts, group === "logo" ? 4 : 6);
}
fs.mkdirSync(path.join(root, "assets/brand"), { recursive: true });
fs.writeFileSync(path.join(root, "assets/brand/extracted-colors.json"), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result.groups, null, 1));
