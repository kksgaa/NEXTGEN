# PRD - Website NextGen Bimbingan Belajar (MVP Prototype)

> **Fungsi file ini:** menjelaskan *apa* yang harus dibangun.
> Tampilan → `STYLEGUIDE.md` · Teknologi → `TECHSTACK.md` · Pekerjaan → `TASK.md` · Keamanan → `SECURITY.md`

| Item | Isi |
|---|---|
| ID Tim | A26-CS009 (Asah 2026 - Capstone) |
| UMKM | NextGen (dulu NextGen Academy), Loa Bakung, Samarinda |
| PIC UMKM | Vina Zahrotun Kamila |
| Judul Use Case | Digitalisasi Administrasi dan Perluasan Jangkauan Pemasaran Bimbingan Belajar NextGen |
| Status | Draft v0.2 |
| Periode | 8 Nov – 20 Des 2026 (4 minggu) |
| Jenis hasil | Prototype/MVP untuk demo & validasi, **bukan** operasional produksi |

Legenda: `[ASUMSI]` = keputusan sementara, boleh diubah. `[PERLU KONFIRMASI]` = informasi belum ada di dokumen sumber.

---

## 1. Latar Belakang & Masalah

NextGen adalah bimbel non-privat full offline untuk preschool, TK, SD, SMP, SMA. Layanan: calistung, Bahasa Inggris, tutor VIP ke rumah, program coding (modul 3 bulan).

Masalah prioritas menurut PIC:
1. Pendaftaran, administrasi, dan presensi masih manual (formulir kertas, Excel, foto presensi via WhatsApp). Data tidak terintegrasi, rawan salah catat/hilang, orang tua sulit memantau kehadiran.
2. Promosi masih mulut ke mulut sehingga jangkauan terbatas. Calon pelanggan yang datang langsung kadang tidak terlayani karena tidak ada petugas jaga.

## 2. Tujuan & Indikator Keberhasilan

**Tujuan MVP:** satu alur demo end-to-end: admin mencatat siswa & kelas → pengajar mencatat presensi per kelas per sesi → orang tua melihat riwayat kehadiran anak → calon pelanggan melihat profil bisnis dan bertanya ke chatbot.

**Indikator validasi (selama capstone):**
- Alur utama berjalan dari awal sampai akhir tanpa kendala kritis.
- Data siswa tersimpan, presensi tercatat sesuai kelas & sesi, profil bisnis tampil benar.
- PIC memberi feedback soal kesesuaian alur, kemudahan penggunaan, dan hal yang perlu diperbaiki.

**Potensi indikator bisnis (tidak boleh diklaim tercapai pada tahap prototype):** pencatatan/pencarian data lebih cepat, formulir kertas berkurang, risiko salah/hilang data turun, pemantauan kehadiran lebih mudah, informasi layanan lebih mudah diakses.

## 3. Pengguna

| Peran | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Admin (Pengelola)** | Owner/staf administrasi. Terbiasa kertas & Excel | Input/ubah/cari siswa, daftarkan ke kelas, lihat rekap kehadiran |
| **Pengajar** | Mengajar kelas | Pilih kelas & sesi, isi status hadir, (opsional) unggah foto |
| **Orang Tua** | Wali murid | Login, lihat riwayat kehadiran anak (+ foto jika ada) |
| **Pengunjung** | Publik, tanpa login | Lihat profil, program, jenjang, jam, lokasi; tanya chatbot |

## 4. Ruang Lingkup

### 4.1 In Scope
| ID | Fitur | Prioritas |
|---|---|---|
| F1 | Desain UI/UX (Figma) | Wajib |
| F2 | Database SQL + data dummy | Wajib |
| F3 | Autentikasi & role-based access | Wajib |
| F4 | Landing page profil bisnis (publik) | Wajib |
| F5 | CRUD siswa, pendaftaran, kelas/program (admin) | Wajib |
| F6 | Presensi per kelas per sesi (pengajar) | Wajib |
| F7 | Riwayat kehadiran anak (orang tua) | Wajib |
| F8 | Dashboard rekap & visualisasi kehadiran (admin) | Tambahan |
| F9 | Chatbot AI/NLP info layanan | Tambahan |
| F10 | QA, deployment, dokumentasi | Wajib |

### 4.2 Out of Scope
- Pembayaran/penagihan digital, penggajian guru, laporan keuangan.
- Notifikasi otomatis ke orang tua; integrasi WhatsApp, Instagram, Google Maps.
- Rekrutmen guru, jobdesk, fasilitas fisik, promosi digital lanjutan.
- Data pribadi asli siswa/orang tua dan data keuangan UMKM. **Seluruh data = dummy.**
- Integrasi ke sistem/Excel UMKM yang sudah ada.

