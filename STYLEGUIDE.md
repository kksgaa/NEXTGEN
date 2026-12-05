# STYLEGUIDE — Tampilan Website NextGen

> **Fungsi file ini:** menjelaskan *bagaimana tampilannya*. Semua nilai warna/ukuran dipakai sebagai **design token** (CSS variable / Tailwind theme). Jangan menulis nilai hex langsung di komponen.
> Versi 0.2 — palet diambil dari **logo resmi NextGen** (diukur langsung dari gambar logo), lalu dilengkapi varian gelap agar lolos kontras aksesibilitas.

## 1. Identitas Visual dari Logo

Logo NextGen berupa huruf **N** dan **G** yang tersusun dari blok-blok puzzle berwarna (gaya blok kode seperti Scratch, dengan label "MOVE 10 STEPS" dan simbol `</>`). Ini mewakili program unggulan **coding** dan belajar yang menyenangkan. Latar pendukungnya adalah **doodle garis hitam di atas putih** (pensil, pulpen, spiral, `{}`, `[]`, `a+b=c`, bintang, tanda tanya).

**Karakter yang dibawa ke UI:**
- Ceria dan berwarna, tetapi **latar putih bersih** agar warna logo menonjol.
- **Bentuk membulat** (pill, sudut besar) dan **potongan puzzle/blok** sebagai motif.
- **Doodle garis** hanya sebagai hiasan di area promosi (landing), bukan di dashboard.
- Warna dipakai bergiliran dan bermakna, bukan semua sekaligus di satu komponen.

**Aturan penggunaan logo**
- Pakai file logo **transparan (SVG/PNG)**. `[PERLU KONFIRMASI]` Gambar yang diberikan berupa banner JPG dengan doodle di belakang logo; mohon minta PIC file logo terpisah (SVG/PNG transparan) dan, bila ada, versi doodle tanpa logo.
- Beri ruang bebas di sekeliling logo minimal sebesar tinggi huruf "N" / 2.
- Ukuran minimum: 32px tinggi (header), 24px (favicon/ikon kecil).
- Jangan mengubah warna, memiringkan, memberi bayangan, atau menaruh logo di atas latar ramai (doodle rapat atau foto).
- Di header: logo + nama "NextGen" bisa ditulis bersebelahan. Favicon: huruf N dari logo.

## 2. Prinsip Desain
1. **Sederhana untuk pengguna kertas.** Admin & pengajar terbiasa formulir/Excel: satu layar = satu tugas.
2. **Mobile-first** (mulai 360px).
3. **Ramah anak, tetap profesional.** Landing page ceria; dashboard tenang dan fungsional.
4. **Jelas, bukan hias.** Status, error, dan aksi utama langsung terlihat.
5. **Bahasa Indonesia** untuk seluruh teks antarmuka.

## 3. Warna (Design Tokens)

### 3.1 Warna logo (hasil pengukuran) dan turunannya

| Nama | Logo (500) | Gelap (700) | Terang (50) | Peran di UI |
|---|---|---|---|---|
| **Biru** | `#247EB8` | `#185A87` | `#E6F1F8` | **Primer**: tombol utama, link, navigasi aktif |
| **Oranye** | `#E46C1C` | `#B5500E` | `#FCEBDD` | **Aksen/CTA**: tombol ajakan di landing, sorotan |
| **Kuning** | `#F7BB1F` | `#8A5A00` | `#FEF5DC` | Hiasan, highlight, status Izin |
| **Hijau** | `#84BC44` | `#4A7A1C` | `#EDF6E1` | Sukses, status Hadir |
| **Teal** | `#3AADA6` | `#1F7A75` | `#E3F4F3` | Info, status Sakit, hiasan |
| **Ungu** | `#70458C` | `#5A3573` | `#EFE8F4` | Hiasan, program Coding |
| **Merah** *(bukan dari logo)* | `#C62828` | — | `#FBE9E9` | **Error/bahaya**, status Alpa, hapus |

Merah ditambahkan karena oranye logo terlalu dekat dengan peringatan/aksen dan tidak cukup jelas sebagai tanda error.

### 3.2 Token yang dipakai komponen

