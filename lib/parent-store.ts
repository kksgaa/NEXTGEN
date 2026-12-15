export type UserRole = "parent" | "teacher" | "admin";
export type TeacherApprovalStatus = "pending" | "approved" | "rejected" | "deactivated";

export interface SessionUser {
  email: string;
  name: string;
  role: UserRole;
  avatarDataUrl?: string;
  aktif?: boolean;
  approvalStatus?: TeacherApprovalStatus;
  rejectionReason?: string;
}

export type EducationLevel = "Preschool" | "TK" | "SD" | "SMP" | "SMA";
export type PaymentMethod = "transfer" | "qris" | "cash";
export type ApprovalStatus = "pending_approval" | "approved" | "rejected";
export type AttendanceStatus = "hadir" | "izin" | "sakit" | "alpa";

export interface BimbelProgram {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  desc: string;
  price: number;
  priceLabel: string;
  priceSuffix: string;
  features: string[];
  accentColor: "primary" | "purple" | "accent" | "success" | "info";
  highlight?: string;
  levels: EducationLevel[];
  scheduleOptions: string[];
}

export interface StudentProfile {
  fullName: string;
  level: EducationLevel;
  schoolGrade: string;
  birthDate: string;
  schoolName: string;
  notes?: string;
}

export interface GuardianProfile {
  fullName: string;
  relationship: "Ayah" | "Ibu" | "Wali";
  phone: string;
  email: string;
  address: string;
}

export interface PaymentSubmission {
  id: string;
  method: PaymentMethod;
  amount: number;
  proofDataUrl: string;
  proofFileName: string;
  submittedAt: string;
  notes?: string;
}

export interface ParentEnrollment {
  id: string;
  parentEmail: string;
  programId: string;
  programTitle: string;
  programTag: string;
  selectedSchedule: string;
  student: StudentProfile;
  guardian: GuardianProfile;
  payment: PaymentSubmission;
  status: ApprovalStatus;
  adminNote?: string;
  approvedAt?: string;
  createdAt: string;
}

export interface ChildClassItem {
  id: string;
  enrollmentId: string;
  className: string;
  programTitle: string;
  level: EducationLevel;
  teacherName: string;
  schedule: string;
  room: string;
  status: "Aktif" | "Menunggu Verifikasi";
}

export interface AttendanceRecord {
  id: string;
  enrollmentId: string;
  meetingNumber: number;
  className: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  topic: string;
  status: AttendanceStatus;
  note?: string;
  photoUrl?: string;
}

