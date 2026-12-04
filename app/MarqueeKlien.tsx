"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { brandKlien } from "./data-brand";

const KECEPATAN_MARQUEE_PX_PER_DETIK = 52;

export default function MarqueeKlien() {
  const bungkusRef = useRef<HTMLDivElement>(null);
  const wadahRef = useRef<HTMLDivElement>(null);
  const jalurRef = useRef<HTMLDivElement>(null);
  const setUtamaRef = useRef<HTMLDivElement>(null);

  const [sedangSeret, setSedangSeret] = useState(false);
  const [dijeda, setDijeda] = useState(false);
  const [diViewport, setDiViewport] = useState(false);
  const [brandAktif, setBrandAktif] = useState<string | null>(null);

  const dijedaRef = useRef(false);
  const sedangSeretRef = useRef(false);
  const frameIdRef = useRef(0);
  const posisiRef = useRef(0);
  const lebarSetRef = useRef(0);
  const baruSentuhRef = useRef(false);
  const abaikanKlikRef = useRef(false);
  const timerSentuhRef = useRef(0);
  const timerAbaikanKlikRef = useRef(0);
  const dragRef = useRef<{
    aktif: boolean;
    pointerId: number | null;
    tipe: string;
    awalX: number;
    awalY: number;
    awalPosisi: number;
    sudahGeser: boolean;
  }>({
    aktif: false,
    pointerId: null,
    tipe: "mouse",
    awalX: 0,
    awalY: 0,
    awalPosisi: 0,
    sudahGeser: false,
  });

  const terapkanPosisi = useCallback((posisiBaru: number) => {
    const lebarSet = lebarSetRef.current;
    const posisi = lebarSet > 0
      ? ((posisiBaru % lebarSet) + lebarSet) % lebarSet
      : 0;
    posisiRef.current = posisi;
    const jalur = jalurRef.current;
    if (jalur) {
      jalur.style.transform = `translate3d(${-posisi}px, 0, 0)`;
    }
  }, []);

  const hentikanLoop = useCallback(() => {
    if (frameIdRef.current !== 0) {
      window.cancelAnimationFrame(frameIdRef.current);
      frameIdRef.current = 0;
    }
  }, []);

  const jedaMarquee = useCallback(() => {
    dijedaRef.current = true;
    hentikanLoop();
    setDijeda(true);
  }, [hentikanLoop]);

  const lanjutkanMarquee = useCallback(() => {
    dijedaRef.current = false;
    setDijeda(false);
    setBrandAktif(null);
  }, []);

  // Ukur lebar 1 set di luar loop animasi (tanpa forced reflow di tiap frame)
  useEffect(() => {
    const setUtama = setUtamaRef.current;
    if (!setUtama) return;

    const perbaruiUkuran = () => {
      const lebar = setUtama.getBoundingClientRect().width;
      if (lebar > 0) {
        lebarSetRef.current = lebar;
        terapkanPosisi(posisiRef.current);
      }
    };

    perbaruiUkuran();
    if (typeof ResizeObserver === "undefined") return;
    const pengamat = new ResizeObserver(perbaruiUkuran);
    pengamat.observe(setUtama);
    return () => pengamat.disconnect();
  }, [terapkanPosisi]);

  // Hanya jalankan animasi saat section dekat/di dalam viewport agar hemat CPU & GPU
  useEffect(() => {
    const bungkus = bungkusRef.current;
    if (!bungkus || typeof IntersectionObserver === "undefined") return;

    const pengamat = new IntersectionObserver(
      (entri) => {
        const terlihat = entri[0]?.isIntersecting ?? false;
        setDiViewport(terlihat);
      },
      { rootMargin: "240px 0px" },
    );
    pengamat.observe(bungkus);
    return () => pengamat.disconnect();
  }, []);

  // Animasi sub-pixel halus via GPU translate3d — bebas patah-patah di 60Hz/120Hz/144Hz
  useEffect(() => {
    dijedaRef.current = dijeda;
    sedangSeretRef.current = sedangSeret;

    if (dijeda || sedangSeret || !diViewport) {
      hentikanLoop();
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let masihAktif = true;
    let waktuSebelumnya = performance.now();

    const jalan = (waktuKini: number) => {
      if (!masihAktif || dijedaRef.current || sedangSeretRef.current) {
        frameIdRef.current = 0;
        return;
      }

      const deltaDetik = Math.min((waktuKini - waktuSebelumnya) / 1000, 0.05);
      waktuSebelumnya = waktuKini;

      if (lebarSetRef.current > 0 && deltaDetik > 0) {
        terapkanPosisi(posisiRef.current + KECEPATAN_MARQUEE_PX_PER_DETIK * deltaDetik);
      }

      frameIdRef.current = window.requestAnimationFrame(jalan);
    };

    frameIdRef.current = window.requestAnimationFrame(jalan);
    return () => {
      masihAktif = false;
      hentikanLoop();
    };
  }, [dijeda, sedangSeret, diViewport, terapkanPosisi, hentikanLoop]);

  // Geser trackpad 2 jari secara horizontal dengan GPU translate3d
  useEffect(() => {
    const wadah = wadahRef.current;
    if (!wadah) return;

    const saatWheel = (acara: WheelEvent) => {
      if (Math.abs(acara.deltaX) > Math.abs(acara.deltaY) && Math.abs(acara.deltaX) > 0) {
        acara.preventDefault();
        jedaMarquee();
        terapkanPosisi(posisiRef.current + acara.deltaX);
      }
    };

    wadah.addEventListener("wheel", saatWheel, { passive: false });
    return () => wadah.removeEventListener("wheel", saatWheel);
  }, [jedaMarquee, terapkanPosisi]);

  // Listener global drag (mouse & sentuh) agar geser kiri/kanan bebas tanpa batas dan tidak macet
  useEffect(() => {
    const akhiriSeret = (clientX?: number, clientY?: number) => {
      if (!dragRef.current.aktif) return;
      const pernahGeser = dragRef.current.sudahGeser;
      const tipe = dragRef.current.tipe;
      dragRef.current.aktif = false;
      dragRef.current.pointerId = null;
      dragRef.current.sudahGeser = false;

      if (sedangSeretRef.current) {
        sedangSeretRef.current = false;
        setSedangSeret(false);
      }

      if (pernahGeser) {
        abaikanKlikRef.current = true;
        window.clearTimeout(timerAbaikanKlikRef.current);
        timerAbaikanKlikRef.current = window.setTimeout(() => {
          abaikanKlikRef.current = false;
        }, 120);

        if (tipe === "mouse") {
          const bungkus = bungkusRef.current;
          if (bungkus && typeof clientX === "number" && typeof clientY === "number") {
            const batas = bungkus.getBoundingClientRect();
            const diLuar = clientX < batas.left
              || clientX > batas.right
              || clientY < batas.top
              || clientY > batas.bottom;
            if (diLuar) {
              lanjutkanMarquee();
            }
          }
        }
      }
    };

    const saatWindowPointerMove = (acara: PointerEvent) => {
      if (!dragRef.current.aktif || dragRef.current.pointerId !== acara.pointerId) return;
      if (dragRef.current.tipe === "mouse" && (acara.buttons & 1) === 0) {
        akhiriSeret(acara.clientX, acara.clientY);
        return;
      }

      const selisihX = acara.clientX - dragRef.current.awalX;
      const selisihY = acara.clientY - dragRef.current.awalY;

      if (!dragRef.current.sudahGeser) {
        if (dragRef.current.tipe !== "mouse" && Math.abs(selisihY) > Math.abs(selisihX) && Math.abs(selisihY) >= 8) {
          dragRef.current.aktif = false;
          dragRef.current.pointerId = null;
          return;
        }
        if (Math.abs(selisihX) < 5) return;
        dragRef.current.sudahGeser = true;
        sedangSeretRef.current = true;
        setSedangSeret(true);
      }

      terapkanPosisi(dragRef.current.awalPosisi - selisihX);
    };

    const saatWindowPointerUp = (acara: PointerEvent) => {
      if (dragRef.current.pointerId !== acara.pointerId) return;
      akhiriSeret(acara.clientX, acara.clientY);
    };

    const saatWindowBlur = () => akhiriSeret();

    window.addEventListener("pointermove", saatWindowPointerMove);
    window.addEventListener("pointerup", saatWindowPointerUp);
    window.addEventListener("pointercancel", saatWindowPointerUp);
    window.addEventListener("blur", saatWindowBlur);
    return () => {
      window.removeEventListener("pointermove", saatWindowPointerMove);
      window.removeEventListener("pointerup", saatWindowPointerUp);
      window.removeEventListener("pointercancel", saatWindowPointerUp);
      window.removeEventListener("blur", saatWindowBlur);
      window.clearTimeout(timerAbaikanKlikRef.current);
      window.clearTimeout(timerSentuhRef.current);
    };
  }, [lanjutkanMarquee, terapkanPosisi]);

  // Untuk perangkat sentuh (HP): tap di luar baris marquee akan melanjutkan marquee kembali
  useEffect(() => {
    if (!dijeda) return;
    const saatTapLuar = (acara: PointerEvent) => {
      const bungkus = bungkusRef.current;
      if (bungkus && !bungkus.contains(acara.target as Node)) {
        lanjutkanMarquee();
      }
    };
    window.addEventListener("pointerdown", saatTapLuar);
    return () => window.removeEventListener("pointerdown", saatTapLuar);
  }, [dijeda, lanjutkanMarquee]);

  const saatPointerDown = (acara: ReactPointerEvent<HTMLDivElement>) => {
    if (acara.pointerType === "mouse" && acara.button !== 0) return;
    jedaMarquee();

    if (acara.pointerType !== "mouse") {
      baruSentuhRef.current = true;
      window.clearTimeout(timerSentuhRef.current);
      timerSentuhRef.current = window.setTimeout(() => {
        baruSentuhRef.current = false;
      }, 600);
    }

    dragRef.current = {
      aktif: true,
      pointerId: acara.pointerId,
      tipe: acara.pointerType,
      awalX: acara.clientX,
      awalY: acara.clientY,
      awalPosisi: posisiRef.current,
      sudahGeser: false,
    };
  };

  const saatKursorMasuk = () => {
    if (baruSentuhRef.current) return;
    jedaMarquee();
  };

  const saatKursorBergerakDiBaris = (acara: ReactPointerEvent<HTMLDivElement>) => {
    if (acara.pointerType !== "mouse" || baruSentuhRef.current) return;
    if (!dijedaRef.current) {
      jedaMarquee();
    }
  };

  const saatKursorKeluar = () => {
    if (sedangSeretRef.current || dragRef.current.aktif) return;
    if (baruSentuhRef.current) return;
    lanjutkanMarquee();
  };

  const klikLogoBrand = (namaBrand: string) => {
    jedaMarquee();
    if (abaikanKlikRef.current) return;
    setBrandAktif(namaBrand);
  };

  const renderSetBrand = (prefix: string, tersembunyiA11y = false) =>
    brandKlien.map((brand) => {
      const kunci = `${prefix}-${brand.nama}`;
      const aktif = brandAktif === brand.nama;
      return (
        <button
          key={kunci}
          type="button"
          tabIndex={tersembunyiA11y ? -1 : 0}
          aria-hidden={tersembunyiA11y || undefined}
          aria-label={tersembunyiA11y ? undefined : brand.nama}
          aria-pressed={!tersembunyiA11y ? aktif : undefined}
          title={brand.nama}
          className={`item-logo-brand ${brand.kotak ? "logo-kotak" : ""} ${aktif ? "aktif" : ""}`}
          onMouseDown={(acara) => {
            if (acara.button === 0) {
              acara.preventDefault();
              jedaMarquee();
            }
          }}
          onClick={() => klikLogoBrand(brand.nama)}
          onDragStart={(acara) => acara.preventDefault()}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={brand.gambar}
            alt={`Logo ${brand.nama}`}
            width="180"
            height="68"
            loading={diViewport ? "eager" : "lazy"}
            decoding="async"
            draggable={false}
          />
        </button>
      );
    });

  return (
    <div
      ref={bungkusRef}
      className="bungkus-marquee-klien"
      data-tampil
      onMouseEnter={saatKursorMasuk}
      onPointerMove={saatKursorBergerakDiBaris}
      onMouseLeave={saatKursorKeluar}
    >
      <div
        ref={wadahRef}
        className={`wadah-marquee-klien ${sedangSeret ? "sedang-diseret" : ""} ${dijeda ? "dijeda" : ""}`}
        aria-label="Daftar logo brand klien Daysheet, arahkan kursor atau klik untuk berhenti lalu geser untuk melihat lainnya"
        onPointerDown={saatPointerDown}
      >
        <div ref={jalurRef} className="jalur-marquee-klien">
          <div ref={setUtamaRef} className="set-marquee-klien">{renderSetBrand("a", false)}</div>
          <div className="set-marquee-klien" aria-hidden="true">{renderSetBrand("b", true)}</div>
          <div className="set-marquee-klien" aria-hidden="true">{renderSetBrand("c", true)}</div>
        </div>
      </div>
    </div>
  );
}
