# PRD — Website NextGen Bimbingan Belajar (MVP Prototype)

| Item | Isi |
|---|---|
| ID Tim | A26-CS009 (Asah 2026 — Capstone) |
| UMKM | NextGen (dulu NextGen Academy), Loa Bakung, Samarinda |
| PIC UMKM | Vina Zahrotun Kamila |
| Judul Use Case | Digitalisasi Administrasi dan Perluasan Jangkauan Pemasaran Bimbingan Belajar NextGen |
| Status | Draft v0.1 |
| Periode | 8 Nov – 20 Des 2026 (4 minggu kerja) |
| Jenis hasil | Prototype/MVP untuk demo & validasi, **bukan** untuk operasional produksi |

> Legenda: `[ASUMSI]` = keputusan sementara dari penyusun PRD, boleh diubah. `[PERLU KONFIRMASI]` = informasi belum ada di dokumen sumber.
> Catatan untuk AI coding assistant: baca seluruh dokumen ini sebelum menulis kode. Ikuti urutan build di Bagian 14 dan jangan menambah fitur di luar Bagian 4.

---

## 1. Latar Belakang & Masalah

NextGen adalah bimbel non-privat full offline untuk jenjang preschool, TK, SD, SMP, SMA. Layanan: calistung, Bahasa Inggris, tutor VIP ke rumah, dan program coding (modul 3 bulan).

Masalah prioritas menurut PIC:
1. Pendaftaran, pencatatan administrasi, dan presensi masih manual (formulir kertas, Excel, foto presensi lewat WhatsApp). Akibatnya data tidak terintegrasi, rawan salah catat/hilang, dan orang tua sulit memantau kehadiran anak.
2. Promosi masih mulut ke mulut, sehingga jangkauan calon pelanggan terbatas. Calon pelanggan yang datang langsung kadang tidak terlayani karena tidak ada petugas jaga.

## 2. Tujuan & Indikator Keberhasilan

**Tujuan MVP:** satu alur demo end-to-end: admin mencatat siswa & kelas → pengajar mencatat presensi per kelas per sesi → orang tua melihat riwayat kehadiran anak → calon pelanggan melihat profil bisnis (dan bertanya ke chatbot).

**Indikator validasi (selama capstone):**
- Alur utama berjalan dari awal sampai akhir tanpa kendala kritis.
- Data siswa tersimpan, presensi tercatat sesuai kelas & sesi, profil bisnis tampil benar.
- PIC memberi feedback terkait kesesuaian alur, kemudahan penggunaan, dan hal yang perlu diperbaiki.

**Potensi indikator bisnis (tidak boleh diklaim tercapai pada tahap prototype):** pencatatan/pencarian data lebih cepat, formulir kertas berkurang, risiko salah/hilang data turun, pemantauan kehadiran lebih mudah, informasi layanan lebih mudah diakses.

## 3. Pengguna (Persona)

| Peran | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Admin (Pengelola)** | Owner/staf administrasi NextGen. Terbiasa formulir kertas & Excel | Input/ubah/cari data siswa, daftar ke kelas/program, lihat rekap kehadiran |
| **Pengajar (Guru/Tutor)** | Mengajar kelas | Pilih kelas & sesi, isi status hadir tiap siswa, (opsional) unggah foto bukti |
| **Orang Tua** | Wali murid | Login, lihat riwayat kehadiran anak (+ foto jika ada) |
| **Pengunjung (Calon pelanggan)** | Publik, tanpa login | Lihat profil, program, jenjang, jam operasional, lokasi; tanya chatbot |

UX principle: pengguna terbiasa kertas, jadi UI harus sederhana, label bahasa Indonesia, langkah sedikit, tombol besar, ramah mobile (orang tua & pengajar kemungkinan memakai HP).

## 4. Ruang Lingkup

