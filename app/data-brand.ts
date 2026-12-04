export type BrandKlien = {
  nama: string;
  gambar: string;
  kotak?: boolean;
};

export const brandKlien: readonly BrandKlien[] = [
  { nama: "Bakso Goda", gambar: "/optimized/brand/brand_baksogoda.webp" },
  { nama: "PT Bintang Service Management", gambar: "/optimized/brand/brand_bsm.webp" },
  { nama: "Bulmatchic", gambar: "/optimized/brand/brand_bulmatchic.webp" },
  { nama: "PT Karya Digital Harmoni (Faya Studio)", gambar: "/optimized/brand/brand_fayastudio.webp" },
  { nama: "HSS Apple Store", gambar: "/optimized/brand/brand_hssapple.webp", kotak: true },
  { nama: "iPhone Salatiga", gambar: "/optimized/brand/brand_iphonesalatiga2.webp" },
  { nama: "Kementerian Kelautan dan Perikanan", gambar: "/optimized/brand/brand_kelautan.webp" },
  { nama: "Marola Card", gambar: "/optimized/brand/brand_marolacard.webp" },
  { nama: "PT Paragon Technology and Innovation", gambar: "/optimized/brand/brand_paragon.webp" },
  { nama: "The Pesaren Ubud", gambar: "/optimized/brand/brand_pesaren.webp" },
];
