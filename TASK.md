# TASK - Pemecahan Pekerjaan NextGen

> **Fungsi file ini:** memecah pekerjaan jadi bagian kecil yang bisa dikerjakan satu per satu.
> Kerjakan **berurutan per fase**. Centang `[x]` setelah selesai dan lolos *Definition of Done* (di bawah).
> Setiap task merujuk ID fitur di `PRD.md` (F1–F10). Penanggung jawab mengikuti Project Plan.

**Singkatan tim:** NDA = Nabil Daffa (Leader/DS) · TA = Triyanti Aulia (DS) · YTA = Yudha Tri Atmaja (FS) · MFK = Muhammad Fakhri Al-Kautsar (FS) · RGR = Reswara Ganendra (AI) · GAA = Ghifari Al-Azhar (AI)

**Target besar:** semua fitur utama terhubung dan berjalan di **akhir Minggu 3**. Minggu 4 = uji menyeluruh, demo PIC, perbaikan, dokumentasi.

> `[PERLU KONFIRMASI]` Tanggal minggu di Project Plan tidak konsisten (Minggu 3: 24 Nov–10 Des). Tabel di bawah memakai label minggu, bukan tanggal, sampai jadwal dirapikan.

---

## Fase 0 - Persiapan (Minggu 1)

| ✔ | ID | Task | Fitur | PJ | Hasil |
|---|---|---|---|---|---|
| [ ] | T-001 | Meeting dengan PIC: konfirmasi fitur, alur, jadwal demo, media komunikasi | - | NDA | Catatan meeting |
| [ ] | T-002 | Minta contoh formulir pendaftaran & format Excel (tanpa data pribadi) | F2 | NDA | Contoh/foto format |
| [ ] | T-003 | Selesaikan Project Plan & pakta integritas | - | NDA | PDF terkirim |
| [ ] | T-004 | Wireframe & desain Figma: landing, login, dashboard 3 role, form presensi | F1 | MFK, YTA | Link Figma |
| [ ] | T-005 | Rancang ERD & skema SQL (lihat PRD §7) | F2 | GAA, NDA | ERD + `schema` |
| [ ] | T-006 | Sepakati kontrak API JSON (PRD §8) | F3–F7 | YTA, MFK | Dokumen kontrak |
| [ ] | T-007 | Kumpulkan konten profil (wawancara + Instagram) & susun dataset FAQ chatbot | F4, F9 | RGR, GAA | `faq` draf |
| [ ] | T-008 | Inisialisasi repo, struktur folder, lint/format, `.env.example`, CI dasar | - | YTA | Repo siap |
| [ ] | T-009 | Setup Supabase (DB + bucket storage) & Vercel project | - | YTA, RGR | Env jalan |

## Fase 1 - Fondasi (Minggu 2 awal)

| ✔ | ID | Task | Fitur | PJ | Hasil |
|---|---|---|---|---|---|
| [ ] | T-010 | Implementasi skema ke DB (migrasi) | F2 | GAA | Migrasi berjalan |
| [ ] | T-011 | Seed data dummy sesuai PRD §7 (termasuk akun tanpa presensi) | F2 | NDA, GAA | `db:seed` berjalan |
| [ ] | T-012 | Autentikasi (login/logout), hash password, session | F3 | YTA | Login 3 role |
| [ ] | T-013 | Middleware RBAC (route + API + kepemilikan data) | F3 | YTA | Akses terlarang → 403 |
| [ ] | T-014 | Layout & navigasi per role + halaman 403/404 | F1,F3 | MFK | Shell dashboard |
| [ ] | T-015 | Design tokens & komponen dasar (Button, Input, Table, Toast, Dialog, Badge) | F1 | MFK | Komponen reusable |

## Fase 2 - Fitur Inti (Minggu 2)

| ✔ | ID | Task | Fitur | PJ | Hasil |
|---|---|---|---|---|---|
| [ ] | T-020 | Landing page statis penuh (Hero→Footer), responsif, SEO dasar | F4 | MFK | `/` publik |
| [ ] | T-021 | API + UI CRUD **program & kelas** | F5 | YTA, MFK | CRUD jalan |
| [ ] | T-022 | API + UI CRUD **siswa** + pencarian + paginasi + validasi | F5 | YTA, MFK | CRUD + cari |
| [ ] | T-023 | API + UI **enrollment** siswa ↔ kelas | F5 | YTA, MFK | Daftar/keluar kelas |
| [ ] | T-024 | API + UI kelola akun pengajar & orang tua, tautan orang tua ↔ siswa | F5 | YTA | Akun terkelola |
| [ ] | T-025 | Notebook eksplorasi & analisis data presensi dummy (Pandas) | F8 | NDA, TA | `/notebooks` |
| [ ] | T-026 | Rancang basis pengetahuan chatbot (`faq_entries`) + rule-based fallback | F9 | RGR, GAA | FAQ + fallback |
| [ ] | T-027 | Prototipe chatbot (retrieval + LLM) sebagai modul terpisah | F9 | RGR, GAA | `/lib/chatbot` |
| [ ] | T-028 | Tes dini: unit test auth & validasi; uji manual CRUD | QA | RGR | Laporan awal |