### 4.1 In Scope (MVP)
| ID | Fitur | Prioritas |
|---|---|---|
| F1 | Desain UI/UX (Figma) | Wajib |
| F2 | Database SQL + data dummy | Wajib |
| F3 | Autentikasi & role-based access (admin/pengajar/orang tua) | Wajib |
| F4 | Halaman profil bisnis / landing page (publik) | Wajib |
| F5 | CRUD data siswa, pendaftaran, kelas/program (admin) | Wajib |
| F6 | Presensi per kelas per sesi (pengajar) | Wajib |
| F7 | Riwayat kehadiran anak (orang tua) | Wajib |
| F8 | Dashboard rekap & visualisasi kehadiran (admin) | Tambahan |
| F9 | Chatbot AI/NLP info layanan di landing page | Tambahan |
| F10 | QA, deployment, dokumentasi (panduan pengguna) | Wajib |

### 4.2 Out of Scope
- Pembayaran/penagihan digital, penggajian guru, laporan keuangan.
- Notifikasi otomatis ke orang tua; integrasi WhatsApp, Instagram, Google Maps.
- Rekrutmen guru, jobdesk, fasilitas fisik, iklan/promosi digital lanjutan.
- Data pribadi asli siswa/orang tua dan data keuangan UMKM. **Seluruh data = dummy.**
- Integrasi ke sistem/Excel UMKM yang sudah ada.

### 4.3 Perbedaan dari Use Case (perlu dijelaskan di Project Plan)
- Tambahan: unggah foto bukti presensi **opsional** (gambar dummy, demi privasi).
- Visualisasi rekap & chatbot dimasukkan sebagai fitur pendukung.

## 5. User Flow Utama

1. **Admin:** Login → tambah siswa (+ data orang tua) → daftarkan ke kelas/program → lihat/cari/ubah data → lihat dashboard rekap.
2. **Pengajar:** Login → pilih kelas → pilih sesi (tanggal) → isi status tiap siswa (Hadir/Izin/Sakit/Alpa) → (opsional) unggah foto → simpan.
3. **Orang Tua:** Login → menu "Kehadiran Anak" → pilih anak (jika >1) → lihat riwayat per sesi + foto (jika ada).
4. **Pengunjung:** Buka `/` → lihat program, jenjang, jam operasional, lokasi → buka widget chatbot → tanya → dapat jawaban.

## 6. Kebutuhan Fungsional & Acceptance Criteria

### F3 — Autentikasi & Role
- FR-3.1 Login dengan email + password. Redirect sesuai role: admin → `/admin`, pengajar → `/teacher`, orang tua → `/parent`.
- FR-3.2 Password disimpan ter-hash (bcrypt/argon2) atau memakai provider auth (lihat Bagian 9).
- FR-3.3 Setiap route & endpoint dilindungi sesuai role; akses terlarang → 403 / redirect.
- FR-3.4 Logout.
- AC: password kosong/salah → ditolak dengan pesan validasi; pengajar tidak bisa membuka `/admin`; orang tua hanya bisa melihat data anaknya sendiri.
- `[ASUMSI]` Akun dibuat oleh admin / seed. Tidak ada registrasi mandiri & lupa password pada MVP.

### F4 — Landing Page Publik (`/`)
- FR-4.1 Bagian: Hero, Tentang NextGen, Program (Calistung, Bahasa Inggris, Tutor VIP ke rumah, Coding 3 bulan), Jenjang (Preschool, TK, SD, SMP, SMA), Jam Operasional, Lokasi (alamat teks + peta embed/gambar statis), Kontak, Chatbot widget.
- FR-4.2 Tombol login ke sistem.
- FR-4.3 Responsif (mobile-first), SEO dasar (title, meta description, Open Graph).
- AC: dapat diakses tanpa login; semua info sesuai data wawancara; tidak ada data siswa.
- `[PERLU KONFIRMASI]` jam operasional, alamat lengkap, kontak, harga (tampilkan atau tidak), logo & foto resmi.

