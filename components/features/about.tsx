"use client";

import { motion } from "framer-motion";

const KEUNGGULAN_ITEMS = [
  {
    num: "01",
    title: "Terjangkau & Holistik",
    desc: "Biaya ramah di kantong untuk materi akademik, Bahasa Inggris, dan teknologi (perangkat coding disediakan).",
  },
  {
    num: "02",
    title: "Lingkungan Sehat & Inklusif",
    desc: "Ruang belajar bersih, bebas jajanan tidak sehat dan asap rokok, serta ramah untuk seluruh siswa.",
  },
  {
    num: "03",
    title: "Presensi Transparan",
    desc: "Orang tua dapat memantau riwayat kehadiran anak secara mudah melalui website.",
  },
];

export default function About() {
  return (
    <section id="tentang" className="relative py-10 sm:py-12 px-4 sm:px-6 bg-nextgen-soft-a scroll-mt-[calc(var(--nav-h)+8px)]">
      <div className="relative z-10 max-w-6xl mx-auto space-y-12">
        {/* Section Heading */}
        <div className="max-w-3xl space-y-2.5">
          <div className="inline-flex items-center gap-3.5">
            <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
            <h2 className="text-3xl sm:text-4xl font-poppins font-bold text-ink leading-tight">
              Tentang NextGen
            </h2>
            <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
          </div>
          <p className="text-base sm:text-lg font-medium text-text-muted leading-relaxed">
            Pendidikan terarah dengan lingkungan belajar sehat &amp; keterampilan era digital.
          </p>
        </div>

        {/* Main Bento Grid: Pengertian (Profile) + Visi & Misi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Bento Left: Pengertian / Profile */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 rounded-3xl bg-white/95 border border-slate-200/90 shadow-md shadow-slate-900/5 p-7 sm:p-9 flex flex-col justify-between gap-8"
          >
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
                Profil &amp; Pengertian
              </span>
              <h3 className="text-2xl sm:text-3xl font-poppins font-bold text-ink leading-snug">
                Bimbingan Belajar Non-Privat di Loa Bakung, Samarinda
              </h3>
              <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                NextGen adalah bimbingan belajar non-privat di Loa Bakung, Samarinda, untuk jenjang pra-sekolah hingga SMA. Kami memadukan penguatan akademik dengan keterampilan era digital mulai dari Calistung, Bahasa Inggris, hingga Coding, didukung portal pemantauan presensi digital bagi orang tua.
              </p>
            </div>

            <div className="pt-5 border-t border-border/80 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-text-muted">
              <span>Jenjang Pra-Sekolah – SMA</span>
              <span className="w-1 h-1 rounded-full bg-accent-strong" aria-hidden="true" />
              <span>Akademik &amp; Teknologi</span>
              <span className="w-1 h-1 rounded-full bg-accent-strong" aria-hidden="true" />
              <span>Portal Presensi Orang Tua</span>
            </div>
          </motion.div>

          {/* Bento Right: Visi & Misi Stack */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5"
          >
            <div className="rounded-3xl bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] text-white p-6 sm:p-7 flex flex-col justify-between gap-4 shadow-lg shadow-primary/15">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-[0.14em] text-white/80">
                    Visi
                  </span>
                  <span className="w-7 h-1 rounded-full bg-accent-strong" aria-hidden="true" />
                </div>
                <p className="text-sm sm:text-[15px] text-white/95 leading-relaxed font-medium">
                  Menjadi pusat bimbingan belajar terdepan di Samarinda yang mencetak generasi muda berdaya saing tinggi, berkarakter sehat, dan siap menghadapi era digital.
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-white/95 border border-slate-200/90 p-6 sm:p-7 flex flex-col justify-between gap-3 shadow-md shadow-slate-900/5">
              <div className="space-y-2.5">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-accent-strong">
                  Misi
                </span>
                <p className="text-sm text-text-muted leading-relaxed">
                  Menghadirkan pendidikan terjangkau di lingkungan belajar yang sehat, membekali keterampilan digital masa depan, serta menjadi mitra orang tua melalui pembelajaran yang adaptif dan menyenangkan.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Supporting Elements: Keunggulan (Clean Typographic Row) */}
        <div className="pt-8 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {KEUNGGULAN_ITEMS.map((item) => (
            <div key={item.title} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-widest text-accent-strong">
                  {item.num}
                </span>
                <h3 className="text-sm sm:text-base font-poppins font-bold text-ink">
                  {item.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom: Kemitraan Resmi */}
        <div className="pt-8 border-t border-border flex flex-col sm:flex-row sm:items-center justify-start gap-6">
          <div className="flex items-center gap-4 shrink-0">
            <img
              src="/assets/logo-Avicena.jpg"
              alt="Logo Avicena"
              className="h-11 w-auto object-contain"
            />
            <img
              src="/assets/logo-High5.jpg"
              alt="Logo High5"
              className="h-11 w-auto object-contain"
            />
          </div>
          <div className="space-y-1 max-w-2xl text-left">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">
              Kemitraan Resmi
            </p>
            <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
              Bermitra resmi dengan{" "}
              <span className="font-semibold text-ink">BACAIS Avicena Jogja</span>{" "}
              (Metode Multi Montessori) serta{" "}
              <span className="font-semibold text-ink">High5 English (by AHE)</span>{" "}
              untuk pembelajaran yang interaktif dan menyenangkan.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