```css
:root {
  /* Brand */
  --color-primary:        #1E6EA3; /* biru logo, digelapkan agar teks putih 5.5:1 */
  --color-primary-hover:  #185A87;
  --color-primary-soft:   #E6F1F8;
  --color-brand-blue:     #247EB8; /* warna logo asli: hanya untuk dekorasi/ilustrasi/ukuran besar */
  --color-accent:         #E46C1C; /* oranye logo: dekorasi, ikon, garis sorot */
  --color-accent-strong:  #B5500E; /* tombol CTA berlatar oranye (teks putih 5.1:1) */
  --color-accent-soft:    #FCEBDD;

  /* Warna logo lain (dekorasi & status) */
  --color-yellow: #F7BB1F;  --color-yellow-strong: #8A5A00;  --color-yellow-soft: #FEF5DC;
  --color-green:  #84BC44;  --color-green-strong:  #4A7A1C;  --color-green-soft:  #EDF6E1;
  --color-teal:   #3AADA6;  --color-teal-strong:   #1F7A75;  --color-teal-soft:   #E3F4F3;
  --color-purple: #70458C;  --color-purple-strong: #5A3573;  --color-purple-soft: #EFE8F4;

  /* Netral */
  --color-bg:           #FFFFFF; /* latar putih bersih seperti logo */
  --color-bg-muted:     #F6F8FA; /* latar dashboard */
  --color-surface:      #FFFFFF;
  --color-border:       #E2E8F0;
  --color-ink:          #0F172A; /* teks utama + warna garis doodle */
  --color-text-muted:   #475569;

  /* Semantik */
  --color-success: var(--color-green-strong);   --color-success-soft: var(--color-green-soft);
  --color-warning: var(--color-yellow-strong);  --color-warning-soft: var(--color-yellow-soft);
  --color-info:    var(--color-teal-strong);    --color-info-soft:    var(--color-teal-soft);
  --color-danger:  #C62828;                     --color-danger-soft:  #FBE9E9;
}
```
Peta ke Tailwind: daftarkan token di `theme.extend.colors` (atau `@theme`) sehingga kelas seperti `bg-primary`, `text-ink`, `bg-success-soft` tersedia.

### 3.3 Aturan kontras (wajib)
- Teks biasa ≥ **4.5:1**, teks besar & elemen grafis ≥ **3:1** terhadap latarnya.
- **Jangan** memakai warna logo 500 untuk teks di atas putih: kuning (1.7:1), hijau (2.3:1), teal (2.7:1), oranye (3.3:1) dan biru logo (4.4:1) tidak lolos untuk teks kecil. Gunakan varian `strong`/700.
- Teks di atas **kuning logo** memakai `--color-ink` (10:1), bukan putih.
- Tombol primer: latar `--color-primary`, teks putih (5.5:1). Tombol CTA oranye: latar `--color-accent-strong`, teks putih (5.1:1).
- Warna tidak boleh jadi satu-satunya penanda; selalu sertakan **label teks** dan ikon.

### 3.4 Badge status presensi

| Status | Teks | Latar | Ikon | Rasio teks/latar |
|---|---|---|---|---|
| **Hadir** | `green-strong` | `green-soft` | centang | 4.6:1 |
| **Izin** | `yellow-strong` | `yellow-soft` | surat | 5.5:1 |
| **Sakit** | `teal-strong` | `teal-soft` | plester | 4.5:1 |
| **Alpa** | `danger` | `danger-soft` | silang | 4.8:1 |

### 3.5 Warna grafik
Urutan seri: `primary` (biru) → `accent` (oranye) → `green-strong` → `purple` → `teal-strong`. **Hindari kuning** untuk garis/batang tipis (kontras rendah); bila perlu pakai `yellow-strong`. Beri pola/label langsung bila lebih dari 3 seri. Rekap status presensi memakai warna yang sama dengan badge (Hadir=hijau, Izin=kuning tua, Sakit=teal, Alpa=merah).

## 4. Tipografi
- **Judul:** *Poppins* (geometris-bulat, selaras bentuk logo), berat 600–700.
- **Isi/UI:** *Inter*, berat 400–600. Fallback: `system-ui, sans-serif`.
- Muat lewat `next/font` (self-host) agar cepat. Jika ingin satu font saja, pakai Inter untuk semuanya.

