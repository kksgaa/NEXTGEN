export interface NextGenContact {
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: Array<{ days: string; time: string; status: "Buka" | "Tutup"; note: string }>;
}

// Sumber: footer.tsx (alamat, telepon, email) dan schedule-location.tsx (jam operasional).
// Digunakan chatbot agar jawaban kontak/jam selalu memakai satu data resmi, bukan teks karangan.
export const NEXTGEN_CONTACT: NextGenContact = {
  name: "NextGen",
  address:
    "Jl. Jakarta, Perum Korpri Blok AB No. 8, Kel. Loa Bakung, Kec. Sungai Kunjang, Kota Samarinda, Kalimantan Timur",
  phone: "+62 877-6689-2354",
  email: "info@nextgen.id",
  hours: [
    { days: "Senin - Jumat", time: "08.00 - 18.00 WITA", status: "Buka", note: "Sesi Pagi & Siang/Sore" },
    { days: "Sabtu", time: "08.30 - 16.00 WITA", status: "Buka", note: "Kelas Intensif & Sesi Privat" },
    { days: "Minggu & Libur Nasional", time: "Tutup", status: "Tutup", note: "Kelas tatap muka libur; Nexplore & portal tetap aktif" },
  ],
};
