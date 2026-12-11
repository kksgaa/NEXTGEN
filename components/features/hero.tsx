"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { FlowButton } from "@/components/ui/flow-button";

export default function Hero() {
  return (
    <section id="hero" className="relative min-h-svh overflow-hidden flex items-center">
      {/* Background layer */}
      <div className="absolute inset-0">
        <Image
          src="/assets/hero-bg.jpeg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        {/* Color Overlay */}
        <div className="absolute inset-0 bg-biru-primer/80"></div>
        {/* Gradient for depth */}
        <div className="absolute inset-0 bg-linear-to-b from-black/20 via-transparent to-biru-primer/40"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-20 text-center w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-block"
        >
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-5xl md:text-7xl font-poppins font-bold text-white leading-tight"
        >
          Belajar Lebih Terarah, Tumbuh Lebih Hebat
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="mt-8 text-xl text-biru-primer-soft/90 max-w-2xl mx-auto"
        >
          temani perjalanan belajar anak melalui pembelajaran yang terarah, pemantauan perkembangan, dan lingkungan yang mendukung setiap potensi.
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-12 flex flex-col sm:flex-row justify-center items-center gap-6"
        >
          <FlowButton
            text="Daftar Sekarang"
            href="/register"
            variant="primary"
          />
          <FlowButton
            text="Lihat Program"
            href="#program-jenjang"
            variant="secondary"
          />
        </motion.div>
      </div>
    </section>
  );
}