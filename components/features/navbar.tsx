"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { id: "tentang", label: "Tentang", href: "#tentang" },
  { id: "program-jenjang", label: "Program", href: "#program-jenjang" },
  { id: "fasilitas", label: "Fasilitas", href: "#fasilitas" },
  { id: "jadwal", label: "Jadwal & Lokasi", href: "#jadwal" },
  { id: "faq", label: "FAQ", href: "#faq" },
];

const SECTION_ORDER = ["tentang", "program-jenjang", "fasilitas", "jadwal", "faq"];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const lockedTargetRef = useRef<string | null>(null);
  const scrollSettleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearLock = () => {
      lockedTargetRef.current = null;
      if (scrollSettleTimerRef.current !== null) {
        window.clearTimeout(scrollSettleTimerRef.current);
        scrollSettleTimerRef.current = null;
      }
    };

    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);

      if (lockedTargetRef.current !== null) {
        if (scrollSettleTimerRef.current !== null) {
          window.clearTimeout(scrollSettleTimerRef.current);
        }
        scrollSettleTimerRef.current = window.setTimeout(() => {
          lockedTargetRef.current = null;
          scrollSettleTimerRef.current = null;
        }, 160);
        return;
      }

      if (y < 240) {
        setActiveSection("");
        return;
      }

      let current = "";
      for (const id of SECTION_ORDER) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 180) {
          current = id;
        }
      }
      if (current) setActiveSection(current);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", clearLock, { passive: true });
    window.addEventListener("touchstart", clearLock, { passive: true });
    return () => {
      clearLock();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", clearLock);
      window.removeEventListener("touchstart", clearLock);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const handleNavClick = (id: string) => {
    lockedTargetRef.current = id;
    if (scrollSettleTimerRef.current !== null) {
      window.clearTimeout(scrollSettleTimerRef.current);
    }
    scrollSettleTimerRef.current = window.setTimeout(() => {
      lockedTargetRef.current = null;
      scrollSettleTimerRef.current = null;
    }, 900);
    setActiveSection(id);
    closeMobileMenu();
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled ? "pt-3.5" : "pt-4"
        }`}
    >
      <div
        className={`pointer-events-auto relative flex items-center justify-between w-full rounded-full border transform-gpu transition-[max-width,height,padding,background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${scrolled
            ? "max-w-5xl h-[58px] px-5 sm:px-6 bg-white/90 backdrop-blur-md shadow-lg border-slate-200/70 text-ink"
            : "max-w-7xl h-[72px] px-5 sm:px-6 lg:px-10 bg-transparent shadow-none border-transparent text-white"
          }`}
      >
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveSection("");
              closeMobileMenu();
              document.getElementById("hero")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="cursor-pointer bg-transparent border-none p-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biru-primer rounded-sm"
            aria-label="NextGen Beranda"
          >
            <img
              src={scrolled ? "/assets/logo-full.png" : "/assets/logo-full-outline.png"}
              alt="NextGen"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </button>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1.5 transition-colors duration-200 ${scrolled
                    ? isActive
                      ? "text-primary font-bold"
                      : "text-text-muted hover:text-primary active:text-primary-hover"
                    : isActive
                      ? "text-white font-bold"
                      : "text-white/80 hover:text-white active:text-primary-soft"
                  }`}
              >
                <span>{item.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full ${scrolled ? "bg-primary" : "bg-white"
                      }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            className={`md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${scrolled
                ? "text-ink border-slate-200/80 bg-white/80 hover:bg-slate-100"
                : "text-white border-white/20 bg-white/10 hover:bg-white/20 backdrop-blur-md"
              }`}
            aria-label={isMobileMenuOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            {isMobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/login"
            className={`hidden md:block text-sm font-medium transition-colors duration-200 ${scrolled
                ? "text-text-muted hover:text-accent-strong active:text-accent-hover"
                : "text-white/80 hover:text-accent-soft active:text-white"
              }`}
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className={`hidden md:inline-flex items-center justify-center px-5 py-2 text-sm font-semibold rounded-full transition-all duration-300 shadow-sm ${scrolled
                ? "bg-accent-strong text-white hover:bg-accent-hover shadow-md shadow-accent-strong/20"
                : "text-white bg-white/10 hover:bg-white/25 backdrop-blur-md border border-white/20"
              }`}
          >
            Daftar Sekarang
          </Link>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="md:hidden absolute top-full left-0 right-0 mt-3 bg-white/95 backdrop-blur-md shadow-xl rounded-2xl overflow-hidden z-50 border border-slate-200/80"
            >
              <nav aria-label="Menu navigasi mobile" className="flex flex-col p-3.5 gap-1 text-sm font-medium text-ink">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => handleNavClick(item.id)}
                      className={`min-h-[44px] px-3.5 rounded-xl flex items-center transition-colors ${isActive
                          ? "bg-primary-soft text-primary font-bold"
                          : "text-ink hover:bg-slate-100/80 hover:text-primary"
                        }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <div className="h-px bg-slate-200/80 my-2" />
                <div className="grid grid-cols-2 gap-2.5 pt-0.5">
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-ink font-semibold flex items-center justify-center transition-colors"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    onClick={closeMobileMenu}
                    className="min-h-[44px] px-4 rounded-xl bg-accent-strong hover:bg-accent-hover text-white font-bold flex items-center justify-center transition-colors shadow-sm"
                  >
                    Daftar Sekarang
                  </Link>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
