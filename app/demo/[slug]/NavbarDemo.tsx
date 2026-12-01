"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

export type ItemNavDemo = {
  slug: string;
  nama: string;
  kategori: string;
  demo: string;
  jenis: "template" | "portofolio";
  tautanProduk?: string;
};

function LogoDaysheet() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="logo-asli"
      src="/optimized/logo-daysheet-96.webp"
      srcSet="/optimized/logo-daysheet-96.webp 1x, /optimized/logo-daysheet-192.webp 2x"
      alt="Logo Daysheet"
      width="46"
      height="46"
    />
  );
}

function Panah({ arah = "kiri" }: { arah?: "kiri" | "atas" }) {
  const d = arah === "atas" ? "M5 15 15 5m0 0H7m8 0v8" : "m14 6-6 6 6 6M8 12h11";
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
}

function IkonCari() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export default function NavbarDemo({
  aktif,
  daftarTemplate,
  daftarPortofolio,
}: {
  aktif: ItemNavDemo;
  daftarTemplate: ItemNavDemo[];
  daftarPortofolio: ItemNavDemo[];
}) {
  const [dropdownTerbuka, setDropdownTerbuka] = useState(false);
  const [kataKunci, setKataKunci] = useState("");
  const wadahDropdown = useRef<HTMLDivElement>(null);
  const inputCari = useRef<HTMLInputElement>(null);

  const tutupDropdown = () => {
    setDropdownTerbuka(false);
    setKataKunci("");
  };

  useEffect(() => {
    if (!dropdownTerbuka) return;
    if (window.matchMedia("(pointer: fine)").matches) {
      inputCari.current?.focus();
    }
    const klikLuar = (acara: MouseEvent) => {
      if (wadahDropdown.current && !wadahDropdown.current.contains(acara.target as Node)) {
        setDropdownTerbuka(false);
        setKataKunci("");
      }
    };
    const tekanEscape = (acara: KeyboardEvent) => {
      if (acara.key === "Escape") {
        setDropdownTerbuka(false);
        setKataKunci("");
      }
    };
    const saatWindowBlur = () => {
      setDropdownTerbuka(false);
      setKataKunci("");
    };
    window.addEventListener("mousedown", klikLuar);
    window.addEventListener("keydown", tekanEscape);
    window.addEventListener("blur", saatWindowBlur);
    return () => {
      window.removeEventListener("mousedown", klikLuar);
      window.removeEventListener("keydown", tekanEscape);
      window.removeEventListener("blur", saatWindowBlur);
    };
  }, [dropdownTerbuka]);

  const kueri = kataKunci.trim().toLowerCase();
  const cocok = (item: ItemNavDemo) =>
    !kueri
    || item.nama.toLowerCase().includes(kueri)
    || item.kategori.toLowerCase().includes(kueri);
  const templateTersaring = daftarTemplate.filter(cocok);
  const portofolioTersaring = daftarPortofolio.filter(cocok);
  const adaHasil = templateTersaring.length > 0 || portofolioTersaring.length > 0;

  const tautanUtama = aktif.tautanProduk
    ? {
        href: aktif.tautanProduk,
        label: "Link Produk",
      }
    : {
        href: `https://wa.me/6285117238331?text=${encodeURIComponent(`Halo Daysheet, saya tertarik dengan sistem seperti ${aktif.nama}.`)}`,
        label: "Konsultasi",
      };

  return (
    <header className="navbar-demo">
      <Link className="merek" href="/">
        <LogoDaysheet />
        <strong>Daysheet</strong>
      </Link>

      <div className="pemilih-demo-navbar" ref={wadahDropdown}>
        <button
          type="button"
          className={`pemicu-dropdown-demo ${dropdownTerbuka ? "terbuka" : ""}`}
          aria-haspopup="listbox"
          aria-expanded={dropdownTerbuka}
          aria-label={`Pilih demo template, saat ini ${aktif.nama}`}
          onClick={() => {
            if (dropdownTerbuka) {
              tutupDropdown();
            } else {
              setDropdownTerbuka(true);
            }
          }}
        >
          <span className="teks-dropdown-demo">
            <small>{aktif.jenis === "template" ? "DEMO TEMPLATE" : "DEMO PORTOFOLIO"}</small>
            <strong>{aktif.nama}</strong>
          </span>
          <span className={`panah-dropdown-demo ${dropdownTerbuka ? "putar" : ""}`} aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
          </span>
        </button>

        {dropdownTerbuka && (
          <>
            <div
              className="backdrop-dropdown-demo"
              aria-hidden="true"
              onClick={tutupDropdown}
            />
            <div className="panel-dropdown-demo" role="dialog" aria-label="Cari dan pilih demo Daysheet">
            <div className="cari-dropdown-demo">
              <IkonCari />
              <input
                ref={inputCari}
                type="search"
                value={kataKunci}
                onChange={(acara) => setKataKunci(acara.target.value)}
                placeholder="Cari template atau portofolio..."
                aria-label="Cari demo template"
              />
              {kataKunci && (
                <button
                  type="button"
                  className="hapus-cari-demo"
                  aria-label="Hapus pencarian"
                  onClick={() => {
                    setKataKunci("");
                    inputCari.current?.focus();
                  }}
                >
                  ×
                </button>
              )}
            </div>

            <div className="daftar-hasil-demo" role="listbox" aria-label="Daftar demo Daysheet">
              {!adaHasil ? (
                <p className="kosong-cari-demo">
                  Demo &ldquo;{kataKunci.trim()}&rdquo; tidak ditemukan.
                </p>
              ) : (
                <>
                  {templateTersaring.length > 0 && (
                    <div className="grup-dropdown-demo">
                      <span className="label-grup-demo">Template Siap Pakai</span>
                      {templateTersaring.map((item) => {
                        const sedangAktif = item.slug === aktif.slug;
                        return (
                          <Link
                            key={item.slug}
                            href={item.demo}
                            role="option"
                            aria-selected={sedangAktif}
                            className={`item-dropdown-demo ${sedangAktif ? "aktif" : ""}`}
                            onClick={tutupDropdown}
                          >
                            <span>{item.nama}</span>
                            {sedangAktif && <b aria-hidden="true">✓</b>}
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {portofolioTersaring.length > 0 && (
                    <div className="grup-dropdown-demo">
                      <span className="label-grup-demo">Portofolio Custom Sheet</span>
                      {portofolioTersaring.map((item) => {
                        const sedangAktif = item.slug === aktif.slug;
                        return (
                          <Link
                            key={item.slug}
                            href={item.demo}
                            role="option"
                            aria-selected={sedangAktif}
                            className={`item-dropdown-demo ${sedangAktif ? "aktif" : ""}`}
                            onClick={tutupDropdown}
                          >
                            <span>{item.nama}</span>
                            {sedangAktif && <b aria-hidden="true">✓</b>}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          </>
        )}
      </div>

      <nav className="aksi-navbar-demo" aria-label="Navigasi demo produk">
        <Link className="tombol-kembali-demo" href="/" aria-label="Kembali ke Beranda">
          <Panah arah="kiri" />
          <span>Kembali ke Beranda</span>
        </Link>
        <a
          className="tombol-produk-demo"
          href={tautanUtama.href}
          target="_blank"
          rel="noreferrer"
        >
          <span>{tautanUtama.label}</span>
          <Panah arah="atas" />
        </a>
      </nav>
    </header>
  );
}