### F5 — Data Siswa, Pendaftaran, Kelas/Program (Admin)
- FR-5.1 Siswa: tambah, lihat daftar (pagination), detail, ubah, hapus/nonaktifkan, **cari** (nama).
- FR-5.2 Kelas/Program: CRUD program & kelas (nama, program, jenjang, pengajar, jadwal hari/jam).
- FR-5.3 Pendaftaran: daftarkan siswa ke satu atau lebih kelas (enrollment), status aktif/selesai.
- FR-5.4 Kelola akun pengajar dan orang tua, tautkan orang tua ↔ siswa.
- FR-5.5 Validasi: kolom wajib tidak boleh kosong; format tanggal/email valid; tidak boleh enrollment ganda siswa+kelas.
- AC: data tersimpan di DB, tampil benar, dapat diubah & dicari; input tidak valid ditolak dengan pesan jelas.

### F6 — Presensi per Kelas per Sesi (Pengajar)
- FR-6.1 Pengajar hanya melihat kelas yang diampunya.
- FR-6.2 Pilih kelas → pilih/buat sesi (tanggal, jam, topik opsional) → daftar siswa terdaftar tampil dengan pilihan status: **Hadir / Izin / Sakit / Alpa**, catatan opsional.
- FR-6.3 Simpan seluruh presensi sekali kirim (bulk). Edit presensi sesi yang sama diizinkan (upsert).
- FR-6.4 Unggah foto bukti **opsional** per sesi: JPG/PNG/WebP, maks 2 MB, validasi tipe & ukuran. `[ASUMSI]` 1 foto per sesi (bukan per siswa); jika admin ingin per siswa, ubah.
- FR-6.5 Kegagalan unggah foto tidak boleh membatalkan penyimpanan presensi teks.
- AC: presensi tersimpan sesuai siswa+kelas+sesi; input belum lengkap (ada siswa belum diberi status / kelas/sesi belum dipilih) ditolak dengan pesan validasi.

### F7 — Riwayat Kehadiran Anak (Orang Tua)
- FR-7.1 Daftar anak milik orang tua login → pilih anak.
- FR-7.2 Tabel/list riwayat: tanggal, kelas, status, catatan, foto (jika ada). Filter bulan/kelas.
- FR-7.3 Ringkasan sederhana (jumlah hadir/izin/sakit/alpa, % kehadiran).
- AC: data identik dengan input pengajar; jika belum ada data → tampil "Riwayat kehadiran belum tersedia".

### F8 — Dashboard Rekap & Visualisasi (Admin, tambahan)
- FR-8.1 Kartu ringkasan: total siswa aktif, total kelas, rata-rata kehadiran.
- FR-8.2 Grafik: % kehadiran per kelas/program (bar), tren kehadiran per minggu/bulan (line), distribusi status (pie/donut).
- FR-8.3 Filter: program, kelas, rentang tanggal.
- FR-8.4 Data kosong → pesan "Riwayat kehadiran belum tersedia".
- Catatan: agregasi dilakukan di SQL/endpoint (`/api/admin/attendance/summary`). Skrip eksplorasi/analisis (Python/Pandas/Colab) tetap dibuat tim Data Science sebagai bagian Main Quest, dan logika finalnya dipindahkan ke query/endpoint.

### F9 — Chatbot Info Layanan (tambahan)
- FR-9.1 Widget chat mengambang di landing page, tanpa login.
- FR-9.2 Menjawab seputar: program, jenjang, jam operasional, lokasi, alur pendaftaran umum.
- FR-9.3 Jawaban **grounded** pada basis pengetahuan (`faq_entries` / dokumen info NextGen). Pertanyaan di luar cakupan/tidak jelas → "Maaf, informasi tersebut belum tersedia. Silakan hubungi admin NextGen." Tidak boleh mengarang harga/jadwal/janji.
- FR-9.4 Batasi panjang input (mis. 300 karakter), rate limit per IP, cache untuk pertanyaan umum.
- FR-9.5 **Fallback** ke rule-based FAQ (keyword matching) jika API LLM error/kena rate limit.
- FR-9.6 Chatbot **tidak** menerima/menyimpan data pribadi; tampilkan disclaimer singkat.
- AC: pertanyaan relevan dijawab sesuai data; pertanyaan di luar cakupan ditolak sopan; fallback aktif saat API dimatikan.
- `[ASUMSI]` Pendekatan: RAG ringan (retrieval FAQ top-k + LLM free tier). Model/penyedia belum ditetapkan. `[PERLU KONFIRMASI]`