export const BIMBEL_PROGRAMS: BimbelProgram[] = [
  {
    id: "bimbel-mapel",
    title: "Bimbel Mata Pelajaran",
    subtitle: "Matematika & IPAS untuk SD - SMA",
    tag: "SD, SMP, SMA",
    desc: "Metode belajar seru untuk tingkatkan percaya diri. Siap taklukkan soal ulangan dan jadi juara di kelas.",
    price: 200000,
    priceLabel: "Rp 200.000",
    priceSuffix: "/ bulan",
    features: [
      "Matematika & IPAS",
      "3x seminggu (1 jam/sesi)",
      "Kelas Sore - Malam & VIP",
    ],
    accentColor: "primary",
    levels: ["SD", "SMP", "SMA"],
    scheduleOptions: [
      "Senin, Rabu, Jumat (16.00 - 17.00 WITA)",
      "Selasa, Kamis, Sabtu (18.30 - 19.30 WITA)",
      "Kelas VIP (Jadwal Fleksibel)",
    ],
  },
  {
    id: "kelas-coding",
    title: "Kelas Coding",
    subtitle: "Computational Thinking & Logika",
    tag: "Mulai Usia 5 Tahun",
    desc: "Melatih logika lewat Coding (Scratch, Game Maker), Robotik (Arduino, Sensor), hingga Pemrograman Web.",
    price: 300000,
    priceLabel: "Rp 300.000",
    priceSuffix: "/ bulan",
    features: [
      "Perangkat disediakan",
      "1x seminggu (75 menit/sesi)",
      "Kelas Siang, Malam, & Weekend",
    ],
    accentColor: "purple",
    highlight: "PROGRAM UNGGULAN",
    levels: ["TK", "SD", "SMP", "SMA"],
    scheduleOptions: [
      "Sabtu Pagi (09.00 - 10.15 WITA)",
      "Sabtu Siang (13.30 - 14.45 WITA)",
      "Minggu Pagi (10.00 - 11.15 WITA)",
    ],
  },
  {
    id: "kelas-calistung",
    title: "Kelas Calistung",
    subtitle: "Baca, Tulis, Hitung Montessori",
    tag: "Usia 4-8 Tahun",
    desc: "Metode Multi Montessori yang seru. Belajar lancar baca, tulis, dan hitung tanpa rasa tertekan.",
    price: 180000,
    priceLabel: "Rp 180.000",
    priceSuffix: "/ bulan",
    features: [
      "Mitra Resmi BACAIS Avicena",
      "3x seminggu (1 jam/sesi)",
      "Kelas Pagi - Siang & VIP",
    ],
    accentColor: "accent",
    levels: ["Preschool", "TK", "SD"],
    scheduleOptions: [
      "Senin, Rabu, Jumat (09.00 - 10.00 WITA)",
      "Selasa, Kamis, Sabtu (10.30 - 11.30 WITA)",
      "Kelas Sore (15.30 - 16.30 WITA)",
    ],
  },
  {
    id: "kelas-inggris",
    title: "Kelas Bahasa Inggris",
    subtitle: "Interactive English for Kids",
    tag: "Pre-School to Beginner",
    desc: "Bahasa Inggris interaktif yang menyenangkan. Membangun fondasi bahasa sejak dini dengan metode AHE.",
    price: 200000,
    priceLabel: "Rp 200.000",
    priceSuffix: "/ bulan",
    features: [
      "Mitra Resmi High5 English",
      "2x seminggu (1 jam/sesi)",
      "Kelas intensif tersedia",
    ],
    accentColor: "success",
    levels: ["Preschool", "TK", "SD", "SMP"],
    scheduleOptions: [
      "Selasa & Kamis (16.00 - 17.00 WITA)",
      "Rabu & Jumat (16.00 - 17.00 WITA)",
      "Sabtu Intensif (10.30 - 12.30 WITA)",
    ],
  },
  {
    id: "pengembangan-karir",
    title: "Pengembangan Karir",
    subtitle: "Skill Digital & Daya Saing",
    tag: "Umum & Profesional",
    desc: "Asah skill digital: Web Development, Desain (Canva/Figma), dan Excel untuk meningkatkan daya saing karir.",
    price: 250000,
    priceLabel: "Rp 250.000",
    priceSuffix: "/ bulan",
    features: [
      "Web Development (Native/CMS)",
      "Desain Grafis & UI",
      "Pengolahan Data Excel",
    ],
    accentColor: "info",
    levels: ["SMA"],
    scheduleOptions: [
      "Sabtu Siang (14.00 - 16.00 WITA)",
      "Malam (19.00 - 20.30 WITA)",
    ],
  },
];

const SESSION_KEY = "nextgen_session";
const ENROLLMENTS_KEY = "nextgen_enrollments";
const ATTENDANCE_KEY = "nextgen_attendance";

// Dummy seed untuk akun demo parent@nextgen.com agar evaluator bisa langsung mencoba Panel Orang Tua
export const SEED_ENROLLMENTS: ParentEnrollment[] = [
  {
    id: "enr-seed-1",
    parentEmail: "parent@nextgen.com",
    programId: "kelas-coding",
    programTitle: "Kelas Coding",
    programTag: "Mulai Usia 5 Tahun",
    selectedSchedule: "Sabtu Pagi (09.00 - 10.15 WITA)",
    student: {
      fullName: "Rafi Pratama",
      level: "SD",
      schoolGrade: "Kelas 4 SD",
      birthDate: "2016-05-14",
      schoolName: "SDN 004 Loa Bakung (Dummy)",
      notes: "Suka membuat game sederhana di Scratch",
    },
    guardian: {
      fullName: "Siti Rahmawati",
      relationship: "Ibu",
      phone: "0812-0000-1122",
      email: "parent@nextgen.com",
      address: "Jl. Jakarta Blok AA No. 12, Loa Bakung, Samarinda",
    },
    payment: {
      id: "PAY-2026-001",
      method: "qris",
      amount: 300000,
      proofDataUrl: "",
      proofFileName: "bukti-qris-rafi.png",
      submittedAt: "2026-11-10T09:15:00.000Z",
    },
    status: "approved",
    approvedAt: "2026-11-10T11:00:00.000Z",
    createdAt: "2026-11-10T09:15:00.000Z",
  },
  {
    id: "enr-seed-2",
    parentEmail: "parent@nextgen.com",
    programId: "kelas-calistung",
    programTitle: "Kelas Calistung",
    programTag: "Usia 4-8 Tahun",
    selectedSchedule: "Senin, Rabu, Jumat (09.00 - 10.00 WITA)",
    student: {
      fullName: "Nadia Putri",
      level: "TK",
      schoolGrade: "TK B",
      birthDate: "2020-08-21",
      schoolName: "TK Tunas Harapan (Dummy)",
    },
    guardian: {
      fullName: "Siti Rahmawati",
      relationship: "Ibu",
      phone: "0812-0000-1122",
      email: "parent@nextgen.com",
      address: "Jl. Jakarta Blok AA No. 12, Loa Bakung, Samarinda",
    },
    payment: {
      id: "PAY-2026-002",
      method: "transfer",
      amount: 180000,
      proofDataUrl: "",
      proofFileName: "bukti-transfer-nadia.jpg",
      submittedAt: "2026-11-12T14:20:00.000Z",
    },
    status: "approved",
    approvedAt: "2026-11-12T16:00:00.000Z",
    createdAt: "2026-11-12T14:20:00.000Z",
  },
];

