import InteractiveImageBentoGallery from "@/components/ui/bento-gallery"

export default function Facilities() {
  const facilities = [
    {
      id: 1,
      title: "Lab Komputer & Coding",
      desc: "Ruang komputer high-end untuk belajar coding, digital design, dan riset.",
      url: "/assets/kelas.jpg",
      span: "md:col-span-1 md:row-span-1",
    },
    {
      id: 2,
      title: "Ruang Kelas Multimedia",
      desc: "Kelas interaktif dengan Smart TV dan audio visual imersif.",
      url: "/assets/kelas.jpg",
      span: "md:col-span-2 md:row-span-2",
    },
    {
      id: 3,
      title: "Perpustakaan Digital",
      desc: "Akses ribuan modul, e-book, dan jurnal belajar secara daring.",
      url: "/assets/kelas.jpg",
      span: "md:col-span-1 md:row-span-1",
    },
    {
      id: 5,
      title: "Lounge Diskusi",
      desc: "Area santai dan kolaboratif untuk bertukar ide antar siswa dan tutor.",
      url: "/assets/kelas.jpg",
      span: "md:col-span-1 md:row-span-1 md:col-start-1 md:row-start-2",
    },
    {
      id: 7,
      title: "Area Seni & Kreativitas",
      desc: "Ruang ekspresi seni, musik, dan kegiatan kreatif siswa.",
      url: "/assets/kelas.jpg",
      span: "md:col-span-1 md:row-span-1 md:col-start-4 md:row-start-2",
    },
  ]

  return (
    <div id="fasilitas" className="w-full bg-white scroll-mt-24">
      <InteractiveImageBentoGallery
        imageItems={facilities}
        title="Fasilitas Modern untuk Masa Depan"
        description="Lingkungan belajar terbaik dengan infrastruktur digital yang mendukung potensi maksimal setiap siswa."
      />
    </div>
  )
}
