-- NextGen Academy - Initial Database Schema & Analytics Views
-- Derived from queries in lib/db-repository.ts
-- Safe to run on a fresh PostgreSQL/Supabase database (idempotent where possible).

-- 1. Master Tutor
CREATE TABLE IF NOT EXISTS public.tutor (
  tutor_id text PRIMARY KEY,
  nama_tutor text NOT NULL,
  spesialisasi text
);

-- 2. Master Orang Tua / Wali
CREATE TABLE IF NOT EXISTS public.orang_tua (
  orang_tua_id text PRIMARY KEY,
  nama_lengkap text NOT NULL,
  email text NOT NULL UNIQUE,
  no_wa text,
  alamat text,
  hubungan_wali text DEFAULT 'Wali',
  sumber_data text NOT NULL DEFAULT 'asli'
);

ALTER TABLE public.orang_tua
  ADD COLUMN IF NOT EXISTS no_wa text,
  ADD COLUMN IF NOT EXISTS alamat text,
  ADD COLUMN IF NOT EXISTS hubungan_wali text DEFAULT 'Wali';

-- 3. Akun Pengguna (admin, pengajar, orang_tua)
CREATE TABLE IF NOT EXISTS public.users (
  user_id text PRIMARY KEY,
  email text NOT NULL UNIQUE,
  role text NOT NULL CHECK (role IN ('admin', 'pengajar', 'orang_tua')),
  nama_lengkap text NOT NULL,
  orang_tua_id text REFERENCES public.orang_tua(orang_tua_id) ON DELETE SET NULL,
  tutor_id text REFERENCES public.tutor(tutor_id) ON DELETE SET NULL,
  aktif boolean NOT NULL DEFAULT false,
  sumber_data text NOT NULL DEFAULT 'asli',
  password_hash text,
  status_verifikasi text,
  catatan_penolakan text
);

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS password_hash text,
  ADD COLUMN IF NOT EXISTS status_verifikasi text,
  ADD COLUMN IF NOT EXISTS catatan_penolakan text;

-- 4. Master Mata Pelajaran
CREATE TABLE IF NOT EXISTS public.mapel (
  kode_mapel text PRIMARY KEY,
  nama_mapel text NOT NULL,
  kategori_mapel text NOT NULL
);

-- 5. Master Kelas
CREATE TABLE IF NOT EXISTS public.kelas (
  kode_kelas text PRIMARY KEY,
  program text NOT NULL,
  tipe_layanan text NOT NULL,
  kategori_mapel text NOT NULL,
  jenjang_target text NOT NULL,
  tutor_utama_id text REFERENCES public.tutor(tutor_id) ON DELETE SET NULL,
  tutor_pendamping_id text REFERENCES public.tutor(tutor_id) ON DELETE SET NULL
);

-- 6. Relasi Kelas <-> Mapel
CREATE TABLE IF NOT EXISTS public.kelas_mapel (
  kode_kelas text NOT NULL REFERENCES public.kelas(kode_kelas) ON DELETE CASCADE,
  kode_mapel text NOT NULL REFERENCES public.mapel(kode_mapel) ON DELETE CASCADE,
  PRIMARY KEY (kode_kelas, kode_mapel)
);

