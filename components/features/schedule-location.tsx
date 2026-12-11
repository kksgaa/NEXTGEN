"use client";

import { motion } from "framer-motion";
import { Clock, MapPin, Info, ExternalLink } from "lucide-react";
import AnimatedTitle from "@/components/ui/animated-title";

export default function ScheduleLocation() {
  const schedules = [
    {
      days: "Senin - Jumat",
      time: "08.00 - 18.00 WITA",
      status: "Buka",
      statusColor: "text-green-600 bg-green-50",
      note: "Sesi Pagi & Siang/Sore",
    },
    {
      days: "Sabtu",
      time: "08.30 - 16.00 WITA",
      status: "Buka",
      statusColor: "text-green-600 bg-green-50",
      note: "Kelas Intensif & Sesi Privat",
    },
    {
      days: "Minggu & Libur Nasional",
      time: "Kelas Tatap Muka Libur",
      status: "Tutup",
      statusColor: "text-red-600 bg-red-50",
      note: "Chatbot & Portal 24 Jam Aktif",
      noteColor: "text-primary",
    },
  ];

  return (
    <section className="py-20 px-4 bg-slate-50 scroll-mt-24" id="jadwal">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <AnimatedTitle
            text="Jadwal Operasional & Lokasi Pembelajaran"
            className="text-4xl md:text-5xl font-poppins font-bold text-ink mb-6"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Left Column: Schedule */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col h-full"
          >
            <div className="flex items-center gap-3 mb-8 text-primary font-bold">
              <Clock className="w-5 h-5" />
              <h3 className="text-lg font-poppins">Tabel Jam Operasional (WITA)</h3>
            </div>

            <div className="space-y-4 flex-1">
              {schedules.map((item, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div>
                    <h4 className="font-bold text-ink mb-1">{item.days}</h4>
                    <p className="text-sm text-text-muted">{item.time}</p>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase mb-1 ${item.statusColor}`}>
                      {item.status}
                    </span>
                    <p className={`text-[10px] font-medium ${item.noteColor || "text-text-muted"}`}>
                      {item.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 flex items-start gap-3 p-4 rounded-xl bg-blue-50/50 border border-blue-100">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-[11px] text-text-muted leading-relaxed">
                Setiap jeda pergantian sesi bimbingan disertai rehat 15 menit agar siswa dan tutor tetap segar. Jadwal bimbingan VIP privat dapat disesuaikan di luar rentang jam reguler.
              </p>
            </div>
          </motion.div>

          {/* Right Column: Location */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-2xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col h-full"
          >
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-1" />
                <div>
                  <h3 className="text-lg font-poppins font-bold text-ink leading-snug">
                    NextGen
                  </h3>
                  <p className="text-sm text-text-muted mt-2">
                    Jl. Jakarta, Perum Korpri Blok AB No. 8, Kel.  Loa Bakung, Kec. Sungai Kunjang, Kota Samarinda, Kalimantan Timur
                  </p>
                </div>
              </div>
              <a
                href="https://goo.gl/maps/hktoXvJb7gTfyeEx9"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-4 py-2 bg-blue-100 text-primary font-bold text-xs rounded-lg hover:bg-blue-200 transition shrink-0 self-start"
              >
                <ExternalLink className="w-4 h-4" />
                Buka di Google Maps
              </a>
            </div>

            {/* Map Section */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative aspect-video rounded-xl overflow-hidden bg-slate-200 mb-8 border border-slate-200 shadow-inner"
            >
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
              ></iframe>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