### 4.3 Perbedaan dari Use Case
- Tambahan: unggah foto bukti presensi **opsional** (gambar dummy, demi privasi).
- Visualisasi rekap & chatbot dimasukkan sebagai fitur pendukung.

## 5. User Flow Utama

1. **Admin:** Login → tambah siswa (+ orang tua) → daftarkan ke kelas/program → lihat/cari/ubah → lihat dashboard rekap.
2. **Pengajar:** Login → pilih kelas → pilih/buat sesi → isi status tiap siswa → (opsional) unggah foto → simpan.
3. **Orang Tua:** Login → "Kehadiran Anak" → pilih anak → lihat riwayat per sesi + foto.
4. **Pengunjung:** Buka `/` → lihat info layanan → buka chatbot → tanya → dapat jawaban.

## 6. Kebutuhan Fungsional & Acceptance Criteria (AC)

### F3 - Autentikasi & Role
- FR-3.1 Login email + password. Redirect: admin → `/admin`, pengajar → `/teacher`, orang tua → `/parent`.
- FR-3.2 Setiap route & endpoint dilindungi sesuai role (403 / redirect bila terlarang).
- FR-3.3 Logout.
- **AC:** password kosong/salah ditolak dengan pesan validasi; pengajar tidak bisa membuka `/admin`; orang tua hanya melihat data anaknya.
- `[ASUMSI]` Akun dibuat admin/seed. Tidak ada registrasi mandiri & lupa password di MVP.

### F4 - Landing Page (`/`)
- FR-4.1 Bagian: Hero, Tentang, Program (Calistung, Bahasa Inggris, Tutor VIP ke rumah, Coding 3 bulan), Jenjang (Preschool–SMA), Jam Operasional, Lokasi, Kontak, Chatbot.
- FR-4.2 Tombol masuk ke sistem (login).
- FR-4.3 Responsif mobile-first, SEO dasar (title, meta description, Open Graph).
- **AC:** terbuka tanpa login; info sesuai data wawancara; tidak menampilkan data siswa.
- `[PERLU KONFIRMASI]` jam operasional, alamat lengkap, kontak, harga, logo & foto resmi.

### F5 - Siswa, Pendaftaran, Kelas/Program (Admin)
- FR-5.1 Siswa: tambah, daftar (paginasi), detail, ubah, nonaktifkan, **cari** nama.
- FR-5.2 Program & kelas: CRUD (nama, program, jenjang, pengajar, jadwal).
- FR-5.3 Pendaftaran: daftarkan siswa ke satu/lebih kelas (enrollment).
- FR-5.4 Kelola akun pengajar & orang tua; tautkan orang tua ↔ siswa.
- FR-5.5 Validasi: kolom wajib, format tanggal/email, tidak ada enrollment ganda.
- **AC:** data tersimpan, tampil, bisa diubah & dicari; input tidak valid ditolak dengan pesan jelas.

### F6 - Presensi per Kelas per Sesi (Pengajar)
- FR-6.1 Pengajar hanya melihat kelas yang diampunya.
- FR-6.2 Pilih kelas → pilih/buat sesi (tanggal, jam, topik opsional) → status tiap siswa: **Hadir / Izin / Sakit / Alpa**, catatan opsional.
- FR-6.3 Simpan bulk; edit presensi sesi yang sama diizinkan (upsert).
- FR-6.4 Foto bukti **opsional**: JPG/PNG/WebP, maks 2 MB. `[ASUMSI]` 1 foto per sesi.
- FR-6.5 Gagal unggah foto tidak membatalkan penyimpanan presensi.
- **AC:** presensi tersimpan per siswa+kelas+sesi; input belum lengkap atau kelas/sesi belum dipilih ditolak dengan pesan validasi.

### F7 - Riwayat Kehadiran Anak (Orang Tua)
- FR-7.1 Daftar anak → pilih anak.
- FR-7.2 Riwayat: tanggal, kelas, status, catatan, foto. Filter bulan/kelas.
- FR-7.3 Ringkasan: jumlah hadir/izin/sakit/alpa dan % kehadiran.
- **AC:** data identik dengan input pengajar; belum ada data → "Riwayat kehadiran belum tersedia".

