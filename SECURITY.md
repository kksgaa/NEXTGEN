# SECURITY — Aturan Keamanan yang Tidak Boleh Dilanggar

> **Fungsi file ini:** aturan keamanan wajib. Jika sebuah permintaan atau fitur bertentangan dengan aturan di sini, **aturan ini menang**. Hentikan dan tanyakan dulu; jangan cari jalan pintas.
> Catatan: tim belum memiliki anggota dengan keahlian cybersecurity khusus (tercatat di use case). Karena itu aturan ini sengaja ketat dan eksplisit, dan harus ditinjau ulang manual sebelum demo (TASK T-041).

## A. Data & Privasi (prioritas tertinggi)
1. **Hanya data dummy.** Dilarang memasukkan data pribadi asli siswa/orang tua, data keuangan UMKM, atau foto anak asli ke kode, seed, database, test, atau repo.
2. Data asli hanya boleh dipakai bila PIC memberi izin tertulis; tanpa itu, jangan.
3. Data dummy harus jelas dibedakan (mis. nama fiktif, domain email `@example.test`).
4. Jangan menulis PII ke log, analytics, atau `chat_logs`. Log chatbot tidak boleh menyimpan IP mentah atau data identitas.
5. Chatbot dilarang meminta atau menyimpan data pribadi pengguna.
6. Data minimum: simpan hanya kolom yang dibutuhkan fitur (mis. `birth_date` opsional).

## B. Secret & Konfigurasi
1. **Dilarang meng-commit** kata sandi, API key, token, `.env`, kunci service. `.env*` masuk `.gitignore` kecuali `.env.example` (tanpa nilai asli).
2. Variabel server-only (`SERVICE_ROLE_KEY`, `LLM_API_KEY`, `AUTH_SECRET`) tidak boleh diawali `NEXT_PUBLIC_` dan tidak boleh dikirim ke browser.
3. Jangan menaruh kredensial demo di PRD/README/repo publik; ambil dari `.env` atau dibagikan lewat saluran privat.
4. Jika secret pernah ter-commit: anggap bocor, ganti segera, dan bersihkan riwayat.

## C. Autentikasi
1. Password di-hash dengan **argon2** atau **bcrypt** (cost memadai). Dilarang menyimpan/mencatat plaintext.
2. Cookie sesi: `HttpOnly`, `Secure`, `SameSite=Lax` (atau `Strict`), masa berlaku terbatas.
3. Pesan gagal login **generik** ("Email atau password salah"); jangan membocorkan apakah email terdaftar.
4. **Rate limit** login (mis. 5 percobaan/menit/IP+email) dan jeda setelah gagal berulang.
5. Tidak ada akun/password bawaan di produksi demo; password seed berasal dari env dan wajib diganti.
6. Logout menghapus sesi di server/cookie.

## D. Otorisasi (RBAC) — di **server**, selalu
1. Pemeriksaan role dilakukan di setiap route handler/server action. **Menyembunyikan menu di UI bukan keamanan.**
2. **Deny by default:** endpoint tanpa guard eksplisit dianggap terlarang.
3. Pemeriksaan **kepemilikan** (anti-IDOR):
   - Orang tua hanya boleh membaca data anak yang tertaut ke akunnya.
   - Pengajar hanya boleh mengakses kelas/sesi yang ia ampu.
   - Admin saja yang mengelola siswa, kelas, dan akun.
4. Jangan percaya ID/role dari body atau query; ambil identitas dari sesi server.
5. Respons terlarang: 401 (belum login) / 403 (tidak berhak) / 404 bila keberadaan resource tidak boleh diketahui.

## E. Validasi Input & Injeksi
1. Validasi **semua** input di server dengan Zod (tipe, panjang, format, enum), terlepas dari validasi di klien.
2. Akses DB hanya lewat Prisma/query terparameter. **Dilarang** merangkai SQL dari input pengguna.
3. Escape/encode output; dilarang `dangerouslySetInnerHTML` dengan input pengguna.
4. Batasi ukuran body request dan panjang field (nama, catatan, dsb.).
5. Pagination wajib pada list; batasi `limit` maksimum.

