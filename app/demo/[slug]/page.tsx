import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { portofolioKustom, produkTemplate } from "../../data-produk";
import NavbarDemo from "./NavbarDemo";
import type { ItemNavDemo } from "./NavbarDemo";

type PropertiHalaman = { params: Promise<{ slug: string }> };

function urlUntukIframe(url: string) {
  const urlBersih = url.trim().replace(/,+$/, "");
  if (!urlBersih) return "";
  const alamat = new URL(urlBersih);
  if (alamat.hostname === "datastudio.google.com" || alamat.hostname === "lookerstudio.google.com") {
    alamat.hostname = "lookerstudio.google.com";
    if (!alamat.pathname.startsWith("/embed/")) alamat.pathname = `/embed${alamat.pathname}`;
    return alamat.toString();
  }
  alamat.searchParams.set("rm", "minimal");
  alamat.searchParams.set("widget", "true");
  return alamat.toString();
}

const daftarDemo = [...produkTemplate, ...portofolioKustom];

const daftarTemplateDemo: ItemNavDemo[] = produkTemplate
  .filter((item) => Boolean(item.demoSheet && item.slug))
  .map((item) => ({
    slug: item.slug,
    nama: item.nama,
    kategori: item.kategori,
    demo: `/demo/${encodeURIComponent(item.slug)}`,
    jenis: "template",
    tautanProduk: item.tautan && item.tautan !== "#" ? item.tautan : undefined,
  }));

const daftarPortofolioDemo: ItemNavDemo[] = portofolioKustom
  .filter((item) => Boolean(item.demoSheet && item.slug))
  .map((item) => ({
    slug: item.slug!,
    nama: item.nama,
    kategori: item.kategori,
    demo: `/demo/${encodeURIComponent(item.slug!)}`,
    jenis: "portofolio",
  }));

function cariDemoBySlug(slug: string) {
  let slugTerdekode = slug;
  try {
    slugTerdekode = decodeURIComponent(slug);
  } catch {
    slugTerdekode = slug;
  }
  return daftarDemo.find(
    (item) => Boolean(item.demoSheet) && (item.slug === slug || item.slug === slugTerdekode),
  );
}

export function generateStaticParams() {
  return daftarDemo.filter((item) => item.demoSheet && item.slug).map((item) => ({ slug: item.slug! }));
}

export async function generateMetadata({ params }: PropertiHalaman): Promise<Metadata> {
  const { slug } = await params;
  const produk = cariDemoBySlug(slug);
  const judul = produk ? `Demo ${produk.nama} — Daysheet` : "Demo Produk — Daysheet";
  const deskripsi = produk
    ? `${produk.deskripsi} Coba langsung interactive demo spreadsheet di Daysheet.`
    : "Interactive demo sistem spreadsheet Daysheet.";

  return {
    title: judul,
    description: deskripsi,
    alternates: {
      canonical: `/demo/${encodeURIComponent(produk?.slug ?? slug)}`,
    },
    openGraph: {
      title: judul,
      description: deskripsi,
      url: `https://daysheet.id/demo/${encodeURIComponent(produk?.slug ?? slug)}`,
      siteName: "Daysheet",
      locale: "id_ID",
      type: "website",
      images: produk?.gambar ? [{ url: produk.gambar }] : [{ url: "/Financev3.png" }],
    },
    twitter: {
      card: "summary_large_image",
      title: judul,
      description: deskripsi,
      images: produk?.gambar ? [produk.gambar] : ["/Financev3.png"],
    },
  };
}

export default async function HalamanDemo({ params }: PropertiHalaman) {
  const { slug } = await params;
  const produk = cariDemoBySlug(slug);
  if (!produk || !produk.demoSheet || !produk.slug) notFound();

  const sumberIframe = urlUntukIframe(produk.demoSheet);
  const itemAktif: ItemNavDemo =
    daftarTemplateDemo.find((item) => item.slug === produk.slug)
    ?? daftarPortofolioDemo.find((item) => item.slug === produk.slug)
    ?? {
      slug: produk.slug,
      nama: produk.nama,
      kategori: produk.kategori,
      demo: `/demo/${encodeURIComponent(produk.slug)}`,
      jenis: "tautan" in produk ? "template" : "portofolio",
      tautanProduk: "tautan" in produk && produk.tautan !== "#" ? produk.tautan : undefined,
    };

  return (
    <main className="halaman-demo">
      <NavbarDemo
        aktif={itemAktif}
        daftarTemplate={daftarTemplateDemo}
        daftarPortofolio={daftarPortofolioDemo}
      />
      <section className="area-iframe-demo" aria-label={`Demo ${produk.nama}`}>
        <iframe src={sumberIframe} title={`Demo ${produk.nama} dari Daysheet`} allow="clipboard-read; clipboard-write; fullscreen" loading="eager" />
      </section>
    </main>
  );
}
