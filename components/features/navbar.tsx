"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4 transition-all duration-500 ease-in-out pointer-events-none">
      <div
        className={`pointer-events-auto flex items-center justify-between transition-all duration-500 ease-in-out ${
          scrolled
            ? "w-full max-w-5xl mx-auto px-6 py-3 bg-white/90 backdrop-blur-md border border-gray-200/80 shadow-lg rounded-full text-ink"
            : "w-full max-w-7xl px-6 lg:px-12 h-20 bg-transparent text-white"
        }`}
      >
        <div className="flex items-center gap-2">
          <span className={`font-bold text-xl tracking-tight transition-colors duration-300 ${scrolled ? "text-ink" : "text-white"}`}>
            /nextgen
          </span>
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
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/login" className={`hidden sm:block text-sm font-medium transition-colors duration-300 ${scrolled ? "text-text-muted hover:text-ink" : "text-white/80 hover:text-white"}`}>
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
      </div>
    </header>
  );
}