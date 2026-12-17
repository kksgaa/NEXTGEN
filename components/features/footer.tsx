import { NEXTGEN_CONTACT } from "@/lib/contact";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] text-white pt-14 pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Footer Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div className="space-y-3">
            <img
              src="/assets/logo-full-outline.png"
              alt="NextGen"
              className="h-12 w-auto object-contain block"
            />
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Bimbingan belajar untuk masa depan cerah. Calistung, Bahasa Inggris, Bimbel Mata Pelajaran, dan Coding di Samarinda.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-poppins font-bold text-white mb-3">
              Tautan Cepat
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-white/80">
              <li>
                <a href="#tentang" className="hover:text-accent-soft transition">
                  Tentang NextGen
                </a>
              </li>
              <li>
                <a href="#program-jenjang" className="hover:text-accent-soft transition">
                  Program &amp; Jenjang
                </a>
              </li>
              <li>
                <a href="#fasilitas" className="hover:text-accent-soft transition">
                  Fasilitas
                </a>
              </li>
              <li>
                <a href="#jadwal" className="hover:text-accent-soft transition">
                  Lokasi &amp; Jam
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-accent-soft transition">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-poppins font-bold text-white mb-3">
              Kontak
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-white/80">
              <li>
                Telepon:{" "}
                <a
                  href={`tel:${NEXTGEN_CONTACT.phone.replace(/[\s()+-]/g, "")}`}
                  className="hover:text-white font-medium transition"
                >
                  {NEXTGEN_CONTACT.phone}
                </a>
              </li>
              <li>
                Email:{" "}
                <a
                  href={`mailto:${NEXTGEN_CONTACT.email}`}
                  className="hover:text-white font-medium transition"
                >
                  {NEXTGEN_CONTACT.email}
                </a>
              </li>
              <li>{NEXTGEN_CONTACT.address}</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/15 text-center text-xs text-white/75">
          &copy; 2026 NextGen. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