| Peran | Ukuran (mobile → desktop) | Berat | Font |
|---|---|---|---|
| H1 (hero) | 32 → 48px | 700 | Poppins |
| H2 | 24 → 32px | 700 | Poppins |
| H3 | 18 → 22px | 600 | Poppins |
| Body | 16px | 400 | Inter |
| Small / caption | 14px | 400 | Inter |
| Tombol / label | 14–16px | 600 | Inter |

Tinggi baris body 1.5; panjang baris ≤ 75 karakter; angka tabel `tabular-nums`.

## 5. Bentuk, Spasi, Bayangan, Motif
- Skala spasi 4px: `4, 8, 12, 16, 24, 32, 48, 64`.
- Radius (lebih bulat mengikuti logo): input/tombol `12px`, kartu `16px`, modal `20px`, badge/chip `9999px`.
- Bayangan tipis: `0 1px 3px rgba(15,23,42,.08)` (kartu), `0 8px 24px rgba(15,23,42,.12)` (modal).
- Lebar konten maks `1200px`; padding horizontal 16px (mobile) / 24px (desktop).
- **Motif puzzle:** kartu program boleh memakai tab/lekuk puzzle kecil di sudut atau garis penghubung berujung lingkaran (seperti konektor di logo). Gunakan hemat, hanya di landing.
- **Garis aksen:** bilah warna 4px di atas kartu program (Calistung=biru, Bahasa Inggris=hijau, Tutor VIP=oranye, Coding=ungu).

## 6. Pola Doodle (Latar Landing)
- Garis hitam `--color-ink`, goresan tipis, di atas putih.
- Dipakai **hanya** di hero dan pembatas bagian landing, dengan **opacity 6–10%** agar teks tetap terbaca.
- **Dilarang** di belakang form, tabel, dashboard, chatbot, atau teks padat.
- Rakit sebagai ubin berulang (SVG/WebP). Jika memakai gambar banner yang diberikan: kompres ke WebP ≤ 200 KB dan **jangan** jadikan latar bersamaan dengan logo kedua; logo sudah ada di tengah gambar itu. `[PERLU KONFIRMASI]` versi doodle tanpa logo.
- Hormati `prefers-reduced-motion`; doodle statis (tanpa animasi) kecuali hero, animasi ≤ 200 ms.

## 7. Breakpoint
`sm 640` · `md 768` · `lg 1024` · `xl 1280`. Rancang mulai 360px; tidak ada scroll horizontal pada halaman (tabel lebar scroll di dalam wadahnya).

## 8. Komponen

### Tombol
- **Primer:** latar `primary`, teks putih. Satu per layar/bagian.
- **CTA (landing):** latar `accent-strong`, teks putih, bentuk pill, ikon opsional.
- **Sekunder:** outline `primary`, teks `primary`.
- **Bahaya:** latar `danger`, teks putih; selalu dengan dialog konfirmasi.
- Tinggi minimal **44px**. State: default, hover, focus (ring 2px `primary` + offset 2px), disabled, loading (spinner + teks tetap).

### Form
- Label di atas input, bukan placeholder-only. Tanda wajib `*`.
- Error di bawah input: `danger` + ikon, teks spesifik ("Nama siswa wajib diisi").
- Validasi saat blur dan submit; input pengguna dipertahankan saat error.
- Fokus input: border `primary` + ring.

### Tabel & Daftar
- Desktop: tabel, header lengket, baris zebra halus (`bg-muted`), aksi di kanan.
- Mobile: **daftar kartu**. Paginasi & pencarian di atas tabel (debounce).

### Kartu ringkasan (dashboard)
Angka besar (H2), label kecil, ikon di dalam lingkaran berwarna `*-soft`. Kartu 1 = biru, 2 = hijau, 3 = oranye, 4 = ungu. Maks 4 sebaris di desktop, 2 di mobile.

### Grafik
Recharts; garis tipis, tanpa 3D, grid horizontal halus; judul, label sumbu, legenda, tooltip, **empty state**; warna sesuai §3.5.

### Navigasi
- Landing: header lengket putih (logo, menu bagian, tombol "Masuk" primer).
- Dashboard: sidebar (desktop) / bottom bar atau drawer (mobile). Item aktif: latar `primary-soft`, teks `primary`, garis kiri 3px `primary`.

