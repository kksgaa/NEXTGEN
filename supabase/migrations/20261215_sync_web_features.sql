-- Migration: Sinkronisasi fitur web NextGen (Pembayaran, Profil Lengkap, Akun Demo & Password Auth)

-- 1. Kolom autentikasi & verifikasi pada public.users
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS password_hash text,
  ADD COLUMN IF NOT EXISTS status_verifikasi text,
  ADD COLUMN IF NOT EXISTS catatan_penolakan text;

-- 2. Kolom profil lengkap pada public.orang_tua
ALTER TABLE public.orang_tua
  ADD COLUMN IF NOT EXISTS no_wa text,
  ADD COLUMN IF NOT EXISTS alamat text,
  ADD COLUMN IF NOT EXISTS hubungan_wali text DEFAULT 'Wali';

-- 3. Kolom profil lengkap pada public.siswa
ALTER TABLE public.siswa
  ADD COLUMN IF NOT EXISTS tgl_la chir date,
  ADD COLUMN IF NOT EXISTS asal_sekolah text,
  ADD COLUMN IF NOT EXISTS catatan text;

-- 4. Kolom jadwal & catatan admin pada public.pendaftaran
ALTER TABLE public.pendaftaran
  ADD COLUMN IF NOT EXISTS jadwal_pilihan text,
  ADD COLUMN IF NOT EXISTS catatan_admin text;

-- 5. Tabel baru public.pembayaran
CREATE TABLE IF NOT EXISTS public.pembayaran (
  payment_id text PRIMARY KEY,
  enrollment_id text NOT NULL REFERENCES public.pendaftaran(enrollment_id) ON DELETE CASCADE,
  metode text NOT NULL CHECK (metode IN ('transfer', 'qris', 'cash')),
  nominal integer NOT NULL DEFAULT 0,
  bukti_url text,
  bukti_nama_file text,
  catatan text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected')),
  waktu_kirim timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT uq_pembayaran_enrollment UNIQUE (enrollment_id)
);

CREATE INDEX IF NOT EXISTS idx_pembayaran_enrollment_id ON public.pembayaran(enrollment_id);