### F8 - Dashboard Rekap (Admin, tambahan)
- FR-8.1 Kartu: total siswa aktif, total kelas, rata-rata kehadiran.
- FR-8.2 Grafik: % kehadiran per kelas/program (bar), tren mingguan/bulanan (line), distribusi status (donut).
- FR-8.3 Filter: program, kelas, rentang tanggal.
- FR-8.4 Data kosong → pesan "Riwayat kehadiran belum tersedia".
- Catatan: agregasi di SQL/endpoint. Notebook analisis (Python/Pandas) tetap dibuat tim Data Science.

### F9 - Chatbot Info Layanan (tambahan)
- FR-9.1 Widget chat di landing page, tanpa login.
- FR-9.2 Menjawab: program, jenjang, jam operasional, lokasi, alur pendaftaran umum.
- FR-9.3 Jawaban **grounded** pada basis pengetahuan (`faq_entries`). Di luar cakupan → "Maaf, informasi tersebut belum tersedia. Silakan hubungi admin NextGen." Dilarang mengarang harga/jadwal/janji.
- FR-9.4 Batas input 300 karakter, rate limit per IP, cache pertanyaan umum.
- FR-9.5 Fallback rule-based (keyword FAQ) bila API LLM error/rate limit.
- FR-9.6 Tidak menerima/menyimpan data pribadi; tampilkan disclaimer singkat.
- **AC:** relevan → dijawab sesuai data; di luar cakupan → ditolak sopan; fallback aktif saat API dimatikan.

## 7. Model Data

```
users           (id PK, name, email UNIQUE, password_hash, role ENUM[admin,teacher,parent], is_active, created_at)
students        (id PK, full_name, level ENUM[preschool,tk,sd,smp,sma], school_grade, birth_date NULL, parent_id FK→users, status ENUM[active,inactive], created_at)
programs        (id PK, name, description, level_target)
classes         (id PK, name, program_id FK, teacher_id FK→users, day_of_week, start_time, end_time, is_active)
enrollments     (id PK, student_id FK, class_id FK, status ENUM[active,completed], enrolled_at, UNIQUE(student_id,class_id))
class_sessions  (id PK, class_id FK, session_date, start_time, end_time, topic NULL, photo_url NULL, UNIQUE(class_id,session_date,start_time))
attendance      (id PK, session_id FK, student_id FK, status ENUM[hadir,izin,sakit,alpa], note NULL, recorded_by FK→users, recorded_at, UNIQUE(session_id,student_id))
faq_entries     (id PK, category, question, answer, keywords TEXT[])
chat_logs       (id PK, question, answer, source ENUM[llm,fallback], created_at)  -- tanpa PII
```
Index: `students(full_name)`, `attendance(student_id, session_id)`, `class_sessions(class_id, session_date)`.
Relasi: orang tua 1-N siswa; kelas 1-N sesi; siswa N-N kelas via enrollments.

### Data dummy (seed)
1 admin, 3 pengajar, ±20 orang tua, ±30 siswa lintas jenjang, 6 kelas (Calistung, Bahasa Inggris, Coding, Tutor VIP, dll.), ±8 sesi per kelas, presensi bervariasi, 1–2 orang tua **tanpa** data presensi (uji empty state). Nama fiktif. Gambar presensi: ilustrasi bebas hak cipta.

## 8. Rancangan API (REST, JSON)

Format respons: `{ "data": ..., "error": null | { "code", "message", "fields?" } }`

| Method | Endpoint | Role | Fungsi |
|---|---|---|---|
| POST | `/api/auth/login`, `/api/auth/logout` | publik/auth | Login/logout |
| GET | `/api/me` | auth | Profil + role |
| GET/POST | `/api/students` | admin | List (`?q=&page=`) / tambah |
| GET/PUT/DELETE | `/api/students/:id` | admin | Detail/ubah/nonaktifkan |
| GET/POST | `/api/programs`, `/api/classes` | admin (GET: teacher) | CRUD |
| PUT/DELETE | `/api/programs/:id`, `/api/classes/:id` | admin | Ubah/hapus |
| POST/DELETE | `/api/enrollments` | admin | Daftar/keluarkan siswa |
| GET/POST | `/api/users` | admin | Kelola pengajar & orang tua |
| GET | `/api/teacher/classes` | teacher | Kelas diampu |
| GET/POST | `/api/classes/:id/sessions` | teacher/admin | List/buat sesi |
| GET | `/api/sessions/:id/attendance` | teacher/admin | Siswa + status |
| PUT | `/api/sessions/:id/attendance` | teacher | Simpan bulk (+ foto multipart opsional) |
| GET | `/api/parent/children` | parent | Daftar anak |
| GET | `/api/parent/children/:id/attendance` | parent (anaknya) | Riwayat |
| GET | `/api/admin/attendance/summary` | admin | Agregasi dashboard |
| POST | `/api/chat` | publik | Chatbot |