### Presensi (komponen kunci)
- Baris siswa dengan **segmented control** 4 pilihan berukuran besar, warna sesuai §3.4 saat terpilih.
- Tombol "Tandai semua Hadir" di atas daftar; penghitung "24/30 sudah diisi".
- Tombol Simpan lengket di bawah (mobile).
- Unggah foto: area drop + pratinjau, info "JPG/PNG/WebP, maks 2 MB", opsional.

### Chatbot widget
- Tombol bulat mengambang kanan-bawah, latar `accent-strong`, ikon chat putih.
- Panel 360×520px (desktop), layar penuh (mobile). Header latar `primary` bertuliskan "Tanya NextGen".
- Gelembung pengguna kanan (`primary`, teks putih), bot kiri (`surface` + border). Indikator mengetik.
- Chip saran: "Program apa saja?", "Jam operasional?", "Di mana lokasinya?".
- Disclaimer kecil: "Jangan masukkan data pribadi."

### Feedback sistem
- **Toast** sukses/gagal (3–5 detik); **dialog konfirmasi** untuk aksi destruktif; **skeleton** saat memuat; spinner pada tombol.

## 9. State Wajib di Setiap Halaman Data
| State | Perilaku |
|---|---|
| Loading | Skeleton |
| Empty | Ilustrasi garis sederhana bergaya doodle + teks, mis. "Riwayat kehadiran belum tersedia" |
| Error | Pesan ramah + tombol "Coba lagi" |
| 403/404 | Halaman khusus dengan tautan kembali ke beranda role |

## 10. Landing Page — Struktur Visual
1. **Hero:** latar putih + doodle tipis (6–10%), logo/judul besar, subjudul, CTA oranye "Tanya Kami" (membuka chatbot) + tombol sekunder "Lihat Program".
2. **Tentang:** 2–3 kalimat + ikon poin keunggulan dalam lingkaran warna logo.
3. **Program:** 4 kartu dengan garis aksen warna (Calistung, Bahasa Inggris, Tutor VIP, Coding 3 bulan).
4. **Jenjang:** chip pill Preschool, TK, SD, SMP, SMA, masing-masing satu warna logo.
5. **Jam operasional & Lokasi:** tabel jam + peta/gambar peta + alamat teks.
6. **CTA akhir:** pita warna `primary-soft` dengan tombol hubungi/tanya chatbot.
7. **Footer:** logo, alamat, tautan Instagram `[PERLU KONFIRMASI]`.
Foto/ilustrasi: milik NextGen atau bebas hak cipta; tidak boleh memuat foto anak asli tanpa izin.

## 11. Aksesibilitas
- Semua gambar punya `alt`; ikon dekoratif `aria-hidden`; doodle latar `aria-hidden`/CSS background.
- Navigasi keyboard penuh, focus ring terlihat, urutan tab logis.
- Form terhubung label, error dibacakan (`aria-describedby`, `role="alert"`).
- Gunakan elemen semantik atau ARIA yang benar.
- Target sentuh ≥ 44px.

## 12. Nada Bahasa (Microcopy)
- Sopan, singkat, hangat; gunakan "Anda".
- Tombol berupa kata kerja: "Simpan presensi", "Tambah siswa", "Masuk".
- Error: sebut masalah + cara memperbaiki. Sukses: konfirmasi singkat ("Presensi tersimpan").
- Hindari istilah teknis di UI pengguna.
- Format tanggal `Senin, 8 Desember 2026`; waktu 24 jam `15.30`; zona WITA.

## 13. Checklist Review Visual
- [ ] Semua warna/spasi memakai token (tanpa hex langsung)
- [ ] Warna logo 500 tidak dipakai sebagai teks kecil di atas putih
- [ ] Kontras teks ≥ 4.5:1, grafis ≥ 3:1
- [ ] Target sentuh ≥ 44px
- [ ] Diuji di 360px dan 1280px
- [ ] Loading/empty/error ada
- [ ] Status presensi memakai label + ikon, bukan hanya warna
- [ ] Doodle hanya di landing dan tidak di belakang teks padat
- [ ] Logo dipakai dari file asli tanpa modifikasi
- [ ] Teks UI dalam bahasa Indonesia
