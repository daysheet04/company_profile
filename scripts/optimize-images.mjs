import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const publicDir = path.join(root, "public");
const outputDir = path.join(publicDir, "optimized");
const brandDir = path.join(publicDir, "brand");
const brandOutputDir = path.join(outputDir, "brand");

const images = [
  { file: "hero-chaos-spreadsheet.png", widths: [380, 480, 640, 720, 960, 1280], quality: 78 },
  { file: "gambarhome.png", widths: [320, 480, 640, 720, 960], quality: 82 },
  { file: "Financev3.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "f&b.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "produk1.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "kementrian1.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "pas.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "nadya.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "forbitask.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "proyek.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "simple.png", widths: [320, 480, 640, 720, 960], quality: 84 },
  { file: "logo-daysheet.png", widths: [96, 192], quality: 90 },
];

await mkdir(outputDir, { recursive: true });

for (const image of images) {
  const input = path.join(publicDir, image.file);
  const base = path.parse(image.file).name;

  for (const width of image.widths) {
    const output = path.join(outputDir, `${base}-${width}.webp`);
    await sharp(input)
      .resize({ width, withoutEnlargement: false })
      .webp({ quality: image.quality, effort: 5, smartSubsample: true })
      .toFile(output);
  }
}

await sharp(path.join(publicDir, "logo-daysheet.png"))
  .resize({ width: 192 })
  .png({ compressionLevel: 9, palette: true })
  .toFile(path.join(outputDir, "logo-daysheet-192.png"));

await mkdir(brandOutputDir, { recursive: true });

// Hapus latar putih solid pada logo tertentu agar menyatu bersih tanpa kartu di latar section
const logoHapusPutihLuar = new Set(["brand_baksogoda"]);
const logoHapusPutihGlobal = new Set(["brand_fayastudio", "brand_marolacard"]);

async function prosesLogoBrand(input, base, output) {
  let gambar = sharp(input);
  if (base === "brand_marolacard") {
    const meta = await gambar.metadata();
    if (meta.width && meta.height && meta.width > 12 && meta.height > 12) {
      gambar = gambar.extract({ left: 4, top: 4, width: meta.width - 8, height: meta.height - 8 });
    }
  }

  if (logoHapusPutihLuar.has(base)) {
    const { data, info } = await gambar
      .resize({ width: 280, height: 140, fit: "inside", withoutEnlargement: true })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width: w, height: h } = info;
    const visited = new Uint8Array(w * h);
    const isBg = new Uint8Array(w * h);
    const q = new Int32Array(w * h);
    let head = 0;
    let tail = 0;
    const soft = 200;
    const tol = 236;

    const dekatPutih = (idx) => {
      const o = idx * 4;
      const min = Math.min(data[o], data[o + 1], data[o + 2]);
      const max = Math.max(data[o], data[o + 1], data[o + 2]);
      return min >= soft && max - min <= 28;
    };
    const push = (x, y) => {
      const idx = y * w + x;
      if (!visited[idx] && dekatPutih(idx)) {
        visited[idx] = 1;
        isBg[idx] = 1;
        q[tail++] = idx;
      }
    };
    for (let x = 0; x < w; x++) {
      push(x, 0);
      push(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      push(0, y);
      push(w - 1, y);
    }
    while (head < tail) {
      const idx = q[head++];
      const x = idx % w;
      const y = (idx / w) | 0;
      if (x > 0) push(x - 1, y);
      if (x + 1 < w) push(x + 1, y);
      if (y > 0) push(x, y - 1);
      if (y + 1 < h) push(x, y + 1);
    }
    for (let i = 0; i < w * h; i++) {
      if (!isBg[i]) continue;
      const o = i * 4;
      const min = Math.min(data[o], data[o + 1], data[o + 2]);
      data[o + 3] = min >= tol ? 0 : Math.round(Math.max(0, Math.min(255, ((tol - min) / (tol - soft)) * 255)));
    }
    await sharp(data, { raw: { width: w, height: h, channels: 4 } })
      .trim()
      .webp({ quality: 90, alphaQuality: 100, effort: 5 })
      .toFile(output);
    return;
  }

  if (logoHapusPutihGlobal.has(base)) {
    const { data, info } = await gambar
      .resize({ width: 280, height: 140, fit: "inside", withoutEnlargement: true })
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const soft = base === "brand_marolacard" ? 180 : 185;
    const tol = base === "brand_marolacard" ? 232 : 238;
    for (let i = 0; i < info.width * info.height; i++) {
      const o = i * 4;
      const min = Math.min(data[o], data[o + 1], data[o + 2]);
      const max = Math.max(data[o], data[o + 1], data[o + 2]);
      if (max - min <= 26 && min >= soft) {
        data[o + 3] = min >= tol ? 0 : Math.round(Math.max(0, Math.min(255, ((tol - min) / (tol - soft)) * 255)));
      }
    }
    await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
      .trim()
      .webp({ quality: 90, alphaQuality: 100, effort: 5 })
      .toFile(output);
    return;
  }

  const meta = await gambar.metadata();
  if (meta.hasAlpha) {
    gambar = gambar.trim();
  }
  await gambar
    .resize({ width: 280, height: 140, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 98, effort: 5 })
    .toFile(output);
}

const brandFiles = (await readdir(brandDir)).filter((name) => /\.(?:png|jpe?g)$/i.test(name));
for (const file of brandFiles) {
  const input = path.join(brandDir, file);
  const base = path.parse(file).name;
  await prosesLogoBrand(input, base, path.join(brandOutputDir, `${base}.webp`));
}

console.log(`Generated ${images.reduce((total, image) => total + image.widths.length, 1) + brandFiles.length} optimized images in ${outputDir}`);