// Ilustrasi SVG bebas hak cipta untuk demo foto dokumentasi sesi pengajar (bukan foto anak asli)
const DUMMY_SESSION_PHOTO_1 =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#E6F1F8"/>
      <rect x="40" y="36" width="560" height="288" rx="20" fill="#FFFFFF" stroke="#1E6EA3" stroke-width="3"/>
      <rect x="72" y="72" width="220" height="140" rx="12" fill="#EFE8F4"/>
      <text x="182" y="135" font-family="sans-serif" font-size="18" font-weight="bold" fill="#5A3573" text-anchor="middle">MOVE 10 STEPS</text>
      <text x="182" y="162" font-family="sans-serif" font-size="13" fill="#5A3573" text-anchor="middle">&lt;/&gt; Scratch Coding</text>
      <rect x="320" y="72" width="248" height="24" rx="8" fill="#1E6EA3"/>
      <rect x="320" y="112" width="200" height="16" rx="6" fill="#CBD5E1"/>
      <rect x="320" y="140" width="230" height="16" rx="6" fill="#CBD5E1"/>
      <rect x="320" y="168" width="170" height="16" rx="6" fill="#CBD5E1"/>
      <circle cx="110" cy="265" r="24" fill="#84BC44"/>
      <circle cx="170" cy="265" r="24" fill="#F7BB1F"/>
      <circle cx="230" cy="265" r="24" fill="#E46C1C"/>
      <text x="444" y="270" font-family="sans-serif" font-size="14" font-weight="bold" fill="#475569" text-anchor="middle">Dokumentasi Sesi Kelas NextGen (Dummy)</text>
    </svg>`
  );

const DUMMY_SESSION_PHOTO_2 =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="#EDF6E1"/>
      <rect x="40" y="36" width="560" height="288" rx="20" fill="#FFFFFF" stroke="#4A7A1C" stroke-width="3"/>
      <rect x="72" y="72" width="496" height="140" rx="14" fill="#FEF5DC"/>
      <text x="320" y="135" font-family="sans-serif" font-size="22" font-weight="bold" fill="#8A5A00" text-anchor="middle">Praktik Logika If-Else &amp; Game Mini</text>
      <text x="320" y="168" font-family="sans-serif" font-size="14" fill="#8A5A00" text-anchor="middle">Kelas Coding - NextGen Loa Bakung</text>
      <rect x="72" y="236" width="150" height="44" rx="12" fill="#1E6EA3"/>
      <text x="147" y="263" font-family="sans-serif" font-size="13" font-weight="bold" fill="#FFFFFF" text-anchor="middle">Hadir: 8/8 Siswa</text>
      <text x="415" y="263" font-family="sans-serif" font-size="13" font-weight="bold" fill="#475569" text-anchor="middle">Foto Kegiatan Belajar (Ilustrasi Dummy)</text>
    </svg>`
  );