## Fase 3 - Integrasi (Minggu 3) - **alur utama harus selesai**

| ✔ | ID | Task | Fitur | PJ | Hasil |
|---|---|---|---|---|---|
| [ ] | T-030 | API + UI daftar kelas pengajar & pembuatan sesi | F6 | YTA, MFK | Sesi dibuat |
| [ ] | T-031 | API + UI **presensi bulk** per kelas per sesi (4 status, catatan, "tandai semua hadir") | F6 | YTA, MFK | Presensi tersimpan |
| [ ] | T-032 | Unggah foto opsional (validasi tipe/ukuran, storage privat, signed URL) | F6 | YTA | Foto tampil |
| [ ] | T-033 | API + UI riwayat kehadiran anak (orang tua) + ringkasan + empty state | F7 | MFK | Riwayat akurat |
| [ ] | T-034 | Endpoint agregasi + dashboard grafik admin + filter + empty state | F8 | NDA, TA | Dashboard jalan |
| [ ] | T-035 | Integrasi chatbot: endpoint `/api/chat` + widget + rate limit + cache + fallback | F9 | RGR, GAA | Chatbot di landing |
| [ ] | T-036 | Integrasi menyeluruh FE–BE–DB, perbaiki bug integrasi | F3–F9 | YTA, MFK | Semua terhubung |
| [ ] | T-037 | Tes E2E alur utama (admin → pengajar → orang tua → pengunjung) | QA | RGR | E2E hijau |
| [ ] | T-038 | Uji input salah/kosong di semua form & endpoint | QA | RGR, semua | Bug tercatat & diperbaiki |
| [ ] | T-039 | Deploy ke Vercel/Supabase, cek env & seed di produksi demo | F10 | YTA, RGR | URL publik |

**Gerbang Minggu 3:** T-030–T-039 selesai. Jika mundur, prioritaskan F3–F7; F8 & F9 boleh ditunda tanpa memblokir alur utama.

## Fase 4 - Uji, Demo, Dokumentasi (Minggu 4)

| ✔ | ID | Task | PJ | Hasil |
|---|---|---|---|---|
| [ ] | T-040 | Uji menyeluruh ulang + uji lintas perangkat (360px & desktop) | RGR, semua | Catatan uji final |
| [ ] | T-041 | Pemeriksaan keamanan sesuai `SECURITY.md` | YTA, GAA | Checklist lulus |
| [ ] | T-042 | Panduan singkat pengguna (admin, pengajar, orang tua) | MFK, TA | `docs/panduan.pdf` |
| [ ] | T-043 | Jadwalkan & lakukan demo ke Ibu Vina (atau online / video + kuesioner) | NDA | Catatan feedback |
| [ ] | T-044 | Perbaikan akhir berdasarkan feedback & catatan uji | semua | Rilis final |
| [ ] | T-045 | Finalisasi README, dokumentasi kode, laporan proyek | NDA, semua | Dokumen final |
| [ ] | T-046 | Rekam video demo cadangan & warm-up hosting sebelum demo | RGR | Video |
| [ ] | T-047 | Pastikan semua item **Checklist Tech Stack (Main Quest)** tiap learning path terpenuhi | semua | Checklist terisi |

---

## Definition of Done (berlaku tiap task fitur)
- [ ] Memenuhi Acceptance Criteria di `PRD.md`
- [ ] Input salah/kosong diuji dan menampilkan pesan validasi
- [ ] State loading, empty, error tersedia (lihat `STYLEGUIDE.md` §7)
- [ ] Otorisasi diperiksa di server (lihat `SECURITY.md`)
- [ ] Responsif di 360px dan desktop
- [ ] Lolos lint, type-check, dan minimal 1 test relevan
- [ ] Ter-merge ke `main` lewat Pull Request

## Cara Bekerja per Task (untuk AI assistant)
1. Baca task, PRD bagian terkait, dan dokumen lain yang disebut.
2. Buat rencana singkat; tanyakan jika ada hal `[PERLU KONFIRMASI]` yang memblokir.
3. Kerjakan **satu task saja**; jangan menambah fitur di luar PRD §4.
4. Tulis/ubah test, jalankan lint + test.
5. Ringkas perubahan dan centang task.
