# SKILLS — Kemampuan Tambahan AI & Kapan Dipakainya

> **Fungsi file ini:** daftar prosedur khusus ("skill") yang dipakai AI assistant untuk jenis tugas tertentu, lengkap dengan pemicu dan langkahnya.
> Cara pakai: saat tugas cocok dengan **Pemicu** sebuah skill, ikuti **Langkah** skill itu secara berurutan, lalu cek **Keluaran**.
> Jika memakai Claude Code, tiap skill bisa dipindah menjadi `.claude/skills/<nama>/SKILL.md`; file ini tetap menjadi indeks. Aturan umum ada di `CLAUDE.md`, dan `SECURITY.md` selalu menang.

## Indeks

| Skill | Dipakai saat | Task terkait |
|---|---|---|
| `db-schema` | Mengubah skema, migrasi, seed | T-005, T-010, T-011 |
| `api-endpoint` | Membuat/ubah endpoint REST | T-012–T-033 |
| `rbac-guard` | Menambah proteksi role/kepemilikan | T-013 dan semua endpoint |
| `ui-feature` | Membangun halaman/komponen UI | T-014, T-015, T-020–T-034 |
| `attendance-flow` | Presensi & riwayat kehadiran | T-030–T-033 |
| `file-upload` | Unggah foto presensi | T-032 |
| `data-viz` | Dashboard rekap & grafik | T-025, T-034 |
| `chatbot-rag` | Chatbot info layanan | T-026, T-027, T-035 |
| `testing` | Menulis & menjalankan test | T-028, T-037, T-038 |
| `security-review` | Tinjauan keamanan sebelum merge/demo | T-041 |
| `docs-writer` | README, panduan pengguna, laporan | T-042, T-045 |

---

## `db-schema`
**Pemicu:** mengubah tabel/kolom, relasi, index, migrasi, atau seed.
**Langkah:**
1. Baca `PRD.md` §7; ubah **hanya** lewat `prisma/schema.prisma`.
2. Pertahankan constraint: `UNIQUE(student_id,class_id)`, `UNIQUE(session_id,student_id)`, FK, enum.
3. Buat migrasi (`db:migrate`); jangan edit migrasi lama yang sudah dipakai.
4. Perbarui `seed.ts` (data dummy, termasuk akun tanpa presensi). Seed idempoten.
5. Perbarui `PRD.md` §7 bila skema berubah.
**Keluaran:** migrasi + seed berjalan di DB lokal bersih (`db:reset`).
**Hindari:** data asli, kolom PII yang tidak perlu.

## `api-endpoint`
**Pemicu:** menambah atau mengubah route di `app/api/*`.
**Langkah:**
1. Cocokkan dengan tabel di `PRD.md` §8 (path, method, role). Jika baru, tambahkan ke PRD dulu.
2. Buat skema Zod di `lib/validators`.
3. Urutan handler: autentikasi → otorisasi (`rbac-guard`) → validasi input → logika (Prisma) → respons `{ data, error }`.
4. Kode status tepat; pesan error ramah & tidak membocorkan detail internal.
5. Paginasi + batas `limit` untuk list.
6. Tulis test (sukses, input salah, tanpa login, role salah, data milik orang lain).
**Keluaran:** endpoint + test hijau.

## `rbac-guard`
**Pemicu:** setiap endpoint/halaman yang dibatasi role.
**Langkah:**
1. Ambil identitas dari **sesi server**, bukan dari body/query.
2. Terapkan guard role (`admin` / `teacher` / `parent`), **deny by default**.
3. Cek kepemilikan: parent→anaknya; teacher→kelasnya.
4. Uji akses silang (parent A membuka anak parent B → harus ditolak).
**Keluaran:** guard terpakai + test akses terlarang.

## `ui-feature`
**Pemicu:** halaman, form, tabel, atau komponen baru.
**Langkah:**
1. Baca `STYLEGUIDE.md`; pakai token & komponen yang ada (`components/ui`).
2. Rancang mobile-first (360px), lalu desktop; tabel → kartu di mobile.
3. Form: label di atas, validasi blur+submit, pesan error spesifik berbahasa Indonesia.
4. Sediakan state loading (skeleton), empty, error.
5. Aksesibilitas: label, focus ring, keyboard, kontras, `alt`.
6. Aksi destruktif memakai dialog konfirmasi; hasil aksi memakai toast.
**Keluaran:** UI sesuai styleguide, lolos checklist §11 di styleguide.