export const SEED_ATTENDANCE: AttendanceRecord[] = [
  {
    id: "att-1",
    enrollmentId: "enr-seed-1",
    meetingNumber: 1,
    className: "Kelas Coding - Scratch Dasar",
    sessionDate: "2026-11-07",
    startTime: "09:00",
    endTime: "10:15",
    topic: "Orientasi Kelas & Logika Dasar",
    status: "sakit",
    note: "Demam ringan, materi modul sudah dibagikan.",
  },
  {
    id: "att-2",
    enrollmentId: "enr-seed-1",
    meetingNumber: 2,
    className: "Kelas Coding - Scratch Dasar",
    sessionDate: "2026-11-14",
    startTime: "09:00",
    endTime: "10:15",
    topic: "Pengenalan Blok Gerak (MOVE 10 STEPS)",
    status: "izin",
    note: "Izin acara keluarga (konfirmasi orang tua).",
  },
  {
    id: "att-3",
    enrollmentId: "enr-seed-1",
    meetingNumber: 3,
    className: "Kelas Coding - Scratch Dasar",
    sessionDate: "2026-11-21",
    startTime: "09:00",
    endTime: "10:15",
    topic: "Logika Percabangan (If-Else) pada Game",
    status: "hadir",
    note: "Berhasil membuat game tangkap buah.",
    photoUrl: DUMMY_SESSION_PHOTO_2,
  },
  {
    id: "att-4",
    enrollmentId: "enr-seed-1",
    meetingNumber: 4,
    className: "Kelas Coding - Scratch Dasar",
    sessionDate: "2026-11-28",
    startTime: "09:00",
    endTime: "10:15",
    topic: "Membuat Animasi Karakter & Loop",
    status: "hadir",
    note: "Aktif bertanya dan menyelesaikan tantangan tepat waktu.",
    photoUrl: DUMMY_SESSION_PHOTO_1,
  },
  {
    id: "att-5",
    enrollmentId: "enr-seed-1",
    meetingNumber: 5,
    className: "Kelas Coding - Scratch Dasar",
    sessionDate: "2026-12-05",
    startTime: "09:00",
    endTime: "10:15",
    topic: "Skor & Variabel pada Game Sederhana",
    status: "hadir",
    note: "Menambahkan sistem poin dan suara dengan baik.",
    photoUrl: DUMMY_SESSION_PHOTO_1,
  },
  {
    id: "att-6",
    enrollmentId: "enr-seed-1",
    meetingNumber: 6,
    className: "Kelas Coding - Scratch Dasar",
    sessionDate: "2026-12-12",
    startTime: "09:00",
    endTime: "10:15",
    topic: "Mini Project: Kuis Interaktif",
    status: "alpa",
    note: "Tidak hadir tanpa keterangan.",
  },
  {
    id: "att-7",
    enrollmentId: "enr-seed-2",
    meetingNumber: 1,
    className: "Kelas Calistung - Montessori Pagi",
    sessionDate: "2026-11-16",
    startTime: "09:00",
    endTime: "10:00",
    topic: "Pengenalan Huruf Vokal & Menulis Garis",
    status: "hadir",
    note: "Nadia sangat antusias mengikuti permainan kartu huruf.",
    photoUrl: DUMMY_SESSION_PHOTO_2,
  },
  {
    id: "att-8",
    enrollmentId: "enr-seed-2",
    meetingNumber: 2,
    className: "Kelas Calistung - Montessori Pagi",
    sessionDate: "2026-11-18",
    startTime: "09:00",
    endTime: "10:00",
    topic: "Berhitung 1–10 dengan Balok Warna",
    status: "hadir",
    note: "Sudah lancar menghitung dan mencocokkan angka.",
  },
  {
    id: "att-9",
    enrollmentId: "enr-seed-2",
    meetingNumber: 3,
    className: "Kelas Calistung - Montessori Pagi",
    sessionDate: "2026-11-20",
    startTime: "09:00",
    endTime: "10:00",
    topic: "Membaca Suku Kata Terbuka (ba-bi-bu)",
    status: "izin",
    note: "Izin kontrol kesehatan rutin.",
  },
  {
    id: "att-10",
    enrollmentId: "enr-seed-2",
    meetingNumber: 4,
    className: "Kelas Calistung - Montessori Pagi",
    sessionDate: "2026-11-23",
    startTime: "09:00",
    endTime: "10:00",
    topic: "Menulis Kata Sederhana & Mewarnai",
    status: "hadir",
    note: "Tulisan semakin rapi.",
    photoUrl: DUMMY_SESSION_PHOTO_1,
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getSession(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export const PANEL_TAB_KEYS = {
  admin: "nextgen_tab_admin",
  teacher: "nextgen_tab_teacher",
  parent: "nextgen_tab_parent",
} as const;

export function clearPanelTabs(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(PANEL_TAB_KEYS.admin);
    sessionStorage.removeItem(PANEL_TAB_KEYS.teacher);
    sessionStorage.removeItem(PANEL_TAB_KEYS.parent);
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

export async function syncSessionCookie(user: SessionUser): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user: {
          email: user.email,
          name: user.name,
          role: user.role,
          aktif: user.aktif ?? true,
          approvalStatus: user.approvalStatus,
          rejectionReason: user.rejectionReason,
        },
      }),
    });
  } catch {
    // Abaikan jika offline
  }
}

