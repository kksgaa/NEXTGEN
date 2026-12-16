"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";

const FACILITY_ITEMS = [
  {
    id: 1,
    title: "Lab Komputer & Coding",
    desc: "Perangkat lengkap untuk belajar Scratch, logika komputasi, robotik, dan pemrograman web.",
    image: "/assets/kelas.jpg",
    objectPosition: "center center",
  },
  {
    id: 2,
    title: "Ruang Kelas Multimedia",
    desc: "Kelas interaktif ber-AC dilengkapi Smart TV dan audio visual untuk pemahaman lebih cepat.",
    image: "/assets/kelas.jpg",
    objectPosition: "center center",
  },
  {
    id: 3,
    title: "Perpustakaan Digital",
    desc: "Akses modul terstruktur, lembar latihan, dan bahan belajar resmi dari mitra pendidikan.",
    image: "/assets/kelas.jpg",
    objectPosition: "left center",
  },
  {
    id: 4,
    title: "Lounge Diskusi Siswa",
    desc: "Area kolaboratif yang nyaman bagi siswa untuk berdiskusi dan bertanya langsung kepada tutor.",
    image: "/assets/kelas.jpg",
    objectPosition: "center center",
  },
  {
    id: 5,
    title: "Lingkungan Sehat & Inklusif",
    desc: "Ruang belajar bersih, aman, bebas asap rokok, dan ramah bagi seluruh siswa.",
    image: "/assets/kelas.jpg",
    objectPosition: "right center",
  },
];

export default function Facilities() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isTouching, setIsTouching] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useLockBodyScroll(lightboxIndex !== null);

  const isPaused = isTouching || isHovered || lightboxIndex !== null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % FACILITY_ITEMS.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + FACILITY_ITEMS.length) % FACILITY_ITEMS.length
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex]);

  useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FACILITY_ITEMS.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsTouching(true);
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const currentX = e.touches[0]?.clientX ?? null;
    if (currentX === null) return;

    const deltaX = currentX - touchStartX.current;
    if (Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        setActiveIndex((prev) => (prev + 1) % FACILITY_ITEMS.length);
      } else {
        setActiveIndex((prev) => (prev - 1 + FACILITY_ITEMS.length) % FACILITY_ITEMS.length);
      }
      touchStartX.current = currentX;
    }
  };

  const handleTouchEnd = () => {
    setIsTouching(false);
    touchStartX.current = null;
  };

  return (
    <section id="fasilitas" className="relative py-20 px-4 sm:px-6 bg-nextgen-soft-a scroll-mt-[calc(var(--nav-h)+8px)]">
      <div className="relative z-10 max-w-6xl mx-auto space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <div className="inline-flex items-center justify-center gap-3.5">
            <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
            <h2 className="text-3xl sm:text-4xl font-poppins font-bold text-ink">
              Fasilitas &amp; Keunggulan
            </h2>
            <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
          </div>
          <p className="text-base sm:text-lg font-medium text-text-muted">
            Satu Ekosistem Belajar Modern - lingkungan nyaman dengan perangkat lengkap dan pemantauan perkembangan siswa yang terintegrasi.
          </p>
        </div>

        {/* Expanding Pill-to-Landscape Auto-Swipe Gallery */}
        <div
          className="select-none touch-pan-y"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
          onPointerDown={(e) => {
            if (e.pointerType === "touch") setIsTouching(true);
          }}
          onPointerUp={() => setIsTouching(false)}
          onPointerCancel={() => setIsTouching(false)}
        >
          <div className="flex items-stretch gap-2 sm:gap-3.5 h-[300px] sm:h-[380px] md:h-[430px] w-full">
            {FACILITY_ITEMS.map((item, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (isActive) {
                      setLightboxIndex(index);
                    } else {
                      setActiveIndex(index);
                    }
                  }}
                  aria-label={
                    isActive
                      ? `Perbesar gambar ${item.title} ke layar penuh`
                      : `Lihat fasilitas ${item.title}`
                  }
                  aria-pressed={isActive}
                  className={`relative overflow-hidden transform-gpu rounded-[24px] sm:rounded-[28px] transition-[flex-grow,opacity,box-shadow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong ${
                    isActive
                      ? "flex-[7] sm:flex-[8] shadow-lg opacity-100 cursor-zoom-in"
                      : "flex-[0.65] sm:flex-[0.75] min-w-[28px] sm:min-w-[44px] opacity-85 hover:opacity-100 cursor-pointer"
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    draggable={false}
                    style={{ objectPosition: item.objectPosition }}
                    className={`w-full h-full object-cover transition-transform duration-700 ${
                      isActive ? "scale-100" : "scale-110"
                    }`}
                  />

                  <div
                    className={`absolute inset-0 transition-opacity duration-500 ${
                      isActive
                        ? "bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent opacity-100"
                        : "bg-slate-900/20 opacity-100"
                    }`}
                  />

                  {isActive && (
                    <div className="absolute inset-x-4 bottom-4 sm:inset-x-6 sm:bottom-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-left pointer-events-none">
                      <p className="text-xs sm:text-sm text-white/90 max-w-md line-clamp-2 drop-shadow-sm order-2 sm:order-1">
                        {item.desc}
                      </p>
                      <span className="order-1 sm:order-2 self-start sm:self-end inline-flex items-center px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-ink text-xs sm:text-sm font-semibold shadow-sm shrink-0">
                        {item.title}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Subtle Gallery Indicators */}
          <div className="mt-4 flex items-center justify-center gap-1.5 px-1">
            {FACILITY_ITEMS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Pilih ${item.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIndex
                    ? "w-7 bg-accent-strong"
                    : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {lightboxIndex !== null && (
          <motion.div
            key="facility-fullscreen-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4 sm:p-8"
            onClick={() => setLightboxIndex(null)}
            role="dialog"
            aria-modal="true"
            aria-label={FACILITY_ITEMS[lightboxIndex]?.title}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Tutup tampilan layar penuh"
              className="fixed top-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((prev) =>
                  prev === null
                    ? null
                    : (prev - 1 + FACILITY_ITEMS.length) % FACILITY_ITEMS.length
                );
              }}
              aria-label="Gambar sebelumnya"
              className="fixed left-3 sm:left-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="relative flex flex-col items-center justify-center w-full h-full max-w-[95vw] max-h-[92vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={FACILITY_ITEMS[lightboxIndex]!.image}
                alt={FACILITY_ITEMS[lightboxIndex]!.title}
                className="max-w-full max-h-[82vh] w-auto h-auto rounded-2xl object-contain shadow-2xl"
              />
              <div className="mt-4 text-center max-w-2xl px-4">
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {FACILITY_ITEMS[lightboxIndex]!.title}
                </h3>
                <p className="text-xs sm:text-sm text-white/80 mt-1">
                  {FACILITY_ITEMS[lightboxIndex]!.desc}
                </p>
              </div>
            </motion.div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIndex((prev) =>
                  prev === null ? null : (prev + 1) % FACILITY_ITEMS.length
                );
              }}
              aria-label="Gambar berikutnya"
              className="fixed right-3 sm:right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