Kode status: 400/401/403/404/422 dipakai dengan benar. Aturan keamanan lihat `SECURITY.md`.

## 9. Peta Halaman

```
/                      Landing + chatbot (publik)
/login                 Login
/admin                 Dashboard rekap
/admin/students        Daftar + cari + tambah/ubah
/admin/students/[id]   Detail + enrollment
/admin/classes         Program & kelas
/admin/users           Akun pengajar & orang tua
/teacher               Kelas Mengajar
/teacher/classes/[id]  Daftar sesi + buat sesi
/teacher/sessions/[id] Form presensi (+ foto)
/parent                Pilih anak
/parent/children/[id]  Riwayat kehadiran
/403, /404             Halaman error
```

## 10. Kebutuhan Non-Fungsional
- **Performa:** halaman utama ≤ 3 detik di 4G; list dipaginasi.
- **Kompatibilitas:** Chrome/Edge/Firefox/Safari terbaru; mobile mulai 360px.
- **Ketersediaan demo:** ter-deploy saat demo; ada video rekaman cadangan.
- **Keterpeliharaan:** modular, `.env.example`, README, seed script, lint/format.
- Keamanan & privasi → `SECURITY.md`. Aksesibilitas & UX → `STYLEGUIDE.md`.

## 11. Rencana Pengujian

| Fitur | Skenario | Hasil diharapkan |
|---|---|---|
| Auth/RBAC | Login 3 role; password kosong/salah; akses route role lain | Redirect sesuai role; salah → pesan validasi; terlarang ditolak |
| Landing | Buka tanpa login; cek program, jenjang, jam, lokasi | Tampil benar & publik |
| CRUD siswa/kelas | Tambah/ubah/cari; kolom wajib kosong; format salah; enrollment ganda | Tersimpan; input tidak valid ditolak |
| Presensi | Status belum lengkap; kelas/sesi belum dipilih; foto valid / >2 MB / format salah | Tersimpan benar; error ditangani; foto gagal ≠ presensi gagal |
| Riwayat anak | Akun dengan/tanpa data; akses anak lain | Data akurat; empty state; akses ditolak |
| Dashboard | Data beberapa kelas; data kosong | Grafik sesuai; empty state |
| Chatbot | Relevan, di luar cakupan, tidak jelas, terlalu panjang; API dimatikan | Jawaban sesuai / "belum tersedia"; fallback aktif |
| E2E | Admin → pengajar → orang tua → pengunjung | Seluruh alur terhubung |

Pencatatan hasil uji: `[PERLU KONFIRMASI]` (Sheets / GitHub Issues / Trello).

## 12. Risiko & Mitigasi

| Risiko | Mitigasi | Cadangan |
|---|---|---|
| Contoh formulir/Excel UMKM belum diterima | Minta ke PIC minggu 1 (tanpa data pribadi) | Atribut dummy dari hasil wawancara |
| Foto terlalu besar / kuota storage habis | Opsional, maks 2 MB, validasi format | Kompres di FE; presensi teks tetap tersimpan |
| API LLM down / rate limit | Batasi input, cache, pantau kuota | Fallback rule-based |
| Integrasi minggu 3 mundur | Kontrak API & skema disepakati minggu 1; integrasi bertahap | Prioritaskan fitur wajib; chatbot & dashboard modular |
| PIC sulit dijadwalkan minggu 4 | Hubungi sejak akhir minggu 2/3 | Demo online / video + kuesioner |
| Cold start hosting saat demo | Warm-up sebelum demo | Localhost + tunneling |

## 13. Pertanyaan Terbuka
1. Checklist Tech Stack (Main Quest) tiap learning path belum tersedia - cocokkan dengan `TECHSTACK.md`.
2. Konten profil: jam operasional, alamat, kontak, harga, logo & foto resmi.
3. Struktur kelas & jadwal: tetap mingguan? Tutor VIP dicatat sebagai kelas 1 siswa?
4. Pendaftaran: diinput admin (Project Plan) atau juga lewat website (asumsi use case)?
5. Foto presensi: per sesi atau per siswa? Perlu tampil ke orang tua?
6. Perlu status "Terlambat"?
7. Akun: dibuat admin saja, atau perlu registrasi/lupa password?
8. Penyedia & model LLM untuk chatbot.
9. Alat pencatatan hasil uji; warna brand NextGen.
10. Rentang tanggal minggu 1–4 di Project Plan tidak konsisten (Minggu 3: 24 Nov–10 Des) dan kolom hasil/penanggung jawab masih `[Isi]`.