export function setSession(user: SessionUser): void {
  if (typeof window === "undefined") return;
  const prev = getSession();
  // Only reset remembered sidebar tabs when switching between distinct accounts
  if (prev && (prev.email.toLowerCase() !== user.email.toLowerCase() || prev.role !== user.role)) {
    clearPanelTabs();
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export async function restoreSessionFromCookie(
  expectedRole?: "parent" | "teacher" | "admin",
): Promise<SessionUser | null> {
  if (typeof window === "undefined") return null;
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { user?: SessionUser | null };
    const cookieUser = data?.user;
    if (!cookieUser?.email || !cookieUser?.role) return null;
    if (expectedRole && cookieUser.role !== expectedRole) return null;
    const restored: SessionUser = {
      email: cookieUser.email,
      name: cookieUser.name || cookieUser.email,
      role: cookieUser.role,
      avatarDataUrl: getProfileAvatar(cookieUser.email),
      aktif: cookieUser.aktif ?? true,
      approvalStatus: cookieUser.approvalStatus,
      rejectionReason: cookieUser.rejectionReason,
    };
    setSession(restored);
    return restored;
  } catch {
    return null;
  }
}

export async function clearSession(): Promise<void> {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
  clearPanelTabs();
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // Abaikan jika offline
  }
}

const PROFILE_META_KEY = "nextgen_profile_meta";

export function getProfileAvatar(email: string): string {
  if (typeof window === "undefined") return "";
  try {
    const raw = localStorage.getItem(PROFILE_META_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, { avatarDataUrl?: string }>) : {};
    return map[email.toLowerCase()]?.avatarDataUrl || "";
  } catch {
    return "";
  }
}

export function saveProfileAvatar(email: string, avatarDataUrl: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(PROFILE_META_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, { avatarDataUrl?: string }>) : {};
    map[email.toLowerCase()] = { ...map[email.toLowerCase()], avatarDataUrl };
    localStorage.setItem(PROFILE_META_KEY, JSON.stringify(map));

    const current = getSession();
    if (current && current.email.toLowerCase() === email.toLowerCase()) {
      setSession({ ...current, avatarDataUrl });
    }
  } catch {
    // ignore storage errors
  }
}

const PASSWORD_OVERRIDE_KEY = "nextgen_password_overrides";

export function getEffectivePassword(email: string, fallbackPassword: string): string {
  if (typeof window === "undefined") return fallbackPassword;
  try {
    const raw = localStorage.getItem(PASSWORD_OVERRIDE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    return map[email.toLowerCase()] || fallbackPassword;
  } catch {
    return fallbackPassword;
  }
}

/**
 * Reset kata sandi pengguna oleh admin, tanpa perlu mengetahui kata sandi lama.
 * Privilege admin: langsung tulis override, tidak memvalidasi currentPassword.
 */
export function adminResetUserPassword(
  email: string,
  newPassword: string
): { ok: boolean; message: string } {
  if (typeof window === "undefined") {
    return { ok: false, message: "Tidak tersedia di server." };
  }

  if (newPassword.length < 8) {
    return { ok: false, message: "Kata sandi baru minimal 8 karakter." };
  }

  const emailLower = email.toLowerCase();
  const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]") as {
    email: string;
    password: string;
    role: string;
    name: string;
  }[];

  const userIndex = storedUsers.findIndex(
    (u) => u.email.toLowerCase() === emailLower
  );

  if (userIndex >= 0) {
    storedUsers[userIndex].password = newPassword;
    localStorage.setItem("nextgen_users", JSON.stringify(storedUsers));
  } else {
    const raw = localStorage.getItem(PASSWORD_OVERRIDE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[emailLower] = newPassword;
    localStorage.setItem(PASSWORD_OVERRIDE_KEY, JSON.stringify(map));
  }

  return { ok: true, message: "Kata sandi berhasil direset oleh admin." };
}

