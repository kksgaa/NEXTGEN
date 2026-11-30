"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FlowButton } from "@/components/ui/flow-button";

export default function Hero() {
  return (
    <section className="relative min-h-screen overflow-hidden flex items-center">
      {/* Background layer */}
      <div className="absolute inset-0">
        <img
          src="/assets/hero-bg.jpg"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        {/* Color Overlay */}
        <div className="absolute inset-0 bg-biru-primer/80"></div>
        {/* Gradient for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-biru-primer/40"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-20 text-center w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-block"
        >
          <span className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-md border border-white/30 text-white text-xs font-medium rounded-full shadow-sm">
            NEXTGEN • 
          </span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl font-poppins font-bold text-white leading-tight"
        >
          Bimbingan Belajar & Presensi Modern
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-8 text-xl text-biru-primer-soft/90 max-w-2xl mx-auto"
        >
          Hentikan cara belajar konvensional tanpa transparansi. Pantau kehadiran real-time via WhatsApp, kurikulum interaktif, dan laporan perkembangan langsung ke gawai orang tua.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-6"
        >
          <Link href="#program-jenjang" className="w-full sm:w-auto">
            <FlowButton text="Lihat Program" />
          </Link>
          
          <Link href="/register">
             <FlowButton text="Daftar Akun" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}