## `attendance-flow`
**Pemicu:** form presensi, simpan presensi, riwayat orang tua.
**Langkah:**
1. Pengajar hanya melihat kelas yang diampunya; daftar siswa = enrollment aktif kelas itu.
2. Status: `hadir | izin | sakit | alpa`; semua siswa wajib terisi sebelum simpan (pesan validasi bila belum).
3. Simpan **bulk dalam satu transaksi** dengan upsert pada `UNIQUE(session_id,student_id)`.
4. Foto opsional (`file-upload`); gagal foto ≠ gagal presensi.
5. Riwayat orang tua: filter bulan/kelas, ringkasan hitungan & %, empty state "Riwayat kehadiran belum tersedia".
6. Fitur "Tandai semua Hadir" di UI.
**Keluaran:** data identik antara input pengajar dan tampilan orang tua (diuji E2E).

## `file-upload`
**Pemicu:** unggah foto presensi.
**Langkah:**
1. Validasi di server: JPG/PNG/WebP, ≤ 2 MB, cek magic bytes.
2. Nama file acak (UUID); simpan ke bucket **privat**.
3. Tampilkan lewat signed URL berumur pendek setelah cek otorisasi.
4. Tangani error dengan pesan ramah; presensi tetap tersimpan.
5. Sisi klien: pratinjau + kompresi opsional sebelum kirim.
**Keluaran:** unggah valid sukses; file menyamar/besar/format salah ditolak (test).

## `data-viz`
**Pemicu:** dashboard rekap, grafik, analisis data.
**Langkah:**
1. Eksplorasi di `notebooks/` (Pandas) dengan data dummy; catat definisi metrik (mis. % kehadiran = hadir ÷ total sesi tercatat).
2. Pindahkan logika final ke query SQL/endpoint `/api/admin/attendance/summary`; cocokkan hasilnya dengan notebook.
3. Grafik Recharts sesuai `STYLEGUIDE.md` §6; judul, sumbu, legenda, tooltip.
4. Filter (program, kelas, rentang tanggal) & empty state.
**Keluaran:** angka dashboard = angka notebook untuk data yang sama.

## `chatbot-rag`
**Pemicu:** basis pengetahuan, prompt, endpoint `/api/chat`, widget.
**Langkah:**
1. Isi `faq_entries` dari wawancara + Instagram (program, jenjang, jam, lokasi, alur umum). Tandai data yang belum pasti.
2. Pipeline: validasi input (≤ 300 karakter) → retrieval top-k → prompt ketat "jawab hanya dari konteks" → LLM → jawaban.
3. Tanpa konteks relevan → "Maaf, informasi tersebut belum tersedia. Silakan hubungi admin NextGen."
4. Fallback rule-based bila API error/limit; cache + rate limit per IP.
5. Pertahanan prompt injection & larangan data pribadi (`SECURITY.md` §G).
6. Evaluasi: set ±20 pertanyaan (relevan, di luar cakupan, jebakan injeksi, kosong) dan catat hasilnya.
**Keluaran:** modul di `lib/chatbot` + hasil evaluasi + widget berfungsi.
**Hindari:** mengarang harga/jadwal; mengirim data DB siswa ke LLM.

## `testing`
**Pemicu:** menulis test atau memverifikasi fitur.
**Langkah:**
1. Unit/integrasi (Vitest): validator, guard, logika agregasi, endpoint.
2. E2E (Playwright): alur admin → pengajar → orang tua → pengunjung.
3. Selalu sertakan kasus input salah/kosong dan akses terlarang.
4. Jalankan `lint`, `typecheck`, `test`; laporkan hasil apa adanya.
5. Catat bug di alat pelacak tim `[PERLU KONFIRMASI]`, perbaiki, uji ulang.
**Keluaran:** test hijau + catatan hasil uji untuk demo.

## `security-review`
**Pemicu:** sebelum merge fitur sensitif (auth, upload, chatbot) dan sebelum demo.
**Langkah:**
1. Jalankan checklist `SECURITY.md` §L.
2. Cari secret ter-commit; cek `.gitignore`.
3. Uji akses silang antar role & antar pemilik data.
4. Uji upload berbahaya dan prompt injection sederhana.
5. `npm audit`; tangani isu tinggi/kritis.
**Keluaran:** daftar temuan + status perbaikan.

## `docs-writer`
**Pemicu:** README, panduan pengguna, laporan proyek.
**Langkah:**
1. Panduan per peran (admin, pengajar, orang tua): langkah bernomor, bahasa sederhana, tangkapan layar dummy.
2. README: sesuai `README.md` (setup, perintah, struktur, deploy).
3. Jangan menulis kredensial atau data asli; jangan mengklaim manfaat bisnis sudah tercapai.
4. Sinkronkan dengan perilaku aplikasi aktual.
**Keluaran:** dokumen final siap dikumpulkan.

---

## Menambah Skill Baru
Gunakan format: **Pemicu → Langkah → Keluaran → Hindari**. Daftarkan di indeks, dan pastikan tidak bertentangan dengan `SECURITY.md`.
