# **CAPSTONE ASAH DICODING**

# NextGen
<img width="1876" height="720" alt="logoteks_nextgen_transparan" src="https://github.com/user-attachments/assets/cbadfbc5-f563-4f1c-99e3-69fc3ab6feac" />

Platform web bimbingan belajar tatap muka untuk NextGen Academy di Samarinda, Kalimantan Timur. Aplikasi ini menggabungkan halaman profil publik, asisten AI **Nexplore** berbasis Botpress, alur pendaftaran daring, dan tiga portal terpisah untuk Orang Tua, Pengajar, serta Pengelola.

## Identitas Proyek

| Keterangan | Detail |
| --- | --- |
| ID Tim | A26-CS009 |
| Nama UMKM | NextGen |
| Nama Produk dan Judul Use Case | Digitalisasi Administrasi dan Perluasan Jangkauan Pemasaran Bimbingan Belajar NextGen |
| Advisor | Raden Rogers Dwiputra Setiady |

## Anggota Tim

| No | ID Peserta | Nama | Peran | Status |
| --- | --- | --- | --- | --- |
| 1 | DS269B6Y1298 | Nabil Daffa Athalasyah | Data Science Specialist | Aktif |
| 2 | FS269B6Y1799 | Yudha Tri Atmaja | AI Full-Stack Developer | Aktif |
| 3 | FS269B6Y1139 | Muhammad Fakhri Al-Kautsar | AI Full-Stack Developer | Aktif |
| 4 | DS323B6X1735 | Triyanti Aulia | Data Science Specialist | Aktif |
| 5 | AE269B6Y1540 | Reswara Ganendra Rashi Dewa | Next-Gen AI Engineer | Aktif |
| 6 | AE269B6Y0664 | Ghifari Al-Azhar | Next-Gen AI Engineer | Aktif |

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Arsitektur dan Teknologi](#arsitektur-dan-teknologi)
- [Struktur Proyek](#struktur-proyek)
- [Integrasi dan Data](#integrasi-dan-data)
- [Endpoint API](#endpoint-api)
- [User Interface dan Sistem Desain](#user-interface-dan-sistem-desain)
- [Program Belajar](#program-belajar)
- [Instalasi dan Konfigurasi Lokal](#instalasi-dan-konfigurasi-lokal)
- [Cara Menjalankan Aplikasi](#cara-menjalankan-aplikasi)
- [Catatan Teknis dan Keterbatasan Saat Ini](#catatan-teknis-dan-keterbatasan-saat-ini)
- [Kontak dan Jam Operasional](#kontak-dan-jam-operasional)

## Fitur Utama

- **Halaman Publik (`/`)**: Profil lembaga, daftar program dan jenjang, fasilitas, jadwal dan peta lokasi, FAQ berkategori, serta widget chatbot AI.
<img width="960" height="480" alt="Landing-page-hero" src="https://github.com/user-attachments/assets/b6e1e146-b745-4aa2-b34b-33f0cdaac222" />

<img width="960" height="480" alt="landing-page-tentang" src="https://github.com/user-attachments/assets/f7caade8-8248-41d5-9b8e-7b702e30b46b" />

<img width="960" height="481" alt="landing-page-program" src="https://github.com/user-attachments/assets/86186fc6-2a2c-4925-a452-e636111d9a7d" />

<img width="960" height="481" alt="landing-page-jadwallokasi" src="https://github.com/user-attachments/assets/2938d123-5289-4dbe-993c-088e263fe989" />

<img width="960" height="479" alt="landing-page-faq" src="https://github.com/user-attachments/assets/fe1fb2f3-11c5-4323-9049-bde765039d08" />

- **Autentikasi Multi-Peran (`/login`, `/register`)**: Masuk dan daftar untuk peran Orang Tua, Pengajar, dan Pengelola dalam satu antarmuka slider. Akun Pengajar baru masuk status menunggu persetujuan Pengelola sebelum mengakses panel.

<img width="960" height="479" alt="halaman-register" src="https://github.com/user-attachments/assets/658b2f1b-bdac-4006-bde3-9a6aa6e31b3d" />

<img width="960" height="481" alt="login" src="https://github.com/user-attachments/assets/53e90692-125d-41fd-ac52-ce5eaaeadb69" />

- **Portal Orang Tua (`/parent`)**: Onboarding pendaftaran 3 langkah, unggah bukti pembayaran (Transfer Bank, QRIS, atau Cash), pemantauan status persetujuan, tambah anak, tambah kelas untuk anak yang terdaftar, unggah ulang bukti bayar, pembaruan **Data Siswa & Wali** yang otomatis tersinkronisasi ke database (`orang_tua`, `siswa`, `users`), cookie sesi, serta tampilan Dashboard, dan pemantauan jadwal serta presensi anak.

<img width="1920" height="960" alt="image" src="https://github.com/user-attachments/assets/9b90ee63-cf8d-45cb-8e9d-6f6016fe069d" />

<img width="1920" height="963" alt="image" src="https://github.com/user-attachments/assets/6460af38-0254-4e69-8a35-b48342714803" />

<img width="1920" height="955" alt="image" src="https://github.com/user-attachments/assets/f939937d-537b-499a-9982-c7a310358d19" />

<img width="1920" height="959" alt="image" src="https://github.com/user-attachments/assets/38b5bab5-1936-4712-80ca-f2450a25f6f7" />

<img width="1920" height="961" alt="image" src="https://github.com/user-attachments/assets/a800c8bf-5619-4b9f-a544-1fa266b2db77" />

- **Portal Pengajar (`/teacher`)**: Validasi status akun secara langsung (menunggu, ditolak, dinonaktifkan, atau terhapus), kalender mengajar (mode Hari 24 jam, Pekan, dan Bulan), pengelolaan kelas dan presensi siswa berurutan per pertemuan (Hadir, Izin, Sakit, Alpa) beserta materi dan foto, serta presensi pengajar.
<img width="1920" height="963" alt="image" src="https://github.com/user-attachments/assets/f04c43eb-e8b7-4c8c-8398-e22ad51aa04e" />

<img width="1920" height="956" alt="image" src="https://github.com/user-attachments/assets/00ad129c-76fc-41f2-af7d-ce983f4d1824" />

<img width="1920" height="953" alt="image" src="https://github.com/user-attachments/assets/1096fdce-f277-4fa2-bd09-84d51794c0dc" />

- **Portal Pengelola (`/admin`)**: Dashboard analitik berbasis grafik, verifikasi pendaftaran dan pembayaran, manajemen data siswa, manajemen kelas dan jadwal, kalender jadwal lembaga, serta persetujuan dan pengelolaan akun pengajar.
<img width="960" height="480" alt="halaman-pengelola" src="https://github.com/user-attachments/assets/8a3c40f3-3449-4bb1-b9e4-4de15bd51e86" />

<img width="1920" height="952" alt="image" src="https://github.com/user-attachments/assets/1b12889f-0c54-46ca-b825-1aca58aa31e6" />

<img width="1920" height="959" alt="image" src="https://github.com/user-attachments/assets/9166b078-1ebb-4685-926d-83767ac43836" />

<img width="1920" height="956" alt="image" src="https://github.com/user-attachments/assets/2a89087f-476d-4493-9022-c908d4fffacb" />

<img width="1920" height="965" alt="image" src="https://github.com/user-attachments/assets/3e1e6572-6968-495f-bde7-56a29ea6ab28" />

<img width="1920" height="963" alt="image" src="https://github.com/user-attachments/assets/de4e1d5b-e6b9-4976-acac-18c49e572476" />

- **Asisten Virtual NextGen (Botpress Webchat — Nexplore)**: Widget bubble **Nexplore** dari Botpress terpasang di landing page (`/`) sebagai provider default dengan pesan proaktif otomatis. Widget kustom lama berbasis `/api/chat` (WebGL orb) tetap dipertahankan dan bisa diaktifkan kembali melalui saklar environment `NEXT_PUBLIC_CHATBOT_PROVIDER="custom"`.
<img width="960" height="480" alt="nexplore" src="https://github.com/user-attachments/assets/65f25030-1aad-4a18-9308-a1e287f81b7a" />

<img width="1920" height="960" alt="image" src="https://github.com/user-attachments/assets/6abd5a3f-6049-4070-80f1-935e1405572e" />

## Arsitektur dan Teknologi

Aplikasi dibangun dengan pendekatan full-stack Next.js App Router. Halaman publik merender komponen server dan klien, sedangkan ketiga portal berjalan sebagai halaman klien yang berkomunikasi dengan Route Handlers di bawah `app/api/` dan terhubung ke PostgreSQL (Supabase) melalui paket `pg`.

| Lapisan | Teknologi | Versi (`package.json`) | Peran dalam Proyek |
| --- | --- | --- | --- |
| Framework | Next.js (App Router + Turbopack) | `16.4.6` | Routing halaman, Route Handlers API, SSR/CSR, optimasi aset |
| UI Library | React / React DOM | `19.3.0` | Komponen antarmuka dan manajemen state |
| Bahasa | TypeScript | `^5` | Tipe statis dengan mode `strict` dan alias `@/*` |
| Styling | Tailwind CSS / `@tailwindcss/turbopack` | `4.3.3` | Utility styling dan token desain `@theme` |
| Database | PostgreSQL via `pg` | `^8.23.1` | Koneksi pool langsung ke database Supabase/PostgreSQL |
| Chatbot (Default) | Botpress Edge Webchat | Hosted | Widget bubble **Nexplore** di landing page via `components/features/botpress-webchat.tsx` dan `lib/chatbot.ts` |
| AI SDK (Legacy) | `@google/generative-ai` | `^0.24.1` | Dipakai oleh `/api/chat` (`gemini-3.5-flash-lite`) saat `NEXT_PUBLIC_CHATBOT_PROVIDER="custom"` |
| Validasi | Zod | `^4.6.7` | Validasi payload request pada `/api/chat` |
| Grafik | Recharts | `^3.11.3` | Visualisasi analitik pada `DashboardTab` Pengelola |
| Animasi & Scroll | `framer-motion`, `motion`, `gsap`, `lenis` | `^14.14.0`, `^14.14.0`, `^3.15.1`, `^1.3.29` | Transisi UI, efek animasi, dan smooth scrolling |
| Ikon | `lucide-react` | `^0.460.0` | Ikon antarmuka konsisten di seluruh halaman |
| Linting | ESLint / `eslint-config-next` | `^9` / `16.4.6` | Pemeriksaan kualitas kode dan aturan Next.js |

Konfigurasi inti pada `next.config.ts`:

- `cacheComponents: true`
- `partialPrefetching: true`
- Loader Turbopack untuk file `*.css` menggunakan `@tailwindcss/turbopack`

## Struktur Proyek

```text
.
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   ├── loading.tsx
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── admin/
│   │   ├── loading.tsx
│   │   └── page.tsx
│   ├── parent/
│   │   ├── loading.tsx
│   │   └── page.tsx
│   ├── teacher/
│   │   ├── loading.tsx
│   │   └── page.tsx
│   ├── api/
│   ├── globals.css
│   ├── layout.tsx
│   ├── loading.tsx
│   └── page.tsx
├── components/
│   ├── features/
│   │   ├── admin/
│   │   ├── auth/auth-slider.tsx
│   │   ├── parent/
│   │   ├── teacher/
│   │   ├── about.tsx
│   │   ├── botpress-webchat.tsx
│   │   ├── chatbot-widget.tsx
│   │   ├── facilities.tsx
│   │   ├── footer.tsx
│   │   ├── hero.tsx
│   │   ├── levels.tsx
│   │   ├── navbar.tsx
│   │   ├── programs-and-levels.tsx
│   │   ├── schedule-location.tsx
│   │   └── section-chips.tsx
│   ├── providers/
│   │   ├── lenis-provider.tsx
│   │   └── panel-smooth-scroll.tsx
│   └── ui/
│       ├── ai-chat-card-utils/use-typewriter.ts
│       ├── ai-chat-card.tsx
│       ├── animated-title.tsx
│       ├── bento-gallery.tsx
│       ├── faq-tabs.tsx
│       ├── flow-button.tsx
│       ├── live-orb.tsx
│       ├── logout-confirm-modal.tsx
│       └── page-skeletons.tsx
├── lib/
│   ├── constants/faq.ts
│   ├── chatbot.ts
│   ├── contact.ts
│   ├── db-repository.ts
│   ├── db.ts
│   ├── parent-store.ts
│   ├── password.ts
│   ├── server-store.ts
│   ├── use-lock-body-scroll.ts
│   └── utils.ts
├── public/assets/
├── eslint.config.mjs
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Integrasi dan Data

### 1. Database PostgreSQL (Supabase)

Koneksi dikelola di `lib/db.ts` menggunakan `pg.Pool` bertipe singleton pada `globalThis.__nextgenPgPool` dengan pengaturan:

- `ssl: { rejectUnauthorized: false }`
- `max: 10` koneksi
- `idleTimeoutMillis: 30000`
- `connectionTimeoutMillis: 8000`

Fungsi `isDatabaseConfigured()` memeriksa apakah `DATABASE_URL` terisi dan tidak lagi mengandung placeholder `[YOUR-DATABASE-PASSWORD]`.

Query pada `lib/db-repository.ts` mengakses 12 tabel dan 2 view pada schema `public`:

- **Tabel**: `users`, `orang_tua`, `siswa`, `tutor`, `kelas`, `mapel`, `kelas_mapel`, `jadwal`, `pendaftaran`, `pembayaran`, `sesi`, `presensi`
- **View analitik**: `vw_rekap_kehadiran_kelas_bulan`, `vw_rekap_kehadiran_siswa`

Penyesuaian skema tambahan pada Supabase mencakup:

- Kolom pada `public.users`: `password_hash`, `status_verifikasi`, `catatan_penolakan`
- Kolom pada `public.orang_tua`: `no_wa`, `alamat`, `hubungan_wali` (default `'Wali'`)
- Kolom pada `public.siswa`: `tgl_lahir`, `asal_sekolah`, `catatan`
- Kolom pada `public.pendaftaran`: `jadwal_pilihan`, `catatan_admin`
- Tabel `public.pembayaran` dengan constraint unik pada `enrollment_id`, kolom `metode` (`transfer`, `qris`, `cash`), `status` (`pending`, `verified`, `rejected`), serta index `idx_pembayaran_enrollment_id`

### 2. Autentikasi, Kata Sandi, dan Sesi

- Kata sandi di-hash menggunakan `crypto.scryptSync` (`KEY_LEN = 64`) dengan salt acak 16 byte dan disimpan dalam format `scrypt$<salt>$<hashHex>` (`lib/password.ts`). Verifikasi memakai `crypto.timingSafeEqual`.
- Panjang minimal kata sandi saat pendaftaran dan ubah kata sandi adalah 8 karakter.
- Cookie sesi bernama `nextgen_auth_session` dengan opsi `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, dan masa berlaku 7 hari.
- Sisi klien mencerminkan sesi pada `localStorage` (`nextgen_session`), menyimpan metadata profil lokal (`nextgen_profile_meta`), menyimpan pilihan program/jenjang sementara (`nextgen_preselected_program`, `nextgen_preselected_level`), dan menyimpan tab aktif panel pada `sessionStorage` (`nextgen_tab_admin`, `nextgen_tab_teacher`, `nextgen_tab_parent`).

### 3. Integrasi Chatbot AI (Botpress Webchat — Nexplore)

Secara default, landing page (`/`) memuat chatbot **Nexplore** dari Botpress sebagai widget bubble melalui `components/features/botpress-webchat.tsx` dan konfigurasi di `lib/chatbot.ts`:

- **Konfigurasi publik** (`lib/chatbot.ts`): `RUNTIME_URL` (`https://vdk-viber-runtime-prod.bot.botpress.host`) dan `BOT_ID` (`a8760c1b-7500-4884-bae1-6ef1bb83a2fd`) bersifat publik (bukan secret key). Tersedia juga `BRAND_COLOR_OVERRIDE` (default kosong) bila warna bubble ingin ditimpa.
- **Pemuatan & guard**: CSS dimuat dengan `<link rel="stylesheet" href=... precedence="default" />` dan skrip dengan `<Script strategy="lazyOnload" />`. Guard `window.__nextgenWebchatMounted` mencegah dobel mount (StrictMode/dev dan navigasi balik).
- **Cakupan halaman**: Hanya dipasang di `app/page.tsx`, **tidak** di `app/layout.tsx`, `/admin`, `/parent`, `/teacher`, atau halaman auth.
- **Saklar provider (`NEXT_PUBLIC_CHATBOT_PROVIDER`)**:
  - `"botpress"` *(default)*: merender `<BotpressWebchat />`. Tombol pemicu chat (`openChat(question?)` dari kartu program dan FAQ) membuka tautan WhatsApp (`wa.me` dari `lib/contact.ts`) dengan pesan awal terisi di tab baru (`rel="noopener noreferrer"`).
  - `"custom"`: mengembalikan widget lama `<ChatbotWidget />` yang berkomunikasi dengan `POST /api/chat` (Gemini `gemini-3.5-flash-lite`, validasi Zod, rate limit `10 request/60 detik/IP`, serta fallback `FAQ_RULES`).
- **CSP & izin origin**: Domain Botpress yang perlu diizinkan jika CSP diaktifkan nanti dicatat pada komentar di `next.config.ts` (`vdk-viber-runtime-prod.bot.botpress.host` untuk `script-src`/`style-src`/`connect-src`+`wss://`, `files.bpcontent.cloud` untuk `img-src`, dan `Permissions-Policy: microphone=(self)` untuk fitur suara/panggilan). Selain itu, origin website (`http://localhost:3000` dan domain produksi) harus masuk daftar **allowed origins** pada pengaturan bot di Botpress.

### 4. Strategi Fallback Data

- **Data bisnis** (`/api/enrollments`, `/api/enrollments/profile`, `/api/attendance`, `/api/teacher/attendance`, `/api/admin/overview`, `/api/admin/classes`, `/api/admin/students`): Wajib menggunakan PostgreSQL dan mengembalikan HTTP `503` jika `DATABASE_URL` belum dikonfigurasi.
- **Program belajar** (`/api/programs`): Memakai database jika tersedia, lalu fallback ke konstanta `BIMBEL_PROGRAMS`.
- **Autentikasi dan status pengajar** (`/api/auth/login`, `/api/auth/register`, `/api/teacher/status`, `/api/admin/teachers`): Memiliki fallback memori sementara via `lib/server-store.ts` saat database tidak aktif.

### 5. Integrasi Eksternal Lainnya

- **Google Maps Embed**: Peta lokasi interaktif pada komponen `ScheduleLocation`.
- **WhatsApp Admin**: Tautan eskalasi langsung `https://wa.me/6287766892354` pada `ChatbotWidget`.
- **Google Fonts**: `Poppins` dan `Inter` dimuat melalui `next/font/google` di `app/layout.tsx`.

## Endpoint API

Tersedia 19 Route Handlers di bawah `app/api/`:

| Endpoint | Method | Fungsi |
| --- | --- | --- |
| `/api/health/db` | `GET` | Memeriksa status konfigurasi `DATABASE_URL`, koneksi PostgreSQL, dan daftar tabel di schema `public` |
| `/api/programs` | `GET` | Mengambil daftar program belajar dan info kontak (`source: supabase` atau `fallback`) |
| `/api/chat` | `POST` | Endpoint asisten virtual lama (Gemini + fallback FAQ rule-based) saat provider `"custom"` |
| `/api/auth/login` | `POST` | Validasi kredensial dan peran, lalu membuat cookie `nextgen_auth_session` |
| `/api/auth/register` | `POST` | Pendaftaran akun Orang Tua (aktif langsung) dan Pengajar (menunggu persetujuan) |
| `/api/auth/logout` | `POST` | Menghapus cookie sesi `nextgen_auth_session` |
| `/api/auth/session` | `GET`, `POST` | Membaca/memverifikasi ulang sesi ke database atau menyinkronkan cookie sesi |
| `/api/auth/change-password` | `POST` | Mengganti kata sandi pengguna berdasarkan sesi cookie aktif |
| `/api/enrollments` | `GET`, `POST` | Mengambil daftar pendaftaran (opsional filter `parentEmail`) atau membuat pendaftaran baru |
| `/api/enrollments/profile` | `PATCH` | Memperbarui data diri siswa dan wali (`public.siswa`, `public.orang_tua`, dan `public.users`) secara transaksi |
| `/api/enrollments/[id]` | `PATCH`, `DELETE` | Memperbarui status pendaftaran, unggah ulang bukti pembayaran, atau hapus pendaftaran |
| `/api/attendance` | `GET`, `POST` | Mengambil atau menyimpan (`upsert`) data presensi siswa |
| `/api/teacher/classes` | `GET` | Mengambil daftar kelas, jadwal, mapel, dan siswa untuk pengajar berdasarkan email |
| `/api/teacher/attendance` | `GET`, `POST` | Mengambil atau menyimpan presensi pengajar |
| `/api/teacher/status` | `GET` | Memeriksa status persetujuan akun pengajar secara langsung (`approved`, `pending`, `rejected`, `deactivated`, `not_found`) |
| `/api/admin/overview` | `GET` | Agregasi data kelas, rekap kehadiran bulanan, rekap siswa, ringkasan, analitik (filter `startDate`, `endDate`, `program`), tutor, dan mapel |
| `/api/admin/classes` | `POST`, `PATCH`, `DELETE` | Tambah, ubah, dan hapus kelas beserta jadwal sesi (Senin hingga Sabtu) dan mapel |
| `/api/admin/students` | `PATCH`, `DELETE` | Ubah data siswa (jenjang `TK/PAUD`, `SD`, `SMP`, `SMA`, tingkat 1 hingga 12, status) atau hapus siswa |
| `/api/admin/teachers` | `GET`, `PATCH`, `DELETE` | Daftar akun pengajar dan tutor, setujui/tolak/nonaktifkan akun, ubah spesialisasi tutor, atau hapus akun |

## User Interface dan Sistem Desain

### Token Warna dan Tipografi (`app/globals.css`)

| Token | Nilai Hex | Penggunaan |
| --- | --- | --- |
| `--color-primary` / `--color-biru-primer` | `#1E6EA3` | Warna utama merek, tombol primer, sidebar gradient |
| `--color-accent` | `#E97828` | Aksen oranye dan penekanan elemen interaktif |
| `--color-aksen-oranye` / `--color-accent-hover` | `#B5500E` | State hover aksen |
| `--color-success` | `#4A7A1C` | Status berhasil/aktif/hadir (soft: `#EDF6E1`) |
| `--color-warning` | `#8A5A00` | Status menunggu/izin (soft: `#FEF5DC`) |
| `--color-info` | `#1F7A75` | Status informatif/program karir (soft: `#E3F4F3`) |
| `--color-danger` | `#C62828` | Status ditolak/alpa/hapus (soft: `#FBE9E9`) |
| `--color-purple` | `#5A3573` | Aksen kelas coding (soft: `#EFE8F4`) |
| `--color-ink` | `#0F172A` | Teks utama |
| `--color-text-muted` | `#64748B` | Teks sekunder |
| `--color-bg-muted` | `#F6F8FA` | Latar belakang halaman |

- **Heading (`h1` hingga `h6`)**: `Poppins` (weight 400, 500, 600, 700)
- **Body**: `Inter`
- **Utilitas latar**: `.bg-nextgen-soft-a`, `.bg-nextgen-soft-b`, `.bg-nextgen-panel` (radial gradient biru dan oranye lembut)
- **Scrolling & UX**: `LenisProvider` pada halaman publik dan `PanelSmoothScroll` yang otomatis beralih ke scroll native pada layar kecil (`< 1024px`) atau perangkat sentuh (`pointer: coarse`), ditambah `useLockBodyScroll` saat dialog terbuka dan skeleton loader (`page-skeletons.tsx` serta `loading.tsx` di setiap rute utama).
- **Scrollbar**: Disembunyikan secara global dengan `scrollbar-width: none` dan `::-webkit-scrollbar`.

### Rincian Halaman dan Panel

- **Landing Page (`/`)**:
  - `Navbar` dengan deteksi section aktif saat scroll dan drawer mobile.
  - `Hero` layar penuh dengan `FlowButton` dan latar `/assets/hero-bg.jpeg`.
  - `About` menampilkan 3 pilar (`Terjangkau & Holistik`, `Lingkungan Sehat & Inklusif`, `Presensi Transparan`) serta mitra `Avicena` dan `High5`.
  - `ProgramsAndLevels` memaparkan 5 program belajar beserta pilihan jenjang.
  - `Facilities` memuat 5 fasilitas: Lab Komputer & Coding, Ruang Kelas Multimedia, Perpustakaan Digital, Lounge Diskusi Siswa, dan Lingkungan Sehat & Inklusif.
  - `ScheduleLocation` berisi jam operasional dan embed peta Google Maps.
  - `FAQ` dengan 4 kategori tab: Informasi Umum, Program Belajar, Fasilitas, dan Pendaftaran & Biaya.
  - `BotpressWebchat` (default) untuk widget bubble **Nexplore** dari Botpress, dengan saklar `NEXT_PUBLIC_CHATBOT_PROVIDER="custom"` untuk kembali ke `ChatbotWidget` lama (WebGL shader orb `live-orb.tsx`, efek ketik `use-typewriter.ts`, dan eskalasi WhatsApp).
- **Autentikasi (`/login` dan `/register`)**: `AuthSlider` responsif untuk peran Orang Tua, Pengajar, dan Pengelola.
- **Portal Orang Tua (`/parent`)**:
  - Alur `ParentOnboarding` 3 langkah: `Pilih Bimbel`, `Data Diri`, dan `Pembayaran` (Transfer Bank, QRIS, atau Cash). Unggahan bukti pembayaran menerima `image/jpeg`, `image/png`, atau `image/webp` dengan batas ukuran `2 MB`.
  - `PendingApprovalView` tampil otomatis selama belum ada pendaftaran yang disetujui Pengelola.
  - `ParentPanel` memiliki 5 tab: `Dashboard`, `Jadwal Bimbel` (mode `Hari`, `Pekan`, `Bulan`), `Kelas Bimbel`, `Data Siswa & Wali` (terintegrasi penuh dengan database & sesi aktif), dan `Status Pembayaran`.
- **Portal Pengajar (`/teacher`)**:
  - Menjaga akses berdasarkan status aktif akun secara otomatis saat halaman dibuka, jendela difokuskan ulang, atau tombol cek status diklik. Jika akun sudah dihapus dari database, sesi langsung dibersihkan dan pengguna diarahkan ke `/login`.
  - `TeacherPanel` memiliki 3 tab: `Kalender Mengajar` (mode `Hari`, `Pekan`, `Bulan`), `Kelas Mengajar`, dan `Presensi Pengajar` (dengan validasi pengisian pertemuan secara berurutan).
- **Portal Pengelola (`/admin`)**:
  - `AdminPanel` memiliki 6 tab:
    1. `Dashboard Rekap`: Grafik Recharts (`BarChart`, `LineChart`, `PieChart`) untuk Tingkat Kehadiran Siswa per Program, Persentase Status Kehadiran Siswa, Jumlah Siswa Aktif per Jenjang, Tren Kehadiran Siswa per Bulan, Distribusi Status Pendaftaran per Program, dan Rekap Kehadiran Kelas per Bulan.
    2. `Verifikasi Pendaftaran`: Persetujuan, penolakan dengan alasan wajib, penghapusan, dan penambahan pendaftaran manual.
    3. `Data Siswa`: Pembaruan dan penghapusan data siswa.
    4. `Kelas & Program`: Penambahan, perubahan, dan penghapusan kelas beserta mapel dan jadwal sesi.
    5. `Kalender Jadwal`: Visualisasi jadwal dalam mode `Hari`, `Pekan`, dan `Bulan`.
    6. `Kelola Akun`: Persetujuan, penolakan dengan alasan, penonaktifan, penghapusan akun pengajar, serta perubahan spesialisasi tutor.

## Program Belajar

Data resmi dari `BIMBEL_PROGRAMS` di `lib/parent-store.ts`:

| Program | Jenjang | Biaya | Durasi / Catatan Utama |
| --- | --- | --- | --- |
| Bimbel Mata Pelajaran | SD, SMP, SMA | Rp 200.000 / bulan | Matematika & IPAS, 3x seminggu (1 jam/sesi), tersedia kelas VIP |
| Kelas Coding (Program Unggulan) | TK, SD, SMP, SMA | Rp 300.000 / bulan | Perangkat disediakan, 1x seminggu (75 menit/sesi), Scratch, Robotik, Web |
| Kelas Calistung | Preschool, TK, SD | Rp 180.000 / bulan | Mitra Resmi BACAIS Avicena, 3x seminggu (1 jam/sesi) |
| Kelas Bahasa Inggris | Preschool, TK, SD, SMP | Rp 200.000 / bulan | Mitra Resmi High5 English, 2x seminggu (1 jam/sesi) |
| Pengembangan Karir | SMA | Rp 250.000 / bulan | Web Development (Native/CMS), Desain Grafis & UI (Canva/Figma), Excel |

## Instalasi dan Konfigurasi Lokal

### Prasyarat

- Node.js (tipe TypeScript menggunakan `@types/node` versi `^20`) dan npm
- Instance PostgreSQL atau Supabase yang sudah memiliki skema tabel dasar dan view analitik NextGen
- Origin website sudah terdaftar di **allowed origins** bot Botpress Nexplore (mis. `http://localhost:3000` untuk lokal dan domain produksi saat deploy)
- `NEXT_PUBLIC_CHATBOT_PROVIDER` (opsional: `"botpress"` atau `"custom"`, default `"botpress"`)
- API key Google Gemini (`GEMINI_API_KEY`) — opsional, hanya diperlukan jika beralih ke provider `"custom"`


3. **Siapkan skema database Supabase:**
   - Pastikan tabel inti (`users`, `orang_tua`, `siswa`, `pendaftaran`, `pembayaran`, `kelas`, `mapel`, `kelas_mapel`, `jadwal`, `sesi`, `presensi`, `tutor`) serta view rekap (`vw_rekap_kehadiran_kelas_bulan`, `vw_rekap_kehadiran_siswa`) sudah tersedia di schema `public`, termasuk kolom `status_verifikasi` dan `catatan_penolakan` pada `public.users`.


## Catatan Teknis dan Keterbatasan Saat Ini

- **Skema dasar database**: Skema awal untuk tabel `users`, `orang_tua`, `siswa`, `tutor`, `kelas`, `mapel`, `kelas_mapel`, `jadwal`, `pendaftaran`, `pembayaran`, `sesi`, `presensi`, serta dua view (`vw_rekap_kehadiran_kelas_bulan` dan `vw_rekap_kehadiran_siswa`) harus sudah tersedia di database Supabase.
- **Autentikasi dan otorisasi API**: Belum ada file `middleware.ts` pada repositori. Proteksi halaman `/admin`, `/parent`, dan `/teacher` berjalan di sisi klien. Cookie `nextgen_auth_session` menyimpan JSON mentah tanpa tanda tangan kriptografis (HMAC/JWT), dan pengecekan cookie di server saat ini baru berjalan di `/api/auth/session` dan `/api/auth/change-password`. Untuk penerapan produksi, tambahkan penandatanganan sesi dan validasi peran di setiap endpoint `/api/admin/*`, `/api/teacher/*`, `/api/enrollments/*`, dan `/api/attendance`.
- **Rate limiter dan fallback store**: Rate limiter `/api/chat` (`10 request/menit/IP`) dan `lib/server-store.ts` disimpan di memori proses. Data tersebut akan tereset saat restart server dan tidak berbagi state lintas instance serverless.
- **Data pembayaran demo**: Informasi rekening Bank BCA/BRI dan tampilan QRIS pada `components/features/parent/parent-onboarding.tsx` masih berupa data contoh (dummy demo). Perbarui ke data pembayaran resmi sebelum rilis publik.
- **Dependensi tidak terpakai**: `openai` (`^7.71.0`) dan `@google/genai` (`^3.9.0`) tercantum di `package.json`, tetapi belum diimpor oleh file sumber mana pun. Endpoint `/api/chat` (provider `"custom"` lama) menggunakan `@google/generative-ai`.
- **Allowlist origin Botpress**: Jika muncul error `403 {"error":"origin_not_allowed"}` saat membuat percakapan, tambahkan origin website yang sedang diakses ke daftar **allowed origins / domains** pada pengaturan bot Nexplore di Botpress.
- **Komponen UI belum terhubung**: `components/features/section-chips.tsx`, `components/ui/bento-gallery.tsx`, dan `components/ui/animated-title.tsx` tersedia di repositori tetapi belum direferensikan oleh halaman aktif.

## Kontak dan Jam Operasional

- **Alamat**: Jl. Jakarta, Perum Korpri Blok AB No. 8, Kel. Loa Bakung, Kec. Sungai Kunjang, Kota Samarinda, Kalimantan Timur
- **Telepon / WhatsApp**: `+62 877-6689-2354`
- **Email**: `info@nextgen.id`
- **Jam Operasional**:
  - Senin hingga Jumat: `08.00 - 18.00 WITA` (Buka)
  - Sabtu: `08.30 - 16.00 WITA` (Buka)
  - Minggu dan Libur Nasional: Tutup (kelas tatap muka libur, Nexplore dan portal tetap aktif)