## 7. Model Data (PostgreSQL)

```
users            (id PK, name, email UNIQUE, password_hash, role ENUM[admin,teacher,parent], is_active, created_at)
students         (id PK, full_name, level ENUM[preschool,tk,sd,smp,sma], school_grade, birth_date NULL, parent_id FK→users, status ENUM[active,inactive], created_at)
programs         (id PK, name, description, level_target)
classes          (id PK, name, program_id FK, teacher_id FK→users, day_of_week, start_time, end_time, is_active)
enrollments      (id PK, student_id FK, class_id FK, status ENUM[active,completed], enrolled_at, UNIQUE(student_id,class_id))
class_sessions   (id PK, class_id FK, session_date, start_time, end_time, topic NULL, photo_url NULL, UNIQUE(class_id,session_date,start_time))
attendance       (id PK, session_id FK, student_id FK, status ENUM[hadir,izin,sakit,alpa], note NULL, recorded_by FK→users, recorded_at, UNIQUE(session_id,student_id))
faq_entries      (id PK, category, question, answer, keywords TEXT[])      -- basis chatbot
chat_logs        (id PK, question, answer, source ENUM[llm,fallback], created_at)   -- opsional, tanpa PII
```
Index: `students(full_name)`, `attendance(student_id, session_id)`, `class_sessions(class_id, session_date)`.
Relasi: orang tua 1—N siswa; kelas 1—N sesi; siswa N—N kelas via enrollments.
`[ASUMSI]` Foto disimpan per sesi (`class_sessions.photo_url`). Bila per siswa, pindahkan ke `attendance.photo_url`.

### Data dummy (seed script)
- 1 admin, 3 pengajar, ~20 akun orang tua, ~30 siswa lintas jenjang (preschool–SMA), 6 kelas (Calistung, Bahasa Inggris, Coding, Tutor VIP, dll.), ±8 sesi per kelas, presensi bervariasi, 1–2 akun orang tua **tanpa** data presensi (untuk uji empty state).
- Nama fiktif, tanpa data asli. Kredensial demo diatur lewat `.env`/README, **jangan ditulis di repo publik**.
- Gambar presensi: ilustrasi bebas hak cipta.

## 8. Rancangan API (REST, JSON)

Semua respons: `{ "data": ..., "error": null | { "code", "message", "fields?" } }`.

| Method | Endpoint | Role | Fungsi |
|---|---|---|---|
| POST | `/api/auth/login` · `/api/auth/logout` | publik/auth | Login/logout |
| GET | `/api/me` | auth | Profil + role |
| GET/POST | `/api/students` | admin | List (`?q=&page=`) / tambah |
| GET/PUT/DELETE | `/api/students/:id` | admin | Detail/ubah/nonaktifkan |
| GET/POST | `/api/programs`, `/api/classes` | admin (GET: teacher) | CRUD program & kelas |
| PUT/DELETE | `/api/programs/:id`, `/api/classes/:id` | admin | Ubah/hapus |
| POST/DELETE | `/api/enrollments` | admin | Daftarkan/keluarkan siswa dari kelas |
| GET/POST | `/api/users` | admin | Kelola pengajar & orang tua |
| GET | `/api/teacher/classes` | teacher | Kelas yang diampu |
| GET/POST | `/api/classes/:id/sessions` | teacher/admin | List/buat sesi |
| GET | `/api/sessions/:id/attendance` | teacher/admin | Daftar siswa + status |
| PUT | `/api/sessions/:id/attendance` | teacher | Simpan presensi bulk (+ foto multipart opsional) |
| GET | `/api/parent/children` | parent | Daftar anak |
| GET | `/api/parent/children/:id/attendance` | parent (hanya anaknya) | Riwayat kehadiran |
| GET | `/api/admin/attendance/summary` | admin | Agregasi untuk dashboard |
| POST | `/api/chat` | publik | Chatbot |
| GET | `/api/public/profile` | publik | Konten profil (opsional jika tidak statis) |

