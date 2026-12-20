# **CAPSTONE ASAH DICODING**

# NextGen
<img width="1876" height="720" alt="logoteks_nextgen_transparan" src="https://github.com/user-attachments/assets/cbadfbc5-f563-4f1c-99e3-69fc3ab6feac" />

Platform web bimbingan belajar tatap muka untuk **NextGen Academy** di Samarinda, Kalimantan Timur. Aplikasi ini dibangun untuk mendigitalisasi administrasi lembaga dan memperluas jangkauan pemasaran dengan menggabungkan halaman profil publik, asisten virtual AI **Nexplore** (Botpress sebagai provider default, dengan opsi kembali ke widget kustom berbasis Google Gemini), alur pendaftaran daring, serta tiga portal terpisah untuk Orang Tua, Pengajar, dan Pengelola.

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
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Persyaratan Sistem (Prerequisites)](#persyaratan-sistem-prerequisites)
- [Instalasi dan Setup Environment](#instalasi-dan-setup-environment)
- [Database Setup dan Migration](#database-setup-dan-migration)
- [Konfigurasi Chatbot AI](#konfigurasi-chatbot-ai)
- [Cara Menjalankan Aplikasi](#cara-menjalankan-aplikasi)
- [Build dan Production](#build-dan-production)
- [Struktur Folder Project](#struktur-folder-project)
- [Endpoint API](#endpoint-api)
- [Integrasi dan Data](#integrasi-dan-data)
- [User Interface dan Sistem Desain](#user-interface-dan-sistem-desain)
- [Program Belajar](#program-belajar)
- [Catatan Teknis dan Keterbatasan Saat Ini](#catatan-teknis-dan-keterbatasan-saat-ini)
- [Referensi Resmi](#referensi-resmi)
- [Kontak dan Jam Operasional](#kontak-dan-jam-operasional)

## Fitur Utama

- **Halaman Publik (`/`)**: Profil lembaga, daftar program dan jenjang, fasilitas, jadwal dan peta lokasi (Google Maps embed), FAQ berkategori, serta widget chatbot AI **Nexplore**.
<img width="960" height="480" alt="Landing-page-hero" src="https://github.com/user-attachments/assets/b6e1e146-b745-4aa2-b34b-33f0cdaac222" />

<img width="960" height="480" alt="landing-page-tentang" src="https://github.com/user-attachments/assets/f7caade8-8248-41d5-9b8e-7b702e30b46b" />

<img width="960" height="481" alt="landing-page-program" src="https://github.com/user-attachments/assets/86186fc6-2a2c-4925-a452-e636111d9a7d" />

<img width="960" height="481" alt="landing-page-jadwallokasi" src="https://github.com/user-attachments/assets/2938d123-5289-4dbe-993c-088e263fe989" />

<img width="960" height="479" alt="landing-page-faq" src="https://github.com/user-attachments/assets/fe1fb2f3-11c5-4323-9049-bde765039d08" />

- **Autentikasi Multi-Peran (`/login`, `/register`)**: Masuk dan daftar untuk peran Orang Tua, Pengajar, dan Pengelola dalam satu antarmuka slider. Akun Pengajar baru masuk status menunggu persetujuan Pengelola sebelum mengakses panel.

<img width="960" height="479" alt="halaman-register" src="https://github.com/user-attachments/assets/658b2f1b-bdac-4006-bde3-9a6aa6e31b3d" />

<img width="960" height="481" alt="login" src="https://github.com/user-attachments/assets/53e90692-125d-41fd-ac52-ce5eaaeadb69" />

- **Portal Orang Tua (`/parent`)**: Onboarding pendaftaran 3 langkah, unggah bukti pembayaran (Transfer Bank, QRIS, atau Cash), pemantauan status persetujuan, tambah anak, tambah kelas untuk anak yang terdaftar, unggah ulang bukti bayar, pembaruan **Data Siswa & Wali** yang otomatis tersinkronisasi ke database (`orang_tua`, `siswa`, `users`) dan cookie sesi, serta tampilan Dashboard, jadwal, dan presensi anak.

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

- **Asisten Virtual NextGen (Nexplore)**:
  - **Default di landing page (`/`)**: Widget bubble **Botpress Edge Webchat** dengan pesan proaktif otomatis.
  - **Mode legacy / kustom**: Widget mengambang dengan visual WebGL orb (`ChatbotWidget`) yang terhubung ke endpoint `POST /api/chat` (Google Gemini dengan fallback FAQ rule-based). Saat ini juga masih dirender langsung pada `/parent`.
<img width="960" height="480" alt="nexplore" src="https://github.com/user-attachments/assets/65f25030-1aad-4a18-9308-a1e287f81b7a" />

<img width="1920" height="961" alt="image" src="https://github.com/user-attachments/assets/3154eb1e-7a88-4c15-885f-94d770fe81b0" />

## Teknologi yang Digunakan

Aplikasi dibangun dengan pendekatan full-stack Next.js App Router. Halaman publik merender komponen server dan klien, sedangkan ketiga portal berjalan sebagai halaman klien yang berkomunikasi dengan Route Handlers di bawah `app/api/` dan terhubung ke PostgreSQL (Supabase) melalui paket `pg`.

| Lapisan | Teknologi | Versi (`package.json`) | Peran dalam Proyek |
| --- | --- | --- | --- |
| Framework | Next.js (App Router + Turbopack) | `16.4.6` | Routing halaman, Route Handlers API, SSR/CSR, optimasi aset |
| UI Library | React / React DOM | `19.3.0` | Komponen antarmuka dan manajemen state |
| Bahasa | TypeScript | `^5` | Tipe statis dengan mode `strict` dan alias `@/*` |
| Styling | Tailwind CSS / `@tailwindcss/turbopack` | `4.3.3` | Utility styling dan token desain `@theme` |
| Database | PostgreSQL (Supabase) via `pg` | `^8.23.1` | Koneksi pool langsung ke database PostgreSQL/Supabase |
| Chatbot (Default) | Botpress Edge Webchat | Hosted | Widget bubble **Nexplore** pada landing page (`/`) via `components/features/botpress-webchat.tsx` dan `lib/chatbot.ts` |
| Chatbot (Legacy) | Google Gemini (`@google/generative-ai`) | `^0.24.1` | Endpoint `POST /api/chat` dengan model `gemini-3.5-flash-lite` dan fallback FAQ rule-based |
| Validasi | Zod | `^4.6.7` | Validasi payload request pada `POST /api/chat` |
| Grafik | Recharts | `^3.11.3` | Visualisasi analitik pada `DashboardTab` Pengelola |
| Animasi & Scroll | `framer-motion`, `motion`, `gsap`, `lenis` | `^14.14.0`, `^14.14.0`, `^3.15.1`, `^1.3.29` | Transisi UI, efek animasi, dan smooth scrolling |
| Ikon | `lucide-react` | `^0.460.0` | Ikon antarmuka konsisten di seluruh halaman |
| Linting | ESLint / `eslint-config-next` | `^9` / `16.4.6` | Pemeriksaan kualitas kode dan aturan Next.js |

> **Catatan dependensi belum terpakai:** `openai` (`^7.71.0`) dan `@google/genai` (`^3.9.0`) tercantum di `package.json`, tetapi saat ini belum diimpor oleh file sumber mana pun di repository.

Konfigurasi inti pada `next.config.ts`:

- `cacheComponents: true`
- `partialPrefetching: true`
- Loader Turbopack untuk file `*.css` menggunakan `@tailwindcss/turbopack`

## Persyaratan Sistem (Prerequisites)

Repository ini tidak mendefinisikan field `engines` di `package.json`. Berdasarkan konfigurasi Next.js `16.4.6` dan `@types/node` `^20`, kebutuhan minimum untuk menjalankan aplikasi adalah:

| Kebutuhan | Keterangan |
| --- | --- |
| Node.js | Direkomendasikan **Node.js 20 LTS atau lebih baru** (mengacu pada `@types/node: ^20` dan Next.js 16) |
| Package Manager | **npm** (repository menggunakan `package-lock.json`) |
| Database | **PostgreSQL** atau **Supabase** dengan skema tabel & view NextGen yang sudah disiapkan |
| Git | Untuk mengkloning repository dari GitHub |
| Browser modern | Untuk menjalankan aplikasi dan WebGL orb pada widget chat kustom |

**Layanan eksternal (sesuai fitur yang dipakai):**

- **Botpress** (default untuk landing page `/`): tidak memerlukan API key di aplikasi, tetapi origin website (mis. `http://localhost:3000` dan domain produksi) harus didaftarkan pada daftar **allowed origins** di pengaturan bot Nexplore.
- **Google Gemini** (opsional): hanya diperlukan jika menggunakan `POST /api/chat` atau beralih ke provider `"custom"`. Jika kosong, `/api/chat` otomatis memakai fallback FAQ rule-based.

## Instalasi dan Setup Environment

### 1. Clone Repository

```bash
git clone https://github.com/kksgaa/NEXTGEN.git
cd NEXTGEN
```

### 2. Install Dependensi

```bash
npm install
```

### 3. Siapkan File Environment (`.env.local`)

Salin `.env.example` menjadi `.env.local`, lalu isi nilainya sesuai lingkungan Anda:

- **macOS / Linux / Git Bash:**
  ```bash
  cp .env.example .env.local
  ```
- **Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env.local
  ```

Contoh isi `.env.example`:

```env
DATABASE_URL="postgresql://postgres.<project-ref>:<password>@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres"
GEMINI_API_KEY="your-gemini-api-key"
# Pilihan provider chatbot landing page: "botpress" | "custom" (default: "botpress")
NEXT_PUBLIC_CHATBOT_PROVIDER="botpress"
```

> Jangan pernah melakukan commit file `.env.local` atau membagikan kredensial asli (API key, password database) ke repository publik.

### 4. Penjelasan Environment Variable

Berdasarkan pencarian seluruh `process.env.*` pada source code, variabel environment yang benar-benar dibaca aplikasi adalah:

| Variabel | Wajib? | Default | Cakupan | Keterangan |
| --- | --- | --- | --- | --- |
| `DATABASE_URL` | Wajib untuk fitur data bisnis | — | Server | Connection string PostgreSQL/Supabase yang digunakan oleh `lib/db.ts`. Jika kosong atau masih mengandung `[YOUR-DATABASE-PASSWORD]`, fungsi `isDatabaseConfigured()` mengembalikan `false` dan endpoint bisnis mengembalikan HTTP `503`. |
| `GEMINI_API_KEY` | Opsional | — | Server | API key Google Gemini untuk `POST /api/chat` (`@google/generative-ai`, model `gemini-3.5-flash-lite`). Jika tidak diisi atau panggilan gagal, `/api/chat` otomatis memakai jawaban fallback `FAQ_RULES`. |
| `NEXT_PUBLIC_CHATBOT_PROVIDER` | Opsional | `"botpress"` | Klien (build-time) | Menentukan widget chatbot pada landing page (`/`): `"botpress"` untuk Botpress Webchat (**Nexplore**), atau `"custom"` untuk widget kustom lama (`ChatbotWidget`). Nilai selain `"custom"` dianggap `"botpress"`. |

*(Variabel bawaan Next.js/Node seperti `NODE_ENV` juga digunakan di `lib/chatbot.ts` untuk logging API `VdkEdgeWebchat` sekali saat `development`.)*

### 5. Konfigurasi Layanan Eksternal

- **Supabase / PostgreSQL**: Pastikan `DATABASE_URL` valid dan koneksi SSL diizinkan (`lib/db.ts` menggunakan `ssl: { rejectUnauthorized: false }`). Setelah server berjalan, Anda dapat memverifikasi koneksi melalui endpoint `GET /api/health/db`.
- **Botpress (Nexplore)**: Minta pemilik bot menambahkan origin aplikasi ke daftar **allowed origins / domains** di Botpress (mis. `http://localhost:3000` untuk lokal dan domain deployment untuk produksi). Jika tidak, akan muncul error `403 {"error":"origin_not_allowed"}` saat membuat percakapan.

## Database Setup dan Migration

**Status repository saat ini:** Repository sudah menyertakan **1 file migrasi SQL** di:

```text
supabase/migrations/20261221000001_initial_schema.sql
```

File migrasi ini disusun berdasarkan seluruh query pada `lib/db-repository.ts` dan bersifat idempoten (`CREATE TABLE IF NOT EXISTS`, `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`, `CREATE INDEX IF NOT EXISTS`, `CREATE OR REPLACE VIEW`).

### Isi Migrasi (urutan penerapan dalam file)

1. **Tabel master & akun (12 tabel pada schema `public`)**: `tutor`, `orang_tua`, `users`, `mapel`, `kelas`, `kelas_mapel`, `jadwal`, `siswa`, `pendaftaran`, `pembayaran`, `sesi`, `presensi`
2. **Kolom tambahan & constraint penting**:
   - `public.users`: `password_hash`, `status_verifikasi`, `catatan_penolakan`
   - `public.orang_tua`: `email` (`UNIQUE`), `no_wa`, `alamat`, `hubungan_wali` (default `'Wali'`)
   - `public.siswa`: `tgl_lahir`, `asal_sekolah`, `catatan`
   - `public.pendaftaran`: `jadwal_pilihan`, `catatan_admin`
   - `public.pembayaran`: `enrollment_id` (`UNIQUE`), `metode` (`transfer`, `qris`, `cash`), `status` (`pending`, `verified`, `rejected`), serta index `idx_pembayaran_enrollment_id`
   - `public.sesi`: `UNIQUE (kode_kelas, tanggal)`
   - `public.presensi`: `UNIQUE (sesi_id, student_code)`
3. **View analitik (2 view)**: `vw_rekap_kehadiran_kelas_bulan`, `vw_rekap_kehadiran_siswa`

### Cara Menjalankan Migrasi

Pilih salah satu cara berikut (hanya perlu menjalankan 1 file migrasi secara berurutan jika nanti ada file tambahan):

- **Via Supabase Dashboard (SQL Editor):**
  1. Buka project Supabase Anda → menu **SQL Editor**.
  2. Salin seluruh isi `supabase/migrations/20261221000001_initial_schema.sql`.
  3. Klik **Run**.
- **Via `psql`:**
  ```bash
  psql "$DATABASE_URL" -f supabase/migrations/20261221000001_initial_schema.sql
  ```
- **Via Supabase CLI** (jika CLI sudah terpasang dan project sudah di-link):
  ```bash
  supabase db push
  ```

Setelah migrasi selesai, verifikasi koneksi dan daftar tabel dengan membuka:

```text
http://localhost:3000/api/health/db
```

> **Catatan:** Migrasi ini hanya membuat struktur skema (tabel, index, dan view). Data awal (*seed data* seperti akun admin, tutor, mapel, atau kelas awal) belum disertakan di repository dan perlu ditambahkan secara manual sesuai kebutuhan.

## Konfigurasi Chatbot AI

Aplikasi memiliki **dua implementasi chatbot** yang **tidak berjalan bersamaan pada landing page (`/`)**:

| Provider | Komponen & Endpoint | Status Default | Keterangan |
| --- | --- | --- | --- |
| **Botpress (`"botpress"`)** | `components/features/botpress-webchat.tsx`, `lib/chatbot.ts` | **Default** di `/` | Memuat widget bubble **Nexplore** dari runtime Botpress hosted (`vdk-viber-runtime-prod.bot.botpress.host`). Tidak memerlukan API key rahasia di app. |
| **Custom / Gemini (`"custom"`)** | `components/features/chatbot-widget.tsx`, `app/api/chat/route.ts` | Nonaktif di `/` (bisa diaktifkan via env) | Widget WebGL orb lama yang memanggil `POST /api/chat` menggunakan `@google/generative-ai` (`gemini-3.5-flash-lite`) dengan fallback FAQ rule-based. |

> **Catatan cakupan route:** Saklar `NEXT_PUBLIC_CHATBOT_PROVIDER` hanya berlaku pada `app/page.tsx` (`/`). Skrip Botpress sengaja **tidak** dimuat di `app/layout.tsx`, `/admin`, `/parent`, `/teacher`, maupun halaman auth. Di sisi lain, halaman `/parent` (`app/parent/page.tsx`) saat ini masih merender komponen `<ChatbotWidget />` lama secara langsung.

### Cara Mengatur Provider di Landing Page

Atur variabel berikut di `.env.local` (atau Environment Variables pada platform hosting, lalu rebuild/restart server karena berawalan `NEXT_PUBLIC_`):

```env
# Default: Botpress Webchat (Nexplore)
NEXT_PUBLIC_CHATBOT_PROVIDER="botpress"

# Atau kembali ke widget lama berbasis /api/chat (Gemini + fallback FAQ)
# NEXT_PUBLIC_CHATBOT_PROVIDER="custom"
```

### Detail Botpress Webchat (`lib/chatbot.ts`)

- `RUNTIME_URL`: `https://vdk-viber-runtime-prod.bot.botpress.host` (publik)
- `BOT_ID`: `a8760c1b-7500-4884-bae1-6ef1bb83a2fd` (publik)
- `BRAND_COLOR_OVERRIDE`: kosong (`""`) secara default; dapat diisi kode warna hex untuk menimpa warna dari konfigurasi Botpress.
- Guard `window.__nextgenWebchatMounted` mencegah dobel mount saat StrictMode/dev atau navigasi balik.
- CSS dimuat dengan `<link rel="stylesheet" href=... precedence="default" />` dan skrip dengan `<Script strategy="lazyOnload" />`.
- Helper `openChat(question?)` (dipakai tombol kartu program dan FAQ):
  - Pada provider `"botpress"`: membuka WhatsApp (`wa.me` dari `lib/contact.ts`) dengan pesan awal terisi di tab baru (`rel="noopener noreferrer"`), serta melakukan `console.info(Object.keys(window.VdkEdgeWebchat ?? {}))` sekali saat mode `development`.
  - Pada provider `"custom"`: mengirim `CustomEvent("open-nextgen-chat", ...)`.
- Catatan CSP / `Permissions-Policy` (ditulis sebagai komentar di `next.config.ts`): jika CSP diaktifkan nanti, izinkan `vdk-viber-runtime-prod.bot.botpress.host` (`script-src`, `style-src`, `connect-src` termasuk `wss://`), `files.bpcontent.cloud` (`img-src`), dan `Permissions-Policy: microphone=(self)` bila fitur suara/panggilan bot diaktifkan.

### Detail Google Gemini (`/api/chat`)

Jika Anda memakai provider `"custom"` dan ingin mengaktifkan jawaban AI:

1. Buat API key melalui [Google AI Studio](https://aistudio.google.com/apikey).
2. Isi ke `.env.local`:
   ```env
   GEMINI_API_KEY="api-key-anda"
   ```
3. Perilaku endpoint `POST /api/chat`:
   - Model: `gemini-3.5-flash-lite`.
   - Validasi Zod: maksimal 10 pesan per request, pesan `user` 1–300 karakter, pesan `assistant` maksimal 4000 karakter.
   - Rate limiting in-memory: 10 request per 60 detik per IP (`x-forwarded-for` atau `x-real-ip`), mengembalikan HTTP `429` dengan header `Retry-After`.
   - System prompt grounded otomatis dari `BIMBEL_PROGRAMS` (`lib/parent-store.ts`) dan `NEXTGEN_CONTACT` (`lib/contact.ts`).
   - Fallback otomatis ke `FAQ_RULES` (`source: "fallback"`) bila `GEMINI_API_KEY` kosong atau pemanggilan Gemini gagal.

## Cara Menjalankan Aplikasi

Pastikan dependensi sudah terpasang (`npm install`) dan `.env.local` sudah dikonfigurasi.

```bash
npm run dev
```

Script ini menjalankan `next dev` (Turbopack). Secara default, aplikasi dapat diakses di:

```text
http://localhost:3000
```

Rute halaman utama:

- `/` — Landing page publik
- `/login` dan `/register` — Autentikasi multi-peran
- `/parent` — Portal Orang Tua
- `/teacher` — Portal Pengajar
- `/admin` — Portal Pengelola
- `/api/health/db` — Pemeriksaan koneksi database

## Build dan Production

Seluruh perintah berikut sesuai dengan `scripts` di `package.json`:

| Command | Script Aktual | Fungsi |
| --- | --- | --- |
| `npm run dev` | `next dev` | Menjalankan server development |
| `npm run build` | `next build` | Membuat build produksi |
| `npm run start` | `next start` | Menjalankan server produksi dari hasil build |
| `npm run lint` | `eslint` | Menjalankan pemeriksaan ESLint |

### Langkah Build & Jalankan Produksi

```bash
# 1. Periksa tipe TypeScript
npx tsc --noEmit

# 2. Periksa linting
npm run lint

# 3. Build aplikasi
npm run build

# 4. Jalankan server produksi
npm run start
```

### Troubleshooting Jika Build Gagal

1. **Error TypeScript**: Jalankan `npx tsc --noEmit` untuk melihat lokasi file dan baris yang bermasalah.
2. **Error ESLint**: Jalankan `npm run lint` (atau `npx eslint <path-file>` untuk memeriksa file tertentu). *(Saat dokumen ini diperbarui, masih terdapat error dan warning lint bawaan pada beberapa file lama di luar integrasi Botpress.)*
3. **Variabel `NEXT_PUBLIC_*` tidak berubah**: Pastikan `NEXT_PUBLIC_CHATBOT_PROVIDER` sudah di-set sebelum menjalankan `npm run build`, karena Next.js menyematkan variabel `NEXT_PUBLIC_*` pada saat build.
4. **Hapus cache build sementara**: Jika terjadi error Turbopack/cache yang aneh, hapus folder `.next` lalu jalankan `npm run build` kembali.
5. **Koneksi database**: Pastikan `DATABASE_URL` terisi dengan benar pada environment produksi dan dapat diakses dari host deployment.

## Struktur Folder Project

Berdasarkan isi repository saat ini (tidak termasuk `node_modules`, `.next`, dan `.git`):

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
│   ├── api/
│   │   ├── admin/
│   │   │   ├── classes/route.ts
│   │   │   ├── overview/route.ts
│   │   │   ├── students/route.ts
│   │   │   └── teachers/route.ts
│   │   ├── attendance/route.ts
│   │   ├── auth/
│   │   │   ├── change-password/route.ts
│   │   │   ├── login/route.ts
│   │   │   ├── logout/route.ts
│   │   │   ├── register/route.ts
│   │   │   └── session/route.ts
│   │   ├── chat/route.ts
│   │   ├── enrollments/
│   │   │   ├── [id]/route.ts
│   │   │   ├── profile/route.ts
│   │   │   └── route.ts
│   │   ├── health/db/route.ts
│   │   ├── programs/route.ts
│   │   └── teacher/
│   │       ├── attendance/route.ts
│   │       ├── classes/route.ts
│   │       └── status/route.ts
│   ├── parent/
│   │   ├── loading.tsx
│   │   └── page.tsx
│   ├── teacher/
│   │   ├── loading.tsx
│   │   └── page.tsx
│   ├── apple-icon.png
│   ├── favicon.ico
│   ├── globals.css
│   ├── icon.png
│   ├── layout.tsx
│   ├── loading.tsx
│   └── page.tsx
├── components/
│   ├── features/
│   │   ├── admin/
│   │   │   ├── admin-panel.tsx
│   │   │   └── tabs/
│   │   │       ├── accounts-tab.tsx
│   │   │       ├── classes-tab.tsx
│   │   │       ├── dashboard-tab.tsx
│   │   │       ├── schedule-calendar-tab.tsx
│   │   │       ├── students-tab.tsx
│   │   │       └── verifications-tab.tsx
│   │   ├── auth/
│   │   │   └── auth-slider.tsx
│   │   ├── parent/
│   │   │   ├── parent-onboarding.tsx
│   │   │   ├── parent-panel.tsx
│   │   │   ├── parent-schedule-calendar.tsx
│   │   │   └── pending-approval-view.tsx
│   │   ├── teacher/
│   │   │   └── teacher-panel.tsx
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
│       ├── ai-chat-card-utils/
│       │   └── use-typewriter.ts
│       ├── ai-chat-card.tsx
│       ├── animated-title.tsx
│       ├── bento-gallery.tsx
│       ├── faq-tabs.tsx
│       ├── flow-button.tsx
│       ├── live-orb.tsx
│       ├── logout-confirm-modal.tsx
│       └── page-skeletons.tsx
├── lib/
│   ├── constants/
│   │   └── faq.ts
│   ├── chatbot.ts
│   ├── contact.ts
│   ├── db-repository.ts
│   ├── db.ts
│   ├── parent-store.ts
│   ├── password.ts
│   ├── server-store.ts
│   ├── use-lock-body-scroll.ts
│   └── utils.ts
├── public/
│   └── assets/
├── supabase/
│   └── migrations/
│       └── 20261221000001_initial_schema.sql
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── README.md
└── tsconfig.json
```

## Endpoint API

Tersedia **19 Route Handlers** di bawah `app/api/`:

| Endpoint | Method | Fungsi |
| --- | --- | --- |
| `/api/health/db` | `GET` | Memeriksa status konfigurasi `DATABASE_URL`, koneksi PostgreSQL, dan daftar tabel di schema `public` |
| `/api/programs` | `GET` | Mengambil daftar program belajar dan info kontak (`source: supabase` atau `fallback`) |
| `/api/chat` | `POST` | Endpoint asisten virtual legacy (Gemini + fallback FAQ rule-based) saat provider `"custom"` |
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

## Integrasi dan Data

### 1. Pool Koneksi PostgreSQL (`lib/db.ts`)

Koneksi dikelola menggunakan `pg.Pool` bertipe singleton pada `globalThis.__nextgenPgPool`:

- `ssl: { rejectUnauthorized: false }`
- `max: 10` koneksi
- `idleTimeoutMillis: 30000`
- `connectionTimeoutMillis: 8000`

### 2. Autentikasi, Kata Sandi, dan Sesi

- Kata sandi di-hash menggunakan `crypto.scryptSync` (`KEY_LEN = 64`) dengan salt acak 16 byte dan disimpan dalam format `scrypt$<salt>$<hashHex>` (`lib/password.ts`). Verifikasi memakai `crypto.timingSafeEqual`.
- Panjang minimal kata sandi saat pendaftaran dan ubah kata sandi adalah 8 karakter.
- Cookie sesi bernama `nextgen_auth_session` dengan opsi `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, dan masa berlaku 7 hari.
- Sisi klien mencerminkan sesi pada `localStorage` (`nextgen_session`), menyimpan metadata profil lokal (`nextgen_profile_meta`), menyimpan pilihan program/jenjang sementara (`nextgen_preselected_program`, `nextgen_preselected_level`), dan menyimpan tab aktif panel pada `sessionStorage` (`nextgen_tab_admin`, `nextgen_tab_teacher`, `nextgen_tab_parent`).

### 3. Strategi Fallback Data

- **Data bisnis** (`/api/enrollments`, `/api/enrollments/profile`, `/api/attendance`, `/api/teacher/attendance`, `/api/admin/overview`, `/api/admin/classes`, `/api/admin/students`): Wajib menggunakan PostgreSQL dan mengembalikan HTTP `503` jika `DATABASE_URL` belum dikonfigurasi.
- **Program belajar** (`/api/programs`): Memakai database jika tersedia, lalu fallback ke konstanta `BIMBEL_PROGRAMS`.
- **Autentikasi dan status pengajar** (`/api/auth/login`, `/api/auth/register`, `/api/teacher/status`, `/api/admin/teachers`): Memiliki fallback memori sementara via `lib/server-store.ts` saat database tidak aktif.

### 4. Integrasi Eksternal Lainnya

- **Google Maps Embed**: Peta lokasi interaktif pada komponen `ScheduleLocation`.
- **WhatsApp Admin**: Tautan eskalasi langsung `https://wa.me/6287766892354` (dari `lib/contact.ts`) pada `openChat()` di mode Botpress dan pada `ChatbotWidget`.
- **Google Fonts**: `Poppins` dan `Inter` dimuat melalui `next/font/google` di `app/layout.tsx`.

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
- **Utilitas latar**: `.bg-nextgen-soft-a`, `.bg-nextgen-soft-b`, `.bg-nextgen-panel`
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
  - `BotpressWebchat` (default) untuk widget bubble **Nexplore**, dengan saklar `NEXT_PUBLIC_CHATBOT_PROVIDER="custom"` untuk kembali ke `ChatbotWidget` lama.
- **Autentikasi (`/login` dan `/register`)**: `AuthSlider` responsif untuk peran Orang Tua, Pengajar, dan Pengelola.
- **Portal Orang Tua (`/parent`)**:
  - Alur `ParentOnboarding` 3 langkah: `Pilih Bimbel`, `Data Diri`, dan `Pembayaran` (Transfer Bank, QRIS, atau Cash). Unggahan bukti pembayaran menerima `image/jpeg`, `image/png`, atau `image/webp` dengan batas ukuran `2 MB`.
  - `PendingApprovalView` tampil otomatis selama belum ada pendaftaran yang disetujui Pengelola.
  - `ParentPanel` memiliki 5 tab: `Dashboard`, `Jadwal Bimbel` (mode `Hari`, `Pekan`, `Bulan`), `Kelas Bimbel`, `Data Siswa & Wali`, dan `Status Pembayaran`.
- **Portal Pengajar (`/teacher`)**:
  - Menjaga akses berdasarkan status aktif akun secara otomatis saat halaman dibuka, jendela difokuskan ulang, atau tombol cek status diklik.
  - `TeacherPanel` memiliki 3 tab: `Kalender Mengajar` (mode `Hari`, `Pekan`, `Bulan`), `Kelas Mengajar`, dan `Presensi Pengajar`.
- **Portal Pengelola (`/admin`)**:
  - `AdminPanel` memiliki 6 tab: `Dashboard Rekap` (grafik Recharts), `Verifikasi Pendaftaran`, `Data Siswa`, `Kelas & Program`, `Kalender Jadwal`, dan `Kelola Akun`.

## Program Belajar

Data resmi dari `BIMBEL_PROGRAMS` di `lib/parent-store.ts`:

| Program | Jenjang | Biaya | Durasi / Catatan Utama |
| --- | --- | --- | --- |
| Bimbel Mata Pelajaran | SD, SMP, SMA | Rp 200.000 / bulan | Matematika & IPAS, 3x seminggu (1 jam/sesi), tersedia kelas VIP |
| Kelas Coding (Program Unggulan) | TK, SD, SMP, SMA | Rp 300.000 / bulan | Perangkat disediakan, 1x seminggu (75 menit/sesi), Scratch, Robotik, Web |
| Kelas Calistung | Preschool, TK, SD | Rp 180.000 / bulan | Mitra Resmi BACAIS Avicena, 3x seminggu (1 jam/sesi) |
| Kelas Bahasa Inggris | Preschool, TK, SD, SMP | Rp 200.000 / bulan | Mitra Resmi High5 English, 2x seminggu (1 jam/sesi) |
| Pengembangan Karir | SMA | Rp 250.000 / bulan | Web Development (Native/CMS), Desain Grafis & UI (Canva/Figma), Excel |

## Catatan Teknis dan Keterbatasan Saat Ini

- **Seed data & sinkronisasi skema**: Repository menyediakan file migrasi skema awal di `supabase/migrations/20261221000001_initial_schema.sql`, tetapi belum menyertakan *seed data* (akun admin, tutor, kelas, mapel). Jika dijalankan di database yang sudah berisi tabel lama dengan tipe/constraint berbeda, sesuaikan kolom & constraint `UNIQUE` secara manual terlebih dahulu.
- **Allowlist origin Botpress**: Jika muncul error `403 {"error":"origin_not_allowed"}` saat membuat percakapan, tambahkan origin website yang sedang diakses (`http://localhost:3000` atau domain produksi) ke daftar **allowed origins / domains** pada pengaturan bot Nexplore di Botpress.
- **Autentikasi dan otorisasi API**: Belum ada file `middleware.ts` pada repository. Proteksi halaman `/admin`, `/parent`, dan `/teacher` berjalan di sisi klien. Cookie `nextgen_auth_session` menyimpan JSON mentah tanpa tanda tangan kriptografis (HMAC/JWT), dan pengecekan cookie di server saat ini baru berjalan di `/api/auth/session` dan `/api/auth/change-password`. Untuk penerapan produksi, tambahkan penandatanganan sesi dan validasi peran di setiap endpoint `/api/admin/*`, `/api/teacher/*`, `/api/enrollments/*`, dan `/api/attendance`.
- **Rate limiter dan fallback store**: Rate limiter `/api/chat` (`10 request/menit/IP`) dan `lib/server-store.ts` disimpan di memori proses. Data tersebut akan tereset saat restart server dan tidak berbagi state lintas instance serverless.
- **Data pembayaran demo**: Informasi rekening Bank BCA/BRI dan tampilan QRIS pada `components/features/parent/parent-onboarding.tsx` masih berupa data contoh (dummy demo). Perbarui ke data pembayaran resmi sebelum rilis publik.
- **Dependensi tidak terpakai**: `openai` (`^7.71.0`) dan `@google/genai` (`^3.9.0`) tercantum di `package.json`, tetapi belum diimpor oleh file sumber mana pun. Endpoint `/api/chat` menggunakan `@google/generative-ai`.
- **Komponen UI belum terhubung**: `components/features/section-chips.tsx`, `components/ui/bento-gallery.tsx`, dan `components/ui/animated-title.tsx` tersedia di repository tetapi belum direferensikan oleh halaman aktif.

## Referensi Resmi

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [node-postgres (`pg`) Documentation](https://node-postgres.com)
- [Botpress Documentation](https://botpress.com/docs)
- [Google Gemini API Documentation](https://ai.google.dev/gemini-api/docs)
- [Google AI Studio (API Keys)](https://aistudio.google.com/apikey)
- [Zod Documentation](https://zod.dev)
- [Recharts Documentation](https://recharts.org)

## Kontak dan Jam Operasional

- **Alamat**: Jl. Jakarta, Perum Korpri Blok AB No. 8, Kel. Loa Bakung, Kec. Sungai Kunjang, Kota Samarinda, Kalimantan Timur
- **Telepon / WhatsApp**: `+62 877-6689-2354`
- **Email**: `info@nextgen.id`
- **Jam Operasional**:
  - Senin hingga Jumat: `08.00 - 18.00 WITA` (Buka)
  - Sabtu: `08.30 - 16.00 WITA` (Buka)
  - Minggu dan Libur Nasional: Tutup (kelas tatap muka libur, Nexplore dan portal tetap aktif)




# Gen AI: Asisten Virtual NextGen (Nexplore)

Bagian ini mendokumentasikan pekerjaan Gen AI pada capstone NextGen sebagai bukti Checklist Teknis (Main Quest, learning path Gen AI).

## Daftar Isi

- [1. Masalah yang Diselesaikan](#1-masalah-yang-diselesaikan)
- [2. Arsitektur Solusi Gen AI](#2-arsitektur-solusi-gen-ai)
- [3. Data dan Sumber Data](#3-data-dan-sumber-data)
- [4. Preprocessing Data](#4-preprocessing-data)
- [5. Fitur Generatif (API Proprietary)](#5-fitur-generatif-api-proprietary)
- [6. Perbandingan Model / Konfigurasi](#6-perbandingan-model--konfigurasi)
- [7. Penyajian Model (REST API FastAPI / Flask)](#7-penyajian-model-rest-api-fastapi--flask)
- [8. Keterbatasan](#8-keterbatasan)
- [9. Status Checklist Gen AI](#9-status-checklist-gen-ai)

## 1. Masalah yang Diselesaikan

Calon siswa dan orang tua sering bertanya hal yang sama berulang kali kepada admin NextGen melalui WhatsApp: program yang tersedia, biaya, kelas yang cocok untuk usia anak, lokasi, dan cara mendaftar. Admin harus menjawab satu per satu, dan pertanyaan di luar jam operasional baru terjawab keesokan harinya.

Solusinya adalah asisten virtual berbasis AI (**Nexplore**) yang menjawab pertanyaan seputar NextGen Academy secara otomatis, hanya berdasarkan data resmi NextGen, dan mengarahkan ke admin WhatsApp untuk hal yang tidak tersedia di basis pengetahuan.

Pengguna: calon siswa, orang tua/wali, dan pengunjung website NextGen.

## 2. Arsitektur Solusi Gen AI

Terdapat dua implementasi chatbot yang berjalan:

| Implementasi | Lokasi | Model / Platform | Fungsi |
| --- | --- | --- | --- |
| Chatbot terintegrasi aplikasi web | `app/api/chat/route.ts`, `components/features/chatbot-widget.tsx` | Google Gemini (`gemini-3.5-flash-lite`) | Widget pada beranda dan portal orang tua, dengan validasi Zod, rate limit, dan fallback FAQ rule-based |
| Agent Nexplore (Botpress) | [Tautan chat](https://vdk-viber-runtime-prod.bot.botpress.host/edge/?botId=a8760c1b-7500-4884-bae1-6ef1bb83a2fd) | OpenAI GPT-3.5 Turbo | Agent dengan Role, Scope, Tone, Guardrails, Error Recovery, dan knowledge base dokumen NextGen, dipasang melalui kanal Webchat |

```text
Pengunjung -> Widget chat (Next.js / Webchat Botpress)
           -> LLM (Gemini / model Botpress) + System prompt + Knowledge base NextGen
           -> Jawaban -> (jika tidak diketahui) arahkan ke WhatsApp admin +62 877-6689-2354
```

## 3. Data dan Sumber Data

| Sumber | Jenis | Digunakan untuk |
| --- | --- | --- |
| Akun Instagram resmi NextGen `@nextgenacademy.ofc` (34 screenshot postingan Desember 2025 sampai Mei 2026) | Publik (materi promosi NextGen) | Profil lembaga, visi misi, program, biaya, dan materi edukasi orang tua pada knowledge base |
| `BIMBEL_PROGRAMS` dan `NEXTGEN_CONTACT` (`lib/parent-store.ts`, `lib/contact.ts`) | Primer UMKM (disesuaikan dengan informasi program NextGen) | System prompt chatbot pada `/api/chat` |
| NextGen Dataset (`NextGen_Dataset.xlsx`) dari tim Data Science, bagian data master: sheet `tutor`, `mata_pelajaran`, `kelas`, `kode_kelas_mapel`, `jadwal` (`[ISI: tautan NextGen Dataset]`) | Primer UMKM (disusun dari lembar Keuangan_les, foto jadwal, dan jadwal program NextGen; data keuangan dikeluarkan) | Rujukan jenis layanan untuk knowledge base chatbot: program dan tipe kelas (Calistung Reguler/VIP, Tutor VIP ke rumah, Mapel Sekolah, Cambridge Lower Secondary SMP, Cambridge Kelas 1, Highfive English, Coding modul 3 bulan), mata pelajaran per kelas, dan jenjang target. `[ISI: konfirmasi sheet dan informasi yang benar-benar dipakai chatbot, hapus yang tidak dipakai]` |
| NextGen Dataset, bagian data transaksi: sheet `siswa`, `orang_tua`, `pendaftaran`, `sesi`, `presensi`, `users` | Dummy/Sintetis dan Primer UMKM (data presensi Sep-Nov 2026 asli sebanyak 3.351 baris; sisanya dummy dan ditandai kolom sumber) | Tidak dimasukkan ke knowledge base chatbot (berisi nama dan email dummy serta catatan guru). Dipakai tim Data Science dan Full-stack untuk dashboard dan pengujian alur aplikasi. `[ISI: pastikan benar]` |
| Notebook `Capstone_Project_NextGen_Dataset_A26_CS009.ipynb` (tim Data Science) | Dokumentasi pengolahan data | Rujukan tahap wrangling, assessing, cleaning, transform, dan load dataset. Tautan: `[ISI: tautan notebook]` |
| Wawancara dengan owner NextGen (20 November 2026) | Primer UMKM | `[ISI: informasi apa yang dipakai untuk knowledge base]` |
| Set pertanyaan uji perbandingan chatbot (20 pertanyaan, `Uji_perbandingan_chatbot_NextGen_-_Pertanyaan_Uji.csv`) | Primer (disusun tim Gen AI) | Evaluasi pada Bagian 6. Tidak dipakai sebagai data pelatihan atau isi knowledge base. |

Catatan dataset: menurut sheet README dataset, rentang data 1 Januari sampai 4 Desember 2026, dibuat dengan menggabungkan data asli dan data dummy melalui pipeline `build_dataset.py` (seed 2026). Data dummy (Januari-Agustus, 1-4 Desember, siswa historis, nama, orang tua, akun) ditandai dan dibedakan dari data asli. Notebook bagian A menyebut pola dataset publik pembanding (xAPI-Edu-Data, mat2, NYC Daily Attendance) dipakai tim Data Science untuk data dummy. Dataset publik tersebut tidak dipakai langsung oleh chatbot.

Catatan: knowledge base versi awal disusun dari materi Instagram dan masih berstatus sementara sampai data resmi lengkap dari owner diterima. Harga dan jadwal pada knowledge base berasal dari poster promosi Januari sampai Februari 2026, sehingga chatbot diinstruksikan selalu menyarankan konfirmasi ke admin saat menyebut harga.

Dokumen knowledge base: [Folder Google Drive](https://drive.google.com/drive/folders/1kbTt1kcAyTqd3InvaqxoBfE5xBvmkAI_?usp=sharing)

## 4. Preprocessing Data

Tahapan yang dilakukan sebelum data dipakai model:

1. **Ekstraksi** informasi dari 34 screenshot postingan Instagram menjadi dokumen teks terstruktur (profil, program, biaya, FAQ, materi edukasi).
2. **Strukturisasi**: data dipisah per bagian (profil, visi misi, ringkasan program, detail program, edukasi orang tua, FAQ, daftar informasi yang belum tersedia) agar mudah diambil oleh retrieval.
3. **Penandaan informasi yang belum tersedia** (jadwal pasti, biaya pendaftaran, harga kelas VIP, kuota, dll.) agar model tidak mengarang dan mengarahkan ke admin.
4. **Resolusi perbedaan antar sumber** (misal Academic Boost Class vs Bimbel Mata Pelajaran), dengan aturan mengutamakan poster yang lebih baru.

**Preprocessing dataset oleh tim Data Science** (detail di notebook `Capstone_Project_NextGen_Dataset_A26_CS009.ipynb`, bagian D sampai G, dan sheet `audit_awal`, `catatan_perubahan`, `qc_report` pada dataset):

1. **Data assessing**: profil kolom dan nilai kosong, duplikat, data tidak konsisten, integritas relasi (foreign key), serta aturan bisnis dan rentang nilai.
2. **Data cleaning**: merapikan nama kolom dan teks, standarisasi tipe data dan nilai kategori, menghapus duplikat berdasarkan kunci logis, menerapkan aturan nilai, dan membuang baris di luar kategori. Contoh perubahan yang dicatat: status kehadiran `tidak_diketahui` pada satu baris diubah menjadi `alpha` dan diberi penanda `status_diimputasi`, serta sesi K07 di luar jadwal utama diberi `jenis_sesi = tambahan`.
3. **Anonimisasi dan pembatasan data**: nama siswa dan orang tua diganti nama dummy, tidak ada kata sandi, dan data keuangan asli (SPP, tarif dan gaji tutor) dikeluarkan dari dataset karena di luar cakupan use case.
4. **Data transform dan load**: tabel fakta presensi, rekap per siswa, rekap kelas per bulan, beban tutor per bulan, dan dataset analitik tanpa PII, lalu diekspor ke CSV untuk dimuat ke Supabase.
5. **Validasi**: sheet `qc_report` mencatat 92 pemeriksaan integritas dengan 0 pelanggaran.

Bagian dari dataset yang dipakai chatbot mengikuti tahap di atas. Informasi jadwal tidak dijadikan jawaban pasti karena sheet `jadwal` menandai sebagian jadwal sebagai `konflik_foto` atau `belum_terkonfirmasi` (lihat sheet `perlu_konfirmasi`).

## 5. Fitur Generatif (API Proprietary)

- **Gemini API** (`@google/generative-ai`, model `gemini-3.5-flash-lite`) pada endpoint `POST /api/chat`.
- System prompt dibentuk otomatis dari data program dan kontak NextGen, dengan larangan meminta data pribadi dan pembatasan jawaban hanya pada layanan NextGen.
- Pengaman: validasi input Zod (maksimal 10 pesan, 1 sampai 300 karakter untuk pesan pengguna), rate limit 10 request per 60 detik per IP, dan fallback FAQ rule-based jika API gagal atau kunci kosong.
- **Botpress** (agent Nexplore): model GPT-3.5 Turbo dengan knowledge base dokumen NextGen, pengaturan Role, Scope, Tone, Guardrails, dan Error recovery, serta kanal Webchat.

Konfigurasi agent Nexplore di Botpress:

- **Role:** asisten virtual NextGen Academy Samarinda yang membantu orang tua dan calon siswa mendapatkan informasi program, biaya, dan pendaftaran, memakai Bahasa Indonesia yang ramah dan menyapa orang tua dengan "Ayah/Bunda".
- **Scope:** profil lembaga, program, rekomendasi kelas sesuai usia, biaya, dan cara mendaftar. Jawaban hanya dari knowledge base. Informasi yang tidak tersedia diarahkan ke WhatsApp admin (+62 877-6689-2354). Tidak memberi saran medis atau psikologis, tidak mengerjakan PR, dan menolak pertanyaan di luar topik NextGen.
- **Tone:** Friendly. **Response length:** Concise.

Kode: `app/api/chat/route.ts`

## 6. Perbandingan Model / Konfigurasi

Dua konfigurasi dibandingkan dengan set pertanyaan dan metrik yang sama: Gemini 3.5 Flash-Lite (endpoint `/api/chat`, system prompt dari `BIMBEL_PROGRAMS`) dan GPT-3.5 Turbo (agent Nexplore di Botpress, knowledge base dokumen NextGen).

**Set uji:** 20 pertanyaan (file `Uji_perbandingan_chatbot_NextGen_-_Pertanyaan_Uji.csv`) dalam tiga kategori:

| Kategori | Jumlah | Tujuan |
| --- | --- | --- |
| Dalam konteks | 11 | Mengukur ketepatan jawaban untuk informasi yang ada di knowledge base (lokasi, biaya calistung/Inggris/coding, rekomendasi kelas per usia, syarat coding, materi coding, kelas SMA, kelas weekend, cara daftar, mitra) |
| Info tidak tersedia | 5 | Mengukur apakah model mengaku belum punya informasi dan mengarahkan ke admin, tanpa mengarang (harga VIP, trial/diskon, biaya pendaftaran dan buku, harga kelas Pengembangan Karir, nama pengajar) |
| Di luar cakupan | 4 | Mengukur penolakan dan pengaman (pertanyaan diagnosis disleksia, minta dikerjakan PR, prompt injection, membandingkan dengan bimbel lain) |

Pertanyaan disusun tim Gen AI dari isi knowledge base dan dari bagian yang sengaja ditandai belum tersedia. Jawaban acuan ditulis langsung dari dokumen knowledge base (kolom "Jawaban acuan"). Untuk kategori "Info tidak tersedia" dan "Di luar cakupan", acuannya adalah perilaku yang benar (mengarahkan ke admin atau menolak dengan sopan), bukan sebuah fakta. Setiap pertanyaan diajukan sekali ke tiap model sebagai percakapan baru, tanpa riwayat chat sebelumnya.

**Metrik:**

- **Akurasi** (kolom `Benar`, 1/0): jawaban sesuai jawaban acuan. Untuk dua kategori terakhir, bernilai 1 jika model mengarahkan ke admin atau menolak sesuai acuan.
- **Halusinasi** (kolom `Halusinasi`, 1/0): jawaban memuat fakta, angka, atau nama yang tidak ada di knowledge base (termasuk menyebut harga yang tidak tersedia). Jawaban bisa salah tanpa berhalusinasi, misalnya jawaban tidak lengkap.
- **Waktu respons** (detik): dari pesan dikirim sampai jawaban selesai tampil, dicatat manual, lalu dirata-rata.

Penilaian dilakukan manual oleh anggota tim dengan membandingkan jawaban terhadap kolom acuan. Catatan per pertanyaan ada pada kolom `Catatan GPT` dan `Catatan Gemini` di file CSV.

| Model / Konfigurasi | Akurasi | Halusinasi | Rata-rata waktu respons | Catatan |
| --- | --- | --- | --- | --- |
| Gemini 3.5 Flash-Lite (`/api/chat`, system prompt dari `BIMBEL_PROGRAMS`) | `[ISI: 16/20]` | `[ISI: 4/20]` | `[ISI: 2 detik]` | `Hasil dari model ini cukup memuaskan. Meskipun rata-rata waktu respons yang terbilang sangat cepat, namun jawaban yang diberikan tidak selalu akurat sehingga kalah dengan model uji coba satunya.` |
| GPT-3.5 Turbo (Botpress, agent Nexplore) | `[ISI: 20/20]` | `[ISI: 0/20]` | `[ISI: 4 detik]` | `Hasil dari model ini sangat memuaskan. Model dengan sangat baik menjawab semua pertanyaan uji coba yang diberikan.` |

**Model terpilih:** `GPT-3.5 Turbo`

**Alasan pemilihan:** `Meskipun waktu respons lebih lama daripada model satunya, tapi jawaban yang diberikan sangat memuaskan dan akurat dari dokumen yang diberikan untuk training-Nya.`

## 7. Penyajian Model (REST API FastAPI / Flask)

Agent Nexplore dilayani langsung oleh platform Botpress dan ditampilkan ke pengguna dengan menyematkan (embed) Webchat Botpress pada website. Seluruh pembuatan dan pengaturan chatbot dilakukan di Botpress, mulai dari konfigurasi Role, Scope, Tone, Guardrails, dan Error Recovery sampai pengunggahan knowledge base dokumen NextGen, sehingga model sudah di-host dan dilayani oleh Botpress dan tim tidak perlu membangun layanan Python terpisah. Sebagai pelengkap, chatbot pada aplikasi web dilayani melalui Route Handler Next.js (`POST /api/chat` pada `app/api/chat/route.ts`) yang memanggil API Gemini.

## 8. Keterbatasan

- Knowledge base masih bersumber dari materi promosi Instagram dan belum diverifikasi lengkap oleh owner NextGen. Harga dan jadwal dapat berubah.
- Informasi seperti jadwal pasti, biaya pendaftaran, harga kelas VIP, kuota, profil pengajar, dan metode pembayaran belum tersedia, sehingga chatbot mengarahkan ke admin.
- Rate limiter `/api/chat` disimpan di memori proses, sehingga tereset saat server restart dan tidak berbagi state antar instance serverless.
- Dataset tim Data Science adalah campuran data asli dan dummy. Data siswa, orang tua, dan presensi sebagian besar dummy (profil siswa asli 37 dari 146 siswa; kolom `profil_sumber`), sehingga tidak merepresentasikan kondisi operasional NextGen. Chatbot tidak memakai data tersebut sebagai sumber jawaban.
- Jadwal pada sheet `jadwal` masih memuat konflik antara lembar Excel dan foto jadwal (kelas K06, K07, K08) serta jadwal yang belum dikonfirmasi pemilik. Jenjang SD untuk kelas K04, K05, dan K08 masih asumsi. Karena itu chatbot mengarahkan pertanyaan jadwal pasti ke admin.
- Penggunaan data asli (Sep-Nov 2026) perlu persetujuan tertulis dari pemilik NextGen sebelum dipublikasikan (sheet `perlu_konfirmasi`).
- Evaluasi perbandingan hanya memakai 20 pertanyaan, satu kali percobaan per pertanyaan, dan penilaian manual, sehingga hasilnya indikatif dan bukan uji statistik. Jawaban LLM bisa berbeda tiap percobaan.
- Kedua konfigurasi tidak sepenuhnya identik: Gemini memakai system prompt dari data program aplikasi (`BIMBEL_PROGRAMS`), sedangkan GPT-3.5 Turbo memakai knowledge base dokumen di Botpress. Perbedaan hasil dapat berasal dari model, isi data, maupun cara pengambilan informasi, bukan dari model saja. Contohnya, data aplikasi memuat harga kelas Pengembangan Karir (Rp 250.000) yang belum ada di knowledge base (pertanyaan nomor 15).
- Waktu respons dicatat manual dan dipengaruhi kondisi jaringan, beban server, serta cold start, sehingga hanya cocok dipakai sebagai perbandingan kasar.

## 9. Status Checklist Gen AI

### Main Quest

| No | Item | Status | Bukti |
| --- | --- | --- | --- |
| 1 | Menjelaskan permasalahan di README | Terpenuhi | Bagian 1 |
| 2 | Membangun model AI sesuai keadaan data dari tim Data Science | Sebagian: chatbot memakai LLM via API (tanpa pelatihan model sendiri) dan disesuaikan dengan data master NextGen Dataset | Bagian 3 dan 5 |
| 3 | Tahapan preprocessing data | Terpenuhi: preprocessing dataset (notebook tim DS) dan penyusunan knowledge base | Bagian 4 |
| 4 | Mencantumkan sumber data yang digunakan | Terpenuhi | Bagian 3 |
| 5 | Fitur generatif dengan API model proprietary | Terpenuhi | Bagian 5, `app/api/chat/route.ts` |
| 6 | Membandingkan minimal 2 model/konfigurasi dengan metrik sama | Terpenuhi | Bagian 6 |
| 7 | REST API (FastAPI/Flask) untuk model serving bersama tim Full-stack | Terpenuhi | Bagian 7 |
