import { NEXTGEN_CONTACT } from "@/lib/contact";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4">NextGen</h3>
            <p className="text-sm leading-relaxed">
              Bimbingan belajar untuk masa depan cerah. Calistung, Bahasa Inggris, Tutor VIP, dan Coding.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-base font-semibold text-white mb-4">Tautan Cepat</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#tentang" className="hover:text-white transition">Tentang</a></li>
              <li><a href="#program-jenjang" className="hover:text-white transition">Program & Jenjang</a></li>
              <li><a href="#jadwal" className="hover:text-white transition">Lokasi & Jam</a></li>
              <li><a href="#faq" className="hover:text-white transition">FAQ</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-base font-semibold text-white mb-4">Kontak</h4>
            <ul className="space-y-2 text-sm">
              <li>
                Telepon:{" "}
                <a href={`tel:${NEXTGEN_CONTACT.phone.replace(/[\s()+-]/g, "")}`} className="hover:text-white transition">
                  {NEXTGEN_CONTACT.phone}
                </a>
              </li>
              <li>
                Email:{" "}
                <a href={`mailto:${NEXTGEN_CONTACT.email}`} className="hover:text-white transition">
                  {NEXTGEN_CONTACT.email}
                </a>
              </li>
              <li>{NEXTGEN_CONTACT.address}</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-700 text-center text-sm">
          &copy; 2026 NextGen. All rights reserved.
        </div>
      </div>
    </footer>
  );
}