Aturan: validasi input di server (schema validator, mis. Zod), otorisasi per-role & per-kepemilikan (parent hanya data anaknya, teacher hanya kelasnya), kode status benar (400/401/403/404/422).

## 9. Tech Stack

> `[ASUMSI]` Project plan hanya menyebut opsi ("Node.js/Python", "PostgreSQL/MySQL/Supabase", "GitHub & Vercel"). Usulan di bawah dipilih agar cocok dengan tim full-stack & hosting gratis. `[PERLU KONFIRMASI]` dan sesuaikan dengan Checklist Tech Stack (Main Quest) tiap learning path.

| Lapisan | Pilihan | Catatan |
|---|---|---|
| Frontend | Next.js (App Router) + TypeScript + Tailwind CSS + shadcn/ui | Responsif; chart: Recharts |
| Backend/API | Next.js Route Handlers (atau service terpisah Node/Express/FastAPI bila Main Quest mewajibkan) | Kontrak JSON di Bagian 8 |
| Database | PostgreSQL (Supabase free tier) | ORM: Prisma atau Drizzle |
| Auth | Auth.js (NextAuth) credentials **atau** Supabase Auth, session/JWT + RBAC middleware | |
| Storage | Supabase Storage (bucket `attendance-photos`) | maks 2 MB |
| Data analysis | Python, Pandas, Jupyter/Colab (eksplorasi) → logika final di SQL/endpoint | Notebook disimpan di `/notebooks` |
| Chatbot | LLM API free tier + retrieval `faq_entries`; fallback rule-based | Folder `/lib/chatbot` |
| Desain | Figma | |
| Deploy | Vercel (app) + Supabase (DB/storage) | Cold start bisa terjadi; cadangan: localhost + tunneling saat demo |
| VCS | GitHub, branch `main` + feature branch, PR review | |
| Test | Vitest/Jest (unit), Playwright (E2E) | |

## 10. Kebutuhan Non-Fungsional

- **Keamanan:** hash password, HTTPS, validasi & sanitasi input, RBAC server-side, secret hanya di env var (jangan commit), upload hanya JPG/PNG/WebP ≤ 2 MB, rate limit login & chat.
- **Privasi:** hanya data dummy; tidak ada PII asli; log chatbot tanpa PII.
- **Performa:** halaman utama dimuat ≤ 3 detik pada koneksi 4G; list siswa dipaginasi.
- **Aksesibilitas/UX:** bahasa Indonesia, kontras cukup, tombol ≥ 44px, form dengan pesan error jelas.
- **Kompatibilitas:** Chrome/Edge/Firefox/Safari terbaru; mobile 360px ke atas.
- **Ketersediaan demo:** app ter-deploy dan dapat diakses saat sesi demo; ada rekaman video cadangan.
- **Keterpeliharaan:** struktur modular, `.env.example`, README setup, seed script, lint/format.

## 11. Peta Halaman (UI)

```
/                      Landing page + chatbot (publik)
/login                 Login
/admin                 Dashboard rekap (F8)
/admin/students        Daftar + cari + tambah/ubah siswa
/admin/students/[id]   Detail + enrollment
/admin/classes         Program & kelas
/admin/users           Akun pengajar & orang tua
/teacher               Kelas saya
/teacher/classes/[id]  Daftar sesi + buat sesi
/teacher/sessions/[id] Form presensi (+ unggah foto)
/parent                Pilih anak
/parent/children/[id]  Riwayat kehadiran
/403, /404             Halaman error
```

