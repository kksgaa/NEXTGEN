"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { BimbelProgram } from "@/lib/parent-store";
import { ProgramCardsSkeleton } from "@/components/ui/page-skeletons";

interface ProgramCardItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  desc: string;
  price: string;
  priceSuffix: string;
  features: string[];
  cta: string;
  highlight?: string;
  levels: string[];
}

function openChatbotAboutProgram(programTitle: string) {
  window.dispatchEvent(
    new CustomEvent("open-nextgen-chat", {
      detail: {
        question: `Halo, saya ingin bertanya tentang program ${programTitle} di NextGen. Bisa jelaskan detailnya?`,
      },
    })
  );
}

const FALLBACK_PROGRAMS: ProgramCardItem[] = [
    {
      id: "bimbel-mapel",
      title: "Bimbel Mata Pelajaran",
      subtitle: "Matematika & IPAS untuk SD - SMA",
      tag: "SD, SMP, SMA",
      desc: "Metode belajar seru untuk tingkatkan percaya diri. Siap taklukkan soal ulangan dan jadi juara di kelas.",
      price: "Rp 200.000",
      priceSuffix: "/ bulan",
      features: ["Matematika & IPAS", "3x seminggu (1 jam/sesi)", "Kelas Sore - Malam & VIP"],
      cta: "Pilih Kelas Bimbel",
      levels: ["SD", "SMP", "SMA"]
    },
    {
      id: "kelas-coding",
      title: "Kelas Coding",
      subtitle: "Computational Thinking & Logika",
      tag: "Mulai Usia 5 Tahun",
      desc: "Melatih logika lewat Coding (Scratch, Game Maker), Robotik (Arduino, Sensor), hingga Pemrograman Web.",
      price: "Rp 300.000",
      priceSuffix: "/ bulan",
      features: ["Perangkat disediakan", "1x seminggu (75 menit/sesi)", "Kelas Siang, Malam, & Weekend"],
      cta: "Pilih Kelas Bimbel",
      highlight: "PROGRAM UNGGULAN",
      levels: ["SD", "SMP", "SMA"]
    },
    {
      id: "kelas-calistung",
      title: "Kelas Calistung",
      subtitle: "Baca, Tulis, Hitung Montessori",
      tag: "Usia 4-8 Tahun",
      desc: "Metode Multi Montessori yang seru. Belajar lancar baca, tulis, dan hitung tanpa rasa tertekan.",
      price: "Rp 180.000",
      priceSuffix: "/ bulan",
      features: ["Mitra Resmi BACAIS Avicena", "3x seminggu (1 jam/sesi)", "Kelas Pagi - Siang & VIP"],
      cta: "Pilih Kelas Bimbel",
      levels: ["Preschool", "TK"]
    },
    {
      id: "kelas-inggris",
      title: "Kelas Bahasa Inggris",
      subtitle: "Interactive English for Kids",
      tag: "Pre-School to Beginner",
      desc: "Bahasa Inggris interaktif yang menyenangkan. Membangun fondasi bahasa sejak dini dengan metode AHE.",
      price: "Rp 200.000",
      priceSuffix: "/ bulan",
      features: ["Mitra Resmi High5 English", "2x seminggu (1 jam/sesi)", "Kelas intensif tersedia"],
      cta: "Pilih Kelas Bimbel",
      levels: ["Preschool", "TK", "SD"]
    },
    {
      id: "pengembangan-karir",
      title: "Pengembangan Karir",
      subtitle: "Skill Digital & Daya Saing",
      tag: "Umum & Profesional",
      desc: "Asah skill digital: Web Development, Desain (Canva/Figma), dan Excel untuk meningkatkan daya saing karir.",
      price: "Hubungi Admin",
      priceSuffix: "",
      features: ["Web Development (Native/CMS)", "Desain Grafis & UI", "Pengolahan Data Excel"],
      cta: "Konsultasi Karir",
      levels: ["SMA"]
    }
];