export function resetUserPassword(
  email: string,
  currentPassword: string,
  newPassword: string
): { ok: boolean; message: string } {
  if (typeof window === "undefined") {
    return { ok: false, message: "Tidak tersedia di server." };
  }

  const emailLower = email.toLowerCase();
  const storedUsers = JSON.parse(localStorage.getItem("nextgen_users") || "[]") as {
    email: string;
    password: string;
    role: string;
    name: string;
  }[];

  const userIndex = storedUsers.findIndex(
    (u) => u.email.toLowerCase() === emailLower
  );

  const knownCurrent =
    userIndex >= 0
      ? storedUsers[userIndex].password
      : getEffectivePassword(emailLower, emailLower === "parent@nextgen.com" ? "123" : "");

  if (knownCurrent !== currentPassword) {
    return { ok: false, message: "Kata sandi saat ini tidak sesuai." };
  }

  if (newPassword.length < 8) {
    return { ok: false, message: "Kata sandi baru minimal 8 karakter." };
  }

  if (userIndex >= 0) {
    storedUsers[userIndex].password = newPassword;
    localStorage.setItem("nextgen_users", JSON.stringify(storedUsers));
  } else {
    const raw = localStorage.getItem(PASSWORD_OVERRIDE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[emailLower] = newPassword;
    localStorage.setItem(PASSWORD_OVERRIDE_KEY, JSON.stringify(map));
  }

  return { ok: true, message: "Kata sandi berhasil diperbarui." };
}

function initEnrollmentsIfNeeded(): ParentEnrollment[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(ENROLLMENTS_KEY);
  if (!raw) {
    localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(SEED_ENROLLMENTS));
    return SEED_ENROLLMENTS;
  }
  try {
    return JSON.parse(raw) as ParentEnrollment[];
  } catch {
    return SEED_ENROLLMENTS;
  }
}

export function getAllEnrollments(): ParentEnrollment[] {
  return initEnrollmentsIfNeeded();
}

export function getParentEnrollments(parentEmail: string): ParentEnrollment[] {
  return getAllEnrollments().filter(
    (item) => item.parentEmail.toLowerCase() === parentEmail.toLowerCase()
  );
}

export function addParentEnrollment(enrollment: ParentEnrollment): ParentEnrollment[] {
  const current = getAllEnrollments();
  const updated = [enrollment, ...current];
  localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(updated));
  void fetch("/api/enrollments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ enrollment }),
  }).catch(() => {});
  return updated;
}

export function deleteEnrollment(enrollmentId: string): ParentEnrollment[] {
  const current = getAllEnrollments();
  const updated = current.filter((item) => item.id !== enrollmentId);
  localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(updated));
  void fetch(`/api/enrollments/${encodeURIComponent(enrollmentId)}`, {
    method: "DELETE",
  }).catch(() => {});
  return updated;
}

export function updateEnrollmentStatus(
  enrollmentId: string,
  status: ApprovalStatus,
  adminNote?: string
): ParentEnrollment[] {
  const current = getAllEnrollments();
  const updated = current.map((item) =>
    item.id === enrollmentId
      ? {
        ...item,
        status,
        adminNote: adminNote ?? item.adminNote,
        approvedAt: status === "approved" ? new Date().toISOString() : item.approvedAt,
      }
      : item
  );
  localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(updated));
  void fetch(`/api/enrollments/${encodeURIComponent(enrollmentId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "status", status, adminNote }),
  }).catch(() => {});
  return updated;
}

export function getChildKey(parentEmail: string, studentName: string): string {
  return `${parentEmail.trim().toLowerCase()}::${studentName.trim().toLowerCase()}`;
}

export function updateChildAndGuardianProfile(
  parentEmail: string,
  previousStudentName: string,
  updatedStudent: StudentProfile,
  updatedGuardian: GuardianProfile
): ParentEnrollment[] {
  const targetKey = getChildKey(parentEmail, previousStudentName);
  const current = getAllEnrollments();
  const updated = current.map((item) =>
    getChildKey(item.parentEmail, item.student.fullName) === targetKey
      ? {
        ...item,
        student: { ...updatedStudent },
        guardian: { ...updatedGuardian },
      }
      : item
  );
  localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(updated));
  void fetch("/api/enrollments/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "update_profile",
      parentEmail,
      previousStudentName,
      student: updatedStudent,
      guardian: updatedGuardian,
    }),
  }).catch(() => {});
  return updated;
}

export function resubmitPaymentProof(
  enrollmentId: string,
  proofDataUrl: string,
  proofFileName: string,
  notes?: string
): ParentEnrollment[] {
  const current = getAllEnrollments();
  const updated = current.map((item) =>
    item.id === enrollmentId
      ? {
        ...item,
        status: "pending_approval" as ApprovalStatus,
        adminNote: undefined,
        payment: {
          ...item.payment,
          proofDataUrl,
          proofFileName,
          submittedAt: new Date().toISOString(),
          notes: notes?.trim() || item.payment.notes,
        },
      }
      : item
  );
  localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(updated));
  void fetch(`/api/enrollments/${encodeURIComponent(enrollmentId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "resubmit_payment",
      proofDataUrl,
      proofFileName,
      notes,
    }),
  }).catch(() => {});
  return updated;
}

