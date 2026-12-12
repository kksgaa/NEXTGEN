"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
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

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4 transition-all duration-500 ease-in-out pointer-events-none">
      <div
        className={`pointer-events-auto flex items-center justify-between transition-all duration-500 ease-in-out ${
          scrolled
            ? "w-full max-w-5xl mx-auto px-6 py-3 bg-white/90 backdrop-blur-md shadow-lg rounded-full text-ink"
            : "w-full max-w-7xl px-6 lg:px-12 h-20 bg-transparent text-white"
        }`}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => document.getElementById("hero")?.scrollIntoView({ behavior: "smooth" })}
            className={`cursor-pointer bg-transparent border-none p-0 font-bold text-xl tracking-tight transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-biru-primer rounded-sm ${scrolled ? "text-ink" : "text-white"}`}
          >
            /nextgen
          </button>
        </div>
        
        <nav className={`hidden md:flex items-center gap-8 text-sm font-medium transition-colors duration-300 ${scrolled ? "text-text-muted" : "text-white/80"}`}>
          <Link href="#program-jenjang" className="flex items-center gap-1 hover:opacity-100 transition">
            <span>Program & Jenjang</span>
          </Link>
          <Link href="#fasilitas" className="flex items-center gap-1 hover:opacity-100 transition">
            <span>Fasilitas</span>
          </Link>
          <Link href="#tentang" className="flex items-center gap-1 hover:opacity-100 transition">
            <span>Tentang</span>
          </Link>
          <Link href="#jadwal" className="hover:opacity-100 transition">Jadwal</Link>
          <Link href="#faq" className="hover:opacity-100 transition">FAQ</Link>
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className={`md:hidden flex items-center justify-center p-2 transition ${scrolled ? "text-ink hover:bg-slate-100" : "text-white hover:bg-white/10"}`}
            aria-label="Buka menu"
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {isMobileMenuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          <Link href="/login" className={`hidden md:block text-sm font-medium transition-colors duration-300 ${scrolled ? "text-text-muted hover:text-ink" : "text-white/80 hover:text-white"}`}>
            Masuk
          </Link>
          <Link 
            href="/register"
            className={`px-5 py-2 text-sm font-medium rounded-full transition shadow-sm ${
              scrolled
                ? "bg-biru-primer text-white hover:bg-biru-primer/90"
                : "text-white bg-white/10 hover:bg-white/25 backdrop-blur-md border border-white/20"
            }`}
          >
            Daftar Sekarang
          </Link>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 mt-4 bg-white shadow-lg rounded-2xl overflow-hidden z-50">
            <nav className="flex flex-col p-4 gap-2 text-sm font-medium text-ink">
              <Link href="#program-jenjang" onClick={closeMobileMenu} className="p-3 hover:bg-slate-50 rounded-lg">
                Program & Jenjang
              </Link>
              <Link href="#fasilitas" onClick={closeMobileMenu} className="p-3 hover:bg-slate-50 rounded-lg">
                Fasilitas
              </Link>
              <Link href="#tentang" onClick={closeMobileMenu} className="p-3 hover:bg-slate-50 rounded-lg">
                Tentang
              </Link>
              <Link href="#jadwal" onClick={closeMobileMenu} className="p-3 hover:bg-slate-50 rounded-lg">
                Jadwal
              </Link>
              <Link href="#faq" onClick={closeMobileMenu} className="p-3 hover:bg-slate-50 rounded-lg">
                FAQ
              </Link>
              <div className="h-px bg-slate-100 my-2" />
              <Link href="/login" onClick={closeMobileMenu} className="p-3 hover:bg-slate-50 rounded-lg">
                Masuk
              </Link>
              <Link 
                href="/register"
                onClick={closeMobileMenu}
                className="p-3 bg-biru-primer text-white rounded-lg text-center font-bold"
              >
                Daftar Sekarang
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}