export default function ProgramsAndLevels() {
  const [activeTab, setActiveTab] = useState("Preschool/TK");
  const [programs, setPrograms] = useState<ProgramCardItem[]>(FALLBACK_PROGRAMS);
  const [programsLoading, setProgramsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/programs", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || data.source !== "supabase" || !Array.isArray(data.programs) || data.programs.length === 0) {
          return;
        }
        const mapped: ProgramCardItem[] = (data.programs as BimbelProgram[]).map((p) => ({
          id: p.id,
          title: p.title,
          subtitle: p.subtitle,
          tag: p.tag,
          desc: p.desc,
          price: p.priceLabel,
          priceSuffix: p.priceSuffix || "/ bulan",
          features: p.features,
          cta: "Pilih Kelas Bimbel",
          highlight: p.highlight,
          levels: p.levels,
        }));
        setPrograms(mapped);
      })
      .catch(() => {})
      .finally(() => setProgramsLoading(false));
  }, []);

  const levels = [
    { id: "Preschool/TK", label: "Preschool / TK" },
    { id: "SD", label: "SD (Kelas 1-6)" },
    { id: "SMP", label: "SMP (Kelas 7-9)" },
    { id: "SMA", label: "SMA / SMK" },
  ];

  const filteredPrograms = programs.filter((p) =>
    activeTab === "Preschool/TK"
      ? p.levels.includes("Preschool") || p.levels.includes("TK")
      : p.levels.includes(activeTab)
  );

  return (
    <section className="relative py-10 sm:py-12 px-4 sm:px-6 bg-nextgen-soft-b scroll-mt-[calc(var(--nav-h)+8px)]" id="program-jenjang">
      <div className="relative z-10 max-w-7xl mx-auto text-center">
        <div className="inline-flex items-center justify-center gap-3.5 mb-2">
          <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
          <h2 className="text-3xl sm:text-4xl font-poppins font-bold text-ink leading-tight">
            Program &amp; Jenjang
          </h2>
          <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
        </div>
        <p className="text-base sm:text-lg font-medium text-text-muted mb-7">
          Pilihan Jenjang &amp; Program Bimbel Lengkap
        </p>

        {/* Tab Selection */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 mb-5 text-text-muted font-bold text-xs uppercase tracking-[0.14em]">
            <svg className="w-4 h-4 text-accent-strong" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l9-5-9-5-9 5 9 5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
            Pilih Jenjang Siswa
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {levels.map((lvl) => (
              <button
                key={lvl.id}
                onClick={() => setActiveTab(lvl.id)}
                aria-pressed={activeTab === lvl.id}
                className={`px-8 py-3 rounded-full font-bold transition-all duration-300 text-sm border-2 whitespace-nowrap focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none ${
                  activeTab === lvl.id
                    ? "bg-biru-primer text-white border-biru-primer shadow-lg shadow-biru-primer/20"
                    : "bg-white text-ink border-slate-200 hover:border-biru-primer/50 hover:bg-slate-50"
                }`}
              >
                {lvl.label}
              </button>
            ))}
          </div>
        </div>

        {/* Programs Grid (centered flex-wrap so >3 cards wrap centered) */}
          <motion.div 
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex flex-wrap justify-center items-stretch gap-6"
          >
          {programsLoading ? (
            <ProgramCardsSkeleton />
          ) : filteredPrograms.map((prog, idx) => (
            <motion.article 
              key={`${activeTab}-${idx}`}
              whileHover={{ y: -10 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className={`relative flex flex-col w-full md:w-[calc((100%-3rem)/3)] p-8 rounded-3xl text-left transition-shadow border ${prog.highlight ? 'bg-biru-primer border-primary/20 text-white shadow-xl shadow-primary/20' : 'bg-white/95 border-slate-200/90 text-ink shadow-md shadow-slate-900/5 hover:shadow-xl'}`}
            >
              {prog.highlight && (
                <div className="absolute -top-3 right-6 bg-aksen-oranye text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  Unggulan
                </div>
              )}

              <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold mb-4 w-fit uppercase tracking-tight ${
                prog.highlight ? 'bg-white/20 text-white' : 'bg-gray-100 text-biru-primer'
              }`}>
                {prog.tag}
              </div>

              <h3 className={`text-2xl font-bold font-poppins mb-1 ${prog.highlight ? 'text-white' : 'text-ink'}`}>{prog.title}</h3>
              <p className={`text-sm mb-6 ${prog.highlight ? 'text-white/80' : 'text-text-muted'}`}>{prog.subtitle}</p>
              
              <p className={`text-sm leading-relaxed mb-8 ${prog.highlight ? 'text-white/90' : 'text-text-muted'}`}>
                {prog.desc}
              </p>

              <div className="mt-auto">
                <div className="mb-6">
                  {prog.price.startsWith("Rp") ? (
                    <>
                      <span className={`font-bold text-lg ${prog.highlight ? 'text-white' : 'text-primary'}`}>Mulai {prog.price}</span>
                      <span className={`text-xs ${prog.highlight ? 'text-white/70' : 'text-text-muted'}`}>{prog.priceSuffix || "/ bulan"}</span>
                    </>
                  ) : (
                    <span className={`font-bold text-lg ${prog.highlight ? 'text-white' : 'text-primary'}`}>{prog.price}</span>
                  )}
                </div>

                <ul className="space-y-3 mb-8">
                  {prog.features.map((feat, fidx) => (
                    <li key={fidx} className={`flex items-center gap-3 text-xs ${prog.highlight ? 'text-white/90' : 'text-text-muted'}`}>
                      <span className={prog.highlight ? 'text-white' : 'text-green-500'}>●</span>
                      {feat}
                    </li>
                  ))}
                </ul>

                {prog.id === "pengembangan-karir" ? (
                  <button
                    type="button"
                    onClick={() => openChatbotAboutProgram(prog.title)}
                    className={`flex items-center justify-center w-full py-3 font-bold rounded-xl transition text-sm focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none ${prog.highlight ? 'bg-white text-biru-primer hover:bg-white/90' : 'bg-ink text-white hover:bg-ink/90'}`}
                  >
                    {prog.cta}
                  </button>
                ) : (
                  <Link
                    href={`/login?program=${encodeURIComponent(prog.id)}&level=${encodeURIComponent(
                      activeTab === "Preschool/TK" ? "TK" : activeTab
                    )}`}
                    className={`flex items-center justify-center w-full py-3 font-bold rounded-xl transition text-sm focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none ${prog.highlight ? 'bg-white text-biru-primer hover:bg-white/90' : 'bg-ink text-white hover:bg-ink/90'}`}
                  >
                    {prog.cta}
                  </Link>
                )}
              </div>
            </motion.article>
          ))}

          {/* Recommendation Card */}
          <motion.article 
            whileHover={{ y: -10 }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="w-full md:w-[calc((100%-3rem)/3)] bg-white/95 border border-slate-200/90 rounded-3xl p-8 flex flex-col text-left items-start shadow-md shadow-slate-900/5 hover:shadow-xl transition-shadow"
          >
            <div className="w-12 h-12 bg-biru-primer rounded-2xl flex items-center justify-center text-white mb-6">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold font-poppins text-ink mb-4">Butuh Rekomendasi?</h3>
            <p className="text-sm text-text-muted leading-relaxed mb-12">
              Tim konselor akademik NextGen siap membantu memilihkan kelas tatap muka atau program yang paling cocok untuk putra-putri Anda.
            </p>
            <button
              type="button"
              onClick={() => openChatbotAboutProgram(activeTab)}
              className="mt-auto flex items-center justify-center w-full py-3 bg-white border border-border text-ink font-bold rounded-xl hover:bg-gray-100 transition text-sm focus-visible:ring-2 focus-visible:ring-biru-primer focus-visible:outline-none"
            >
              Konsultasi Sekarang
            </button>
          </motion.article>
        </motion.div>
      </div>
    </section>
  );
}