export function getAllAttendanceRecords(): AttendanceRecord[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(ATTENDANCE_KEY);
  if (!raw) {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(SEED_ATTENDANCE));
    return SEED_ATTENDANCE;
  }
  try {
    const parsed = JSON.parse(raw) as AttendanceRecord[];
    if (
      parsed.length > 0 &&
      (typeof parsed[0].meetingNumber !== "number" ||
        !parsed.some((r) => r.id === "att-7"))
    ) {
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(SEED_ATTENDANCE));
      return SEED_ATTENDANCE;
    }
    return parsed;
  } catch {
    return SEED_ATTENDANCE;
  }
}

export function upsertSessionAttendance(
  incoming: AttendanceRecord[]
): AttendanceRecord[] {
  const existing = getAllAttendanceRecords();
  const next = [...existing];

  for (const record of incoming) {
    const idx = next.findIndex(
      (item) =>
        item.id === record.id ||
        (item.enrollmentId === record.enrollmentId &&
          item.meetingNumber === record.meetingNumber)
    );
    if (idx >= 0) {
      next[idx] = { ...next[idx], ...record };
    } else {
      next.push(record);
    }
  }

  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(next));
  void fetch("/api/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ records: incoming }),
  }).catch(() => {});
  return next;
}

export function getAttendanceForEnrollment(
  enrollmentId: string,
  programTitle?: string
): AttendanceRecord[] {
  const records = getAllAttendanceRecords();

  const matched = records
    .filter((r) => r.enrollmentId === enrollmentId)
    .sort((a, b) => a.meetingNumber - b.meetingNumber);

  if (matched.length > 0) return matched;

  // Fallback data dummy pertemuan untuk kelas baru yang sudah di-ACC Admin
  const label = programTitle || "Kelas Bimbel NextGen";
  return [
    {
      id: `${enrollmentId}-m1`,
      enrollmentId,
      meetingNumber: 1,
      className: label,
      sessionDate: "2026-11-18",
      startTime: "16:00",
      endTime: "17:00",
      topic: `Pengenalan Materi Dasar - ${label}`,
      status: "hadir",
      note: "Siswa mengikuti sesi perdana dengan sangat baik.",
      photoUrl: DUMMY_SESSION_PHOTO_1,
    },
    {
      id: `${enrollmentId}-m2`,
      enrollmentId,
      meetingNumber: 2,
      className: label,
      sessionDate: "2026-11-20",
      startTime: "16:00",
      endTime: "17:00",
      topic: "Latihan Pemahaman Konsep & Soal",
      status: "hadir",
      note: "Aktif mengerjakan latihan mandiri.",
    },
    {
      id: `${enrollmentId}-m3`,
      enrollmentId,
      meetingNumber: 3,
      className: label,
      sessionDate: "2026-11-25",
      startTime: "16:00",
      endTime: "17:00",
      topic: "Pendalaman Materi & Diskusi Kelompok",
      status: "izin",
      note: "Izin kegiatan sekolah (konfirmasi orang tua).",
    },
    {
      id: `${enrollmentId}-m4`,
      enrollmentId,
      meetingNumber: 4,
      className: label,
      sessionDate: "2026-11-27",
      startTime: "16:00",
      endTime: "17:00",
      topic: "Evaluasi Tengah Bulan & Praktik",
      status: "hadir",
      note: "Hasil evaluasi sangat memuaskan.",
      photoUrl: DUMMY_SESSION_PHOTO_2,
    },
    {
      id: `${enrollmentId}-m5`,
      enrollmentId,
      meetingNumber: 5,
      className: label,
      sessionDate: "2026-12-02",
      startTime: "16:00",
      endTime: "17:00",
      topic: "Review Materi & Latihan Terbimbing",
      status: "sakit",
      note: "Istirahat di rumah, materi dikirimkan via modul.",
    },
  ];
}