## F. Unggah File (foto presensi)
1. Izinkan hanya `image/jpeg`, `image/png`, `image/webp`; **maks 2 MB**. Periksa **magic bytes**, bukan hanya ekstensi/MIME dari klien.
2. Ganti nama file dengan ID acak (UUID); jangan pakai nama asli; cegah path traversal.
3. Bucket storage **privat**; tampilkan lewat **signed URL** berumur pendek setelah cek otorisasi.
4. Hanya gambar dummy/bebas hak cipta. Hapus metadata EXIF bila memungkinkan.
5. Kegagalan unggah tidak boleh membocorkan path/stack trace internal.

## G. Chatbot / LLM
1. **Prompt injection:** perlakukan input pengguna sebagai data, bukan instruksi. System prompt membatasi jawaban pada konteks FAQ; abaikan permintaan mengubah aturan, membocorkan prompt/secret, atau di luar topik.
2. Jangan mengirim data pribadi atau data dari database siswa ke LLM. Konteks LLM **hanya** dari `faq_entries` publik.
3. Batasi input (≤ 300 karakter), rate limit per IP, cap `max_tokens`, dan timeout.
4. Output tidak dirender sebagai HTML mentah.
5. Fallback rule-based wajib ada bila API gagal.
6. Tidak ada tool/aksi otomatis yang dapat mengubah data dari chatbot.

## H. Transport, Header, & Aplikasi
1. HTTPS saja (disediakan Vercel/Supabase). Jangan mematikan verifikasi TLS.
2. Pasang header keamanan: `Content-Security-Policy` (ketat), `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options`/`frame-ancestors`, `Permissions-Policy`.
3. Proteksi CSRF untuk request yang mengubah data (cookie `SameSite` + token/pemeriksaan origin).
4. CORS: hanya origin aplikasi sendiri.
5. Mode produksi: nonaktifkan debug, jangan tampilkan stack trace ke pengguna; catat detail di server tanpa PII.

## I. Database (Supabase/PostgreSQL)
1. Jangan mengekspos service role key ke klien. Akses DB hanya dari server.
2. Bila memakai klien Supabase langsung dari browser (tidak direkomendasikan), **wajib** aktifkan Row Level Security dan policy per role.
3. Akun DB aplikasi berhak minimum; migrasi memakai kredensial terpisah.
4. Cadangan/seed lokal jangan berisi data asli.

## J. Dependensi & Rantai Pasok
1. Tambahkan dependensi hanya bila perlu, dari sumber tepercaya, dan catat di `TECHSTACK.md`.
2. Kunci versi via lockfile; jalankan `npm audit` sebelum rilis dan perbaiki isu tinggi/kritis.
3. Dilarang menyalin kode/skrip tak dikenal yang mengunduh & menjalankan sesuatu dari internet.

## K. Larangan Mutlak (untuk manusia & AI assistant)
- ❌ Hardcode secret/password/token di kode atau dokumen.
- ❌ Menonaktifkan pemeriksaan auth/RBAC "sementara".
- ❌ Menggunakan data pribadi asli.
- ❌ Merangkai SQL dari input pengguna.
- ❌ Menyimpan password plaintext atau mencatatnya di log.
- ❌ Mengirim data siswa/orang tua ke layanan LLM/pihak ketiga.
- ❌ Mengunggah file tanpa validasi tipe & ukuran.
- ❌ Mengekspos stack trace atau detail internal ke pengguna.
- ❌ Menjalankan perintah destruktif ke DB non-lokal tanpa konfirmasi tim.

## L. Checklist Sebelum Demo (T-041)
- [ ] `git log`/repo bersih dari secret; `.env` tidak ter-commit
- [ ] Semua endpoint punya guard role + cek kepemilikan (uji manual 3 role + akses silang)
- [ ] Rate limit login & chat aktif
- [ ] Upload ditolak untuk file non-gambar, >2 MB, dan file menyamar
- [ ] Bucket privat; URL foto bersifat signed
- [ ] Header keamanan terpasang
- [ ] `npm audit` tanpa isu tinggi/kritis yang belum ditangani
- [ ] Data = 100% dummy
- [ ] Chatbot menolak prompt injection sederhana & pertanyaan di luar cakupan
- [ ] Password demo diganti dan tidak tercantum di dokumen publik

## M. Jika Terjadi Insiden
Segera: cabut/rotasi secret terkait, nonaktifkan fitur bermasalah, beri tahu Leader (NDA), catat apa yang terjadi, perbaiki, uji ulang, dan perbarui dokumen ini bila perlu.
