"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Clock, ExternalLink } from "lucide-react";

const SCHEDULES = [
  {
    days: "Senin - Jumat",
    time: "08.00 - 18.00 WITA",
    status: "Buka",
    badgeClass: "bg-success-soft text-success",
    note: "Sesi Pagi, Siang & Sore",
  },
  {
    days: "Sabtu",
    time: "08.30 - 16.00 WITA",
    status: "Buka",
    badgeClass: "bg-success-soft text-success",
    note: "Kelas Intensif & Coding",
  },
  {
    days: "Minggu & Libur Nasional",
    time: "Kelas Tatap Muka Libur",
    status: "Tutup",
    badgeClass: "bg-danger-soft text-danger",
    note: "Portal & Nexplore 24 Jam Aktif",
  },
];

export default function ScheduleLocation() {
  return (
    <section id="jadwal" className="relative py-10 sm:py-12 px-4 sm:px-6 bg-nextgen-soft-b scroll-mt-[calc(var(--nav-h)+8px)]">
      <div className="relative z-10 max-w-6xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-3.5">
              <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
              <h2 className="text-3xl sm:text-4xl font-poppins font-bold text-ink">
                Jadwal &amp; Lokasi
              </h2>
              <span className="w-12 sm:w-24 h-[2px] rounded-full bg-accent-strong shrink-0" aria-hidden="true" />
            </div>
            <p className="text-base sm:text-lg font-medium text-text-muted">
              Jam Operasional &amp; Lokasi Belajar NextGen Academy
            </p>
          </div>
        </div>

        {/* Finexa "Useful Features" Rounded Split Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="rounded-3xl bg-white/95 border border-slate-200/90 shadow-md shadow-slate-900/5 p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left: Schedule & Address */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-primary">
                <Clock className="w-4 h-4 text-accent-strong" />
                <span>Jadwal Operasional (WITA)</span>
              </div>
              <h3 className="text-2xl font-poppins font-bold text-ink">
                Fleksibel untuk Jadwal Sekolah Anak
              </h3>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Jl. Jakarta, Perum Korpri Blok AB No. 8, Kel. Loa Bakung, Kec. Sungai Kunjang, Kota Samarinda, Kalimantan Timur.
              </p>
            </div>

            <div className="space-y-3">
              {SCHEDULES.map((item) => (
                <div
                  key={item.days}
                  className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-sm shadow-slate-900/5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-accent-strong shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-ink">{item.days}</p>
                      <p className="text-xs text-text-muted">{item.time}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${item.badgeClass}`}
                    >
                      {item.status}
                    </span>
                    <p className="text-[11px] text-text-muted mt-1">{item.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Map Visual Card */}
          <div className="lg:col-span-6 relative">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 border border-border shadow-md">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d466.3415759427444!2d117.09106822143575!3d-0.5309491632480547!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMMKwMzEnNTEuOCJTIDExN8KwMDUnMjguMSJF!5e1!3m2!1sen!2sid!4v1795051979286!5m2!1sen!2sid"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Peta lokasi NextGen, Loa Bakung, Samarinda"
                className="absolute inset-0"
              />
              <a
                href="https://goo.gl/maps/hktoXvJb7gTfyeEx9"
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-3 right-3 z-10 min-h-[40px] px-4 rounded-xl bg-white/95 backdrop-blur-md border border-border hover:border-primary text-ink text-xs font-semibold inline-flex items-center gap-2 shadow-md transition"
              >
                <ExternalLink className="w-3.5 h-3.5 text-primary" />
                Buka Google Maps
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
