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
const brandFiles = (await readdir(brandDir)).filter((name) => /\.(?:png|jpe?g)$/i.test(name));
for (const file of brandFiles) {
  const input = path.join(brandDir, file);
  const base = path.parse(file).name;
  await sharp(input)
    .resize({ width: 280, height: 140, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 95, effort: 5 })
    .toFile(path.join(brandOutputDir, `${base}.webp`));
}

console.log(`Generated ${images.reduce((total, image) => total + image.widths.length, 1) + brandFiles.length} optimized images in ${outputDir}`);
