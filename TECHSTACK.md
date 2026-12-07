# TECHSTACK - Teknologi Website NextGen

> **Fungsi file ini:** menentukan pakai teknologi apa. Ini adalah **sumber kebenaran** untuk pilihan teknologi; jangan menambah pustaka/framework baru tanpa memperbarui file ini.
> `[PERLU KONFIRMASI]` Project Plan hanya menyebut opsi umum ("Node.js/Python", "PostgreSQL/MySQL/Supabase", "GitHub & Vercel"). Pilihan di bawah adalah usulan dan harus dicocokkan dengan **Checklist Tech Stack (Main Quest)** tiap learning path (Data Science, AI Full-Stack, Next-Gen AI Engineer). Dokumen checklist itu belum tersedia saat file ini dibuat.

## 1. Ringkasan

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Framework | **Next.js** (App Router) + **TypeScript** | Satu codebase untuk FE + API, cocok untuk Vercel |
| Styling | **Tailwind CSS** + **shadcn/ui** | Cepat, aksesibel, mudah dipetakan ke design token |
| Font | **Poppins** (judul) + **Inter** (isi) via `next/font` | Sesuai `STYLEGUIDE.md` §4 |
| Chart | **Recharts** | Sederhana, cocok React |
| Database | **PostgreSQL** (Supabase free tier) | Relasional sesuai model data PRD §7 |
| ORM & migrasi | **Prisma** | Skema terketik, migrasi, seed |
| Validasi | **Zod** | Skema bersama untuk FE & API |
| Auth | **Auth.js** (Credentials, JWT/session cookie) + RBAC middleware | Kontrol penuh atas role |
| Password hash | **argon2** atau **bcrypt** | Lihat `SECURITY.md` |
| File storage | **Supabase Storage** (bucket privat) | Foto presensi opsional |
| Data analysis | **Python, Pandas, Jupyter/Colab** | Eksplorasi & validasi logika rekap |
| Chatbot | **LLM API (free tier)** + retrieval FAQ; fallback rule-based | Hemat kuota, tahan gangguan |
| Test | **Vitest** (unit/integrasi) + **Playwright** (E2E) | |
| Kualitas kode | **ESLint**, **Prettier**, `tsc --noEmit` | |
| Desain | **Figma** | |
| VCS/CI | **GitHub** + GitHub Actions (lint, type-check, test) | |
| Hosting | **Vercel** (app) + **Supabase** (DB/storage) | Gratis untuk prototype |

Versi: gunakan rilis stabil terbaru yang kompatibel dan **kunci** di `package.json`/lockfile.

## 2. Alternatif yang Boleh Dipakai
Jika Main Quest menuntut stack lain, ganti dengan tetap mempertahankan kontrak API (`PRD.md` §8):
- Back-End terpisah: Node.js (Express/Fastify) atau Python (FastAPI) dengan Front-End React/Next.js.
- Database: MySQL, atau PostgreSQL lokal/Docker.
- UI: Bootstrap atau template CSS buatan tim.
- Chatbot: model open-source lokal ringan bila API berbayar/terbatas.

## 3. Struktur Folder

```
nextgen/
├─ app/
│  ├─ (public)/page.tsx            # landing
│  ├─ login/
│  ├─ admin/  teacher/  parent/    # area per role
│  └─ api/                         # route handlers
├─ components/
│  ├─ ui/                          # primitif (shadcn)
│  └─ features/                    # attendance, students, chatbot, charts
├─ lib/
│  ├─ auth/                        # sesi, guard RBAC
│  ├─ db/                          # prisma client, query helper
│  ├─ validators/                  # skema Zod
│  ├─ chatbot/                     # retrieval, prompt, fallback
│  ├─ storage/                     # upload & signed URL
│  └─ utils/
├─ prisma/
│  ├─ schema.prisma
│  ├─ migrations/
│  └─ seed.ts
├─ notebooks/                      # analisis data (Python)
├─ tests/                          # unit, integrasi, e2e
├─ public/
├─ .env.example
└─ PRD.md STYLEGUIDE.md TASK.md TECHSTACK.md SECURITY.md CLAUDE.md SKILLS.md README.md
```

## 4. Variabel Lingkungan (`.env.example`)
Tidak boleh berisi nilai asli. Nilai asli hanya di `.env.local`/pengaturan Vercel.

```
DATABASE_URL=
DIRECT_URL=
AUTH_SECRET=
NEXT_PUBLIC_APP_URL=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=        # server-only, tidak boleh diawali NEXT_PUBLIC_
STORAGE_BUCKET=attendance-photos
LLM_API_KEY=                      # server-only
LLM_MODEL=
CHAT_RATE_LIMIT_PER_MIN=10
SEED_ADMIN_EMAIL=
SEED_DEFAULT_PASSWORD=            # hanya untuk seed lokal/demo
```

## 5. Arsitektur & Alur Data

```
Browser ──► Next.js (UI) ──► Route Handler /api/* ──► Prisma ──► PostgreSQL
                                   │
                                   ├──► Supabase Storage (foto, signed URL)
                                   └──► /api/chat ──► Retrieval(faq_entries) ──► LLM API
                                                         └─ (error/limit) ──► Rule-based FAQ
```

- Semua akses data lewat API server; browser tidak pernah mengakses DB langsung.
- Respons API: `{ data, error }` (lihat `PRD.md` §8).
- Dashboard memakai query agregasi SQL; notebook Python dipakai untuk eksplorasi & validasi hasil.

### Chatbot (F9)
1. Validasi input (≤ 300 karakter, bersihkan).
2. Retrieval: cari `faq_entries` teratas berdasarkan kata kunci/kemiripan.
3. Jika ada konteks → kirim ke LLM dengan *system prompt* yang membatasi jawaban hanya pada konteks; tidak boleh mengarang.
4. Jika tidak ada konteks relevan → balas "informasi belum tersedia".
5. Jika LLM gagal/rate limit → jawab dari rule-based FAQ.
6. Cache jawaban untuk pertanyaan yang sering muncul; rate limit per IP.

## 6. Perintah Standar (`package.json` scripts)

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Jalankan server pengembangan |
| `npm run build` / `npm start` | Build & jalankan produksi |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Unit & integrasi (Vitest) |
| `npm run test:e2e` | Playwright |
| `npm run db:migrate` | Jalankan migrasi Prisma |
| `npm run db:seed` | Isi data dummy |
| `npm run db:reset` | Reset DB + seed (hanya lokal) |

## 7. Deployment
- Branch `main` → auto deploy ke Vercel (production demo); PR → preview deployment.
- Env var diisi di dashboard Vercel; migrasi dijalankan terpisah dan hati-hati.
- Sebelum demo: warm-up halaman utama (hindari cold start), cek seed, cek kuota storage & LLM.
- Cadangan: jalankan lokal + tunneling, dan siapkan video rekaman demo.

## 8. Batas & Catatan
- Free tier: kuota DB/storage terbatas; foto ≤ 2 MB; chatbot terkena rate limit - fallback wajib ada.
- Prototype: tidak ada SLA, tidak ada backup produksi.
- Hanya data dummy; jangan impor data asli.
- Dependensi baru harus: aktif dipelihara, berlisensi sesuai, dan dicatat di file ini.