## 12. Rencana Pengujian

| Fitur | Skenario | Hasil diharapkan |
|---|---|---|
| Auth/RBAC | Login 3 role; password kosong/salah; akses route role lain | Redirect sesuai role; salah → pesan validasi; akses terlarang ditolak |
| Landing page | Buka tanpa login; cek program, jenjang, jam, lokasi | Tampil benar & publik |
| CRUD siswa/kelas | Tambah/ubah/cari; kolom wajib kosong; format salah; enrollment ganda | Tersimpan benar; input tidak valid ditolak |
| Presensi | Pilih kelas+sesi; status belum lengkap; kelas/sesi belum dipilih; unggah foto valid/>2 MB/format salah | Tersimpan per siswa+kelas+sesi; error ditangani; kegagalan foto tidak membatalkan presensi |
| Riwayat anak | Akun dengan/tanpa data; coba akses anak lain | Data akurat; empty state; akses anak lain ditolak |
| Dashboard | Data beberapa kelas; data kosong | Grafik sesuai; empty state |
| Chatbot | Pertanyaan relevan, di luar cakupan, tidak jelas, terlalu panjang; matikan API | Jawaban sesuai / "belum tersedia"; fallback aktif |
| E2E | Admin → pengajar → orang tua → pengunjung | Seluruh alur terhubung |

Pencatatan hasil uji: `[PERLU KONFIRMASI]` (mis. Google Sheets / GitHub Issues / Trello). Setiap bug: perbaiki lalu uji ulang.

## 13. Jadwal (4 Minggu)

> Catatan: rentang tanggal di Project Plan perlu dirapikan (lihat Bagian 16).

| Minggu | Fokus | Output |
|---|---|---|
| 1 (8–15 Nov) | Meeting PIC, Project Plan, pakta integritas, UI/UX Figma, ERD & skema SQL, kumpulkan materi konten & dataset chatbot | Figma, ERD, skema DB, konten, kontrak API |
| 2 (16–23 Nov) | Landing page + login + shell dashboard; Back-End API (auth, siswa, program); skrip data & visual; konfigurasi chatbot | Auth+RBAC jalan, CRUD siswa jalan, seed data, prototipe chatbot |
| 3 (24 Nov–10 Des) | Presensi + riwayat orang tua; integrasi FE–BE–DB; integrasi dashboard & chatbot; E2E test; **alur utama selesai di akhir minggu 3** | Seluruh fitur terhubung & ter-deploy |
| 4 (11–20 Des) | Panduan pengguna, demo ke PIC, feedback, perbaikan akhir, finalisasi dokumentasi | Prototype final, dokumen uji, panduan, catatan feedback |

Pembagian tanggung jawab (sesuai Project Plan):
- **UI/UX:** Fakhri, Yudha · **DB & dummy:** Ghifari, Nabil · **Auth/RBAC:** Yudha · **Landing page:** Fakhri
- **CRUD siswa & kelas:** Yudha, Fakhri · **Presensi:** Yudha, Fakhri · **Riwayat orang tua:** Fakhri
- **Dashboard/visualisasi:** Nabil, Triyanti · **Chatbot:** Reswara, Ghifari
- **QA, deployment, dokumentasi:** Reswara, Nabil, seluruh tim

## 14. Urutan Build untuk IDE / AI Assistant

1. Inisialisasi repo: Next.js + TS + Tailwind + shadcn/ui, ESLint/Prettier, `.env.example`, struktur folder (`/app`, `/lib`, `/components`, `/db`, `/notebooks`, `/docs`).
2. Skema DB + migrasi + **seed script** (Bagian 7).
3. Auth + middleware RBAC + halaman login + layout per role.
4. CRUD program/kelas/siswa/enrollment/user (admin) dengan validasi Zod.
5. Sesi & presensi bulk (pengajar) + unggah foto opsional.
6. Riwayat kehadiran (orang tua) dengan pembatasan kepemilikan data.
7. Landing page statis dari konten profil.
8. Endpoint agregasi + dashboard grafik.
9. Chatbot: retrieval FAQ → LLM → fallback rule-based → widget UI.
10. Test (unit + E2E), perbaikan bug, deploy Vercel/Supabase, README + panduan pengguna.

