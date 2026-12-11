"use client";

import { useState, useEffect } from "react";
import AnimatedTitle from "@/components/ui/animated-title";

const aboutData = [
  { 
    id: 1, 
    number: "01",
    title: "Profile", 
    content: "NextGen adalah bimbingan belajar non-privat di Loa Bakung, Samarinda, untuk jenjang pra-sekolah hingga SMA. Kami memadukan penguatan akademik dengan keterampilan era digital mulai dari Calistung, Bahasa Inggris, hingga Coding. Didukung portal pemantauan presensi digital bagi orang tua." 
  },
  { 
    id: 2, 
    number: "02",
    title: "Keunggulan", 
    content: "• Terjangkau & Holistik\nBiaya ramah di kantong untuk materi akademik, Bahasa Inggris, dan teknologi (perangkat coding disediakan).\n\n• Lingkungan Sehat & Inklusif\nRuang belajar bersih, bebas jajanan tidak sehat dan asap rokok, serta ramah untuk seluruh siswa.\n\n• Presensi Transparan\nOrang tua dapat memantau riwayat kehadiran anak secara mudah melalui website." 
  },
  { 
    id: 3, 
    number: "03",
    title: "Visi & Misi", 
    content: "Visi\nMenjadi pusat bimbingan belajar terdepan di Samarinda yang mencetak generasi muda berdaya saing tinggi, berkarakter sehat, dan siap menghadapi era digital.\n\nMisi\nMenghadirkan pendidikan terjangkau di lingkungan belajar yang sehat, membekali keterampilan digital masa depan, serta menjadi mitra orang tua melalui pembelajaran yang adaptif dan menyenangkan." 
  },
  { 
    id: 4, 
    number: "04",
    title: "Kemitraan", 
    content: "Untuk menjaga mutu pembelajaran, NextGen Academy bermitra secara resmi dengan BACAIS Avicena Jogja pada program Calistung berbasis Metode Multi Montessori, serta High5 English (by AHE) untuk kelas Bahasa Inggris yang interaktif dan menyenangkan." 
  }
];

export default function AboutTabs() {
  const [activeId, setActiveId] = useState(1);
  const [displayId, setDisplayId] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const activeContent = aboutData.find(item => item.id === displayId);

  const handleSelect = (id: number) => {
    if (id === activeId) return;
    setIsAnimating(true);
    setActiveId(id);
    
    setTimeout(() => {
      setDisplayId(id);
      setIsAnimating(false);
    }, 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const idx = aboutData.findIndex((i) => i.id === activeId);
      const nextIdx = idx === 0 ? aboutData.length - 1 : idx - 1;
      handleSelect(aboutData[nextIdx].id);
    } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const idx = aboutData.findIndex((i) => i.id === activeId);
      const nextIdx = idx === aboutData.length - 1 ? 0 : idx + 1;
      handleSelect(aboutData[nextIdx].id);
    }
  };

  return (
    <section id="tentang" className="py-24 px-6 bg-slate-50 scroll-mt-24">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-poppins font-bold text-ink mb-4">
            Mengenal NextGen
          </h2>
        
        </div>

        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3" role="tablist" onKeyDown={handleKeyDown}>
            {aboutData.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                role="tab"
                aria-selected={activeId === item.id}
                aria-controls={`tab-panel-${item.id}`}
                className={`w-full text-left p-5 rounded-2xl transition-all duration-300 border flex items-center justify-between ${
                  activeId === item.id 
                    ? "bg-biru-primer text-white shadow-lg ring-1 ring-white/10" 
                    : "bg-white border-gray-200 hover:border-biru-primer/30 text-ink"
                }`}
              >
                <div className="flex items-center gap-4">
                  <span className={`text-xs font-black transition-colors ${activeId === item.id ? "text-white/60" : "text-biru-primer"}`}>
                    {item.number}
                  </span>
                  <span className="text-lg font-bold font-poppins tracking-tight">
                    {item.title}
                  </span>
                </div>
                <div className={`transition-transform duration-300 ${activeId === item.id ? "rotate-180" : ""}`}>
                  <svg 
                    width="20" 
                    height="20" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    xmlns="http://www.w3.org/2000/svg"
                    className={activeId === item.id ? "text-white" : "text-black"}
                  >
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </button>
            ))}
          </div>

          <div
            id={mounted ? `tab-panel-${activeContent?.id}` : "tab-panel-1"}
            role="tabpanel"
            aria-labelledby={mounted ? `tab-${activeContent?.id}` : "tab-1"}
            className="md:col-span-7 bg-white p-12 rounded-3xl border border-gray-100 shadow-sm min-h-80 flex items-center overflow-hidden"
          >
            <div className={`transition-opacity duration-200 ease-in-out ${isAnimating ? "opacity-0" : "opacity-100"}`}>
              <AnimatedTitle 
                text={`${activeContent?.title || ""} Detail`} 
                className="text-biru-primer font-black text-xs uppercase tracking-[0.2em] mb-6"
              />
              <p className="text-xl md:text-2xl text-ink leading-relaxed font-normal whitespace-pre-line mt-4 text-justify">
                {activeContent?.content}
              </p>
              {activeContent?.id === 4 && (
                <div className="mt-8 flex items-center justify-center gap-8 opacity-100">
                  <img src="/assets/logo-Avicena.jpg" alt="Logo Avicena" className="h-16 w-auto object-contain" />
                  <img src="/assets/logo-High5.jpg" alt="Logo High5" className="h-16 w-auto object-contain" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}