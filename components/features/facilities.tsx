export default function Facilities() {
  const facilities = [
    {
      title: "Lab Komputer Modern",
      description: "Akses unit komputer dengan spesifikasi tinggi untuk editing, coding, dan riset digital yang optimal.",
      span: "md:col-span-1"
    },
    {
      title: "Smart LMS & Monitoring",
      description: "Pantau progress belajar dan presensi secara real-time melalui dashboard interaktif.",
      span: "md:col-span-2"
    },
    {
      title: "Ruang Kelas Multimedia",
      description: "Kelas interaktif dilengkapi Smart TV dan sistem audio canggih.",
      span: "md:col-span-2"
    },
    {
      title: "Digital Library & Lounge",
      description: "Koleksi ribuan buku digital, jurnal, dan modul eksklusif dalam ruang santai.",
      span: "md:col-span-1"
    }
  ];

  return (
    <section className="py-24 px-6 bg-white" id="fasilitas">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-poppins font-bold text-ink mb-6">
            Fasilitas Modern untuk Masa Depan
          </h2>
          <p className="text-lg text-text-muted max-w-2xl mx-auto">
            Lingkungan belajar terbaik dengan infrastruktur digital yang mendukung potensi maksimal setiap siswa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-70">
          {facilities.map((facility, index) => (
            <div
              key={index}
              className={`${facility.span} p-8 rounded-3xl flex flex-col justify-end transition-transform hover:scale-[1.01] relative overflow-hidden bg-white border border-border min-h-70`}
            >
              <img
                src="/assets/kelas.jpg"
                alt={facility.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <h3 className="text-2xl font-poppins font-bold text-white mb-3 z-10 relative drop-shadow-md">
                {facility.title}
              </h3>
              <p className="text-white/90 font-medium z-10 relative drop-shadow-md">
                {facility.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}