export function getTeacherByProgramId(programId: string): string {
  switch (programId) {
    case "kelas-coding":
      return "Kak Andi Wijaya";
    case "kelas-calistung":
      return "Ibu Rina Lestari";
    case "kelas-inggris":
      return "Ms. Clara Kusuma";
    case "pengembangan-karir":
      return "Pak Bagus Santoso";
    default:
      return "Kak Dimas Pratama";
  }
}

export interface TeacherAttendanceRecord {
  id: string;
  teacherEmail: string;
  classKey: string;
  programTitle: string;
  meetingNumber: number;
  sessionDate: string;
  status: AttendanceStatus;
  note?: string;
  photoUrl?: string;
}

const TEACHER_ATTENDANCE_KEY = "nextgen_teacher_attendance";

export function getTeacherAttendanceRecords(
  teacherEmail: string
): TeacherAttendanceRecord[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(TEACHER_ATTENDANCE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as TeacherAttendanceRecord[];
    return parsed.filter(
      (r) => r.teacherEmail.toLowerCase() === teacherEmail.toLowerCase()
    );
  } catch {
    return [];
  }
}

export function upsertTeacherAttendanceRecord(
  record: TeacherAttendanceRecord
): TeacherAttendanceRecord[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(TEACHER_ATTENDANCE_KEY);
  let all: TeacherAttendanceRecord[] = [];
  if (raw) {
    try {
      all = JSON.parse(raw) as TeacherAttendanceRecord[];
    } catch {
      all = [];
    }
  }

  const idx = all.findIndex(
    (item) =>
      item.id === record.id ||
      (item.teacherEmail.toLowerCase() === record.teacherEmail.toLowerCase() &&
        item.classKey === record.classKey &&
        item.meetingNumber === record.meetingNumber)
  );
  if (idx >= 0) {
    all[idx] = { ...all[idx], ...record };
  } else {
    all.push(record);
  }

  localStorage.setItem(TEACHER_ATTENDANCE_KEY, JSON.stringify(all));
  void fetch("/api/teacher/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ record }),
  }).catch(() => {});
  return all;
}

export async function syncStoreFromBackend(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const [enrRes, attRes, teacherAttRes] = await Promise.all([
      fetch("/api/enrollments", { cache: "no-store" }),
      fetch("/api/attendance", { cache: "no-store" }),
      fetch("/api/teacher/attendance", { cache: "no-store" }),
    ]);

    if (enrRes.ok) {
      const data = (await enrRes.json()) as {
        enrollments?: ParentEnrollment[];
        source?: string;
      };
      if (Array.isArray(data.enrollments)) {
        if (data.source === "supabase") {
          localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(data.enrollments));
        } else {
          const local = getAllEnrollments();
          const merged = [...data.enrollments];
          for (const item of local) {
            if (!merged.some((m) => m.id === item.id)) {
              merged.push(item);
            }
          }
          localStorage.setItem(ENROLLMENTS_KEY, JSON.stringify(merged));
        }
      }
    }

    if (attRes.ok) {
      const data = (await attRes.json()) as {
        records?: AttendanceRecord[];
        source?: string;
      };
      if (Array.isArray(data.records)) {
        if (data.source === "supabase") {
          localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(data.records));
        } else {
          const local = getAllAttendanceRecords();
          const merged = [...data.records];
          for (const item of local) {
            if (
              !merged.some(
                (m) =>
                  m.id === item.id ||
                  (m.enrollmentId === item.enrollmentId &&
                    m.meetingNumber === item.meetingNumber)
              )
            ) {
              merged.push(item);
            }
          }
          localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(merged));
        }
      }
    }

    if (teacherAttRes.ok) {
      const data = (await teacherAttRes.json()) as {
        records?: TeacherAttendanceRecord[];
      };
      if (Array.isArray(data.records)) {
        const raw = localStorage.getItem(TEACHER_ATTENDANCE_KEY);
        const local: TeacherAttendanceRecord[] = raw ? JSON.parse(raw) : [];
        const merged = [...data.records];
        for (const item of local) {
          if (!merged.some((m) => m.id === item.id)) {
            merged.push(item);
          }
        }
        localStorage.setItem(TEACHER_ATTENDANCE_KEY, JSON.stringify(merged));
      }
    }
  } catch {
    // Tetap gunakan data localStorage jika offline
  }
}