**Konvensi kode:** TypeScript strict, validasi di batas API, semua teks UI bahasa Indonesia, komponen kecil & reusable, tidak ada secret di repo, commit kecil dengan pesan jelas, tiap fitur punya minimal 1 test.

**Definition of Done per fitur:** memenuhi AC, validasi input salah/kosong teruji, empty state ada, responsif, lolos lint & test, ter-merge ke `main`.

## 15. Risiko & Mitigasi

| Risiko | Mitigasi | Cadangan |
|---|---|---|
| Contoh formulir/Excel dari UMKM belum diterima | Minta ke PIC di minggu 1 (tanpa data pribadi) | Susun atribut dummy dari hasil wawancara |
| Foto presensi terlalu besar / kuota storage habis | Opsional, maks 2 MB, validasi format | Kompres di FE; presensi teks tetap tersimpan |
| API LLM down / rate limit | Batasi input, cache FAQ, pantau kuota | Fallback rule-based FAQ |
| Integrasi FE–BE–DB mundur di minggu 3 | Kontrak API & skema disepakati minggu 1; integrasi bertahap sejak minggu 2 | Prioritaskan 4 fitur wajib; chatbot & dashboard modular |
| PIC sulit dijadwalkan di minggu 4 | Hubungi sejak akhir minggu 2/3 | Demo online / video + kuesioner |
| Cold start hosting saat demo | Warm-up sebelum demo | Localhost + tunneling |

## 16. Pertanyaan Terbuka / Hal yang Perlu Dikonfirmasi

1. **Checklist Tech Stack (Main Quest)** tiap learning path (Data Science, AI Full-Stack, Next-Gen AI Engineer) belum ada di dokumen. Perlu dicek agar stack di Bagian 9 memenuhi semua item wajib.
2. **Konten profil:** jam operasional, alamat lengkap, kontak/WA, daftar mata pelajaran, harga (tampil atau tidak), logo & foto resmi.
3. **Struktur kelas & jadwal:** apakah kelas punya jadwal tetap mingguan? Berapa siswa per kelas? Apakah tutor VIP ke rumah dicatat sebagai kelas 1 siswa?
4. **Pendaftaran:** apakah admin yang menginput pendaftaran (sesuai Project Plan), atau orang tua juga bisa mendaftar via website (sesuai asumsi di use case)?
5. **Foto presensi:** satu foto per sesi atau per siswa? Perlu tampil ke orang tua?
6. **Status presensi:** cukup Hadir/Izin/Sakit/Alpa? Perlu "Terlambat"?
7. **Akun:** admin membuat akun orang tua & pengajar, atau perlu registrasi/lupa password?
8. **Penyedia LLM & model** untuk chatbot (API apa, atau model open-source lokal)?
9. **Alat pencatatan hasil uji** (Sheets, GitHub Issues, dll.) dan **bahasa/tema visual** (warna brand NextGen?).
10. **Inkonsistensi jadwal di Project Plan:** Minggu 3 tertulis 24 Nov–10 Des (±17 hari) dan Minggu 1–2 masing-masing 8 hari; sedangkan Minggu 4 tertulis 11–20 Des. Mohon rapikan pembagian 4 minggu. Selain itu, kolom "Hasil yang ditargetkan" dan "Penanggung jawab" di jadwal Minggu 1–4 masih `[Isi]`.
11. **Persetujuan PIC** atas use case dan penggunaan data selama capstone (status di dokumen: "sudah dikonfirmasi", tetapi catatan tindak lanjut masih meminta konfirmasi).