-- 7. Jadwal Kelas
CREATE TABLE IF NOT EXISTS public.jadwal (
  jadwal_id bigserial PRIMARY KEY,
  kode_kelas text NOT NULL REFERENCES public.kelas(kode_kelas) ON DELETE CASCADE,
  hari text NOT NULL CHECK (hari IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu')),
  jam_mulai time NOT NULL,
  jam_selesai time NOT NULL,
  jenis_jadwal text NOT NULL DEFAULT 'utama',
  status_jadwal text NOT NULL DEFAULT 'terkonfirmasi',
  sumber_jadwal text,
  catatan text
);

-- 8. Master Siswa
CREATE TABLE IF NOT EXISTS public.siswa (
  student_code text PRIMARY KEY,
  nama_lengkap text NOT NULL,
  jenjang text NOT NULL CHECK (jenjang IN ('TK/PAUD', 'SD', 'SMP', 'SMA')),
  tingkat_kelas integer,
  kelas_label text,
  orang_tua_id text REFERENCES public.orang_tua(orang_tua_id) ON DELETE SET NULL,
  tgl_pertama_masuk date NOT NULL DEFAULT CURRENT_DATE,
  status_siswa text NOT NULL DEFAULT 'aktif' CHECK (status_siswa IN ('aktif', 'berhenti', 'selesai_modul')),
  jenjang_sumber text,
  profil_sumber text,
  sumber_data text NOT NULL DEFAULT 'asli',
  tgl_lahir date,
  asal_sekolah text,
  catatan text
);

ALTER TABLE public.siswa
  ADD COLUMN IF NOT EXISTS tgl_lahir date,
  ADD COLUMN IF NOT EXISTS asal_sekolah text,
  ADD COLUMN IF NOT EXISTS catatan text;

-- 9. Pendaftaran Siswa ke Kelas
CREATE TABLE IF NOT EXISTS public.pendaftaran (
  enrollment_id text PRIMARY KEY,
  student_code text NOT NULL REFERENCES public.siswa(student_code) ON DELETE CASCADE,
  kode_kelas text NOT NULL REFERENCES public.kelas(kode_kelas) ON DELETE CASCADE,
  tgl_masuk date NOT NULL DEFAULT CURRENT_DATE,
  tgl_masuk_sumber text,
  status text NOT NULL DEFAULT 'aktif' CHECK (status IN ('aktif', 'berhenti', 'selesai_modul')),
  status_diimputasi boolean NOT NULL DEFAULT false,
  bulan_berhenti date,
  sumber_data text NOT NULL DEFAULT 'asli',
  jadwal_pilihan text,
  catatan_admin text
);

ALTER TABLE public.pendaftaran
  ADD COLUMN IF NOT EXISTS jadwal_pilihan text,
  ADD COLUMN IF NOT EXISTS catatan_admin text;

-- 10. Pembayaran Pendaftaran
CREATE TABLE IF NOT EXISTS public.pembayaran (
  payment_id text PRIMARY KEY,
  enrollment_id text NOT NULL UNIQUE REFERENCES public.pendaftaran(enrollment_id) ON DELETE CASCADE,
  metode text NOT NULL DEFAULT 'transfer' CHECK (metode IN ('transfer', 'qris', 'cash')),
  nominal integer NOT NULL DEFAULT 0,
  bukti_url text,
  bukti_nama_file text,
  catatan text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  waktu_kirim timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pembayaran_enrollment_id
  ON public.pembayaran (enrollment_id);

-- 11. Sesi Pertemuan Kelas
CREATE TABLE IF NOT EXISTS public.sesi (
  sesi_id text PRIMARY KEY,
  kode_kelas text NOT NULL REFERENCES public.kelas(kode_kelas) ON DELETE CASCADE,
  tanggal date NOT NULL,
  jam_mulai time NOT NULL,
  jam_selesai time NOT NULL,
  tutor_id text REFERENCES public.tutor(tutor_id) ON DELETE SET NULL,
  jenis_sesi text NOT NULL DEFAULT 'reguler',
  sumber_data text NOT NULL DEFAULT 'asli',
  UNIQUE (kode_kelas, tanggal)
);

-- 12. Presensi Siswa per Sesi
CREATE TABLE IF NOT EXISTS public.presensi (
  presensi_id bigserial PRIMARY KEY,
  sesi_id text NOT NULL REFERENCES public.sesi(sesi_id) ON DELETE CASCADE,
  student_code text NOT NULL REFERENCES public.siswa(student_code) ON DELETE CASCADE,
  kode_mapel text REFERENCES public.mapel(kode_mapel) ON DELETE SET NULL,
  materi text,
  status_kehadiran text NOT NULL CHECK (status_kehadiran IN ('hadir', 'sakit', 'izin', 'alpha')),
  nilai integer,
  catatan_guru text,
  foto_url text,
  status_diimputasi boolean NOT NULL DEFAULT false,
  sumber_data text NOT NULL DEFAULT 'asli',
  UNIQUE (sesi_id, student_code)
);

-- 13. View Rekap Kehadiran Kelas per Bulan
CREATE OR REPLACE VIEW public.vw_rekap_kehadiran_kelas_bulan AS
SELECT
  k.kode_kelas,
  k.program,
  k.tipe_layanan,
  TO_CHAR(DATE_TRUNC('month', s.tanggal), 'YYYY-MM') AS bulan,
  COUNT(pr.presensi_id) AS total_presensi,
  COUNT(*) FILTER (WHERE pr.status_kehadiran = 'hadir') AS hadir,
  COUNT(*) FILTER (WHERE pr.status_kehadiran = 'sakit') AS sakit,
  COUNT(*) FILTER (WHERE pr.status_kehadiran = 'izin') AS izin,
  COUNT(*) FILTER (WHERE pr.status_kehadiran = 'alpha') AS alpha,
  CASE
    WHEN COUNT(pr.presensi_id) > 0
      THEN ROUND((COUNT(*) FILTER (WHERE pr.status_kehadiran = 'hadir')::numeric / COUNT(pr.presensi_id)) * 100, 1)
    ELSE 0
  END AS persen_hadir
FROM public.kelas k
JOIN public.sesi s ON s.kode_kelas = k.kode_kelas
LEFT JOIN public.presensi pr ON pr.sesi_id = s.sesi_id
GROUP BY k.kode_kelas, k.program, k.tipe_layanan, DATE_TRUNC('month', s.tanggal);

-- 14. View Rekap Kehadiran per Siswa & Kelas
CREATE OR REPLACE VIEW public.vw_rekap_kehadiran_siswa AS
SELECT
  p.student_code,
  p.kode_kelas,
  p.status,
  COUNT(pr.presensi_id) AS total_presensi,
  COUNT(*) FILTER (WHERE pr.status_kehadiran = 'hadir') AS hadir,
  COUNT(*) FILTER (WHERE pr.status_kehadiran = 'alpha') AS alpha,
  CASE
    WHEN COUNT(pr.presensi_id) > 0
      THEN ROUND((COUNT(*) FILTER (WHERE pr.status_kehadiran = 'hadir')::numeric / COUNT(pr.presensi_id)) * 100, 1)
    ELSE 0
  END AS persen_hadir,
  ROUND(AVG(pr.nilai)::numeric, 2) AS rata_nilai
FROM public.pendaftaran p
LEFT JOIN public.sesi s ON s.kode_kelas = p.kode_kelas
LEFT JOIN public.presensi pr
  ON pr.sesi_id = s.sesi_id
 AND pr.student_code = p.student_code
GROUP BY p.student_code, p.kode_kelas, p.status;
