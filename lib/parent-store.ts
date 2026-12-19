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
  /** Nama pengajar utama kelas, dari database (tabel kelas/tutor). */
  teacherName?: string;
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

// ---------------------------------------------------------------------------
// DATA DARI DATABASE (via API)
// ---------------------------------------------------------------------------
// Tidak ada lagi localStorage, data seed, maupun data dummy untuk data bisnis.
// Semua data pendaftaran & presensi dibaca dari API (database) dan hanya
// disimpan di memori halaman (cache) selama tab terbuka. Cache ini diisi
// ulang oleh syncStoreFromBackend(). Setiap penulisan WAJIB sukses di server
// lebih dulu; bila gagal, fungsi melempar Error agar UI menampilkan pesan.
// ---------------------------------------------------------------------------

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

interface StoreCache {
  enrollments: ParentEnrollment[];
  attendance: AttendanceRecord[];
  teacherAttendance: TeacherAttendanceRecord[];
}

const cache: StoreCache = {
  enrollments: [],
  attendance: [],
  teacherAttendance: [],
};

export interface SyncOptions {
  /** Batasi pendaftaran hanya milik orang tua ini (dipakai di Panel Orang Tua). */
  parentEmail?: string;
  /** Batasi presensi pengajar hanya milik pengajar ini. */
  teacherEmail?: string;
}

export interface SyncResult {
  ok: boolean;
  error?: string;
}

const NETWORK_ERROR_MESSAGE =
  "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.";

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    if (data?.error) return data.error;
  } catch {
    // body bukan JSON
  }
  return fallback;
}

/**
 * Memanggil API dan melempar Error (dengan pesan yang layak tampil di UI)
 * bila jaringan putus atau server membalas non-2xx.
 */
async function apiRequest<T>(
  url: string,
  init: RequestInit | undefined,
  failureMessage: string
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store", ...init });
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE);
  }
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, failureMessage));
  }
  return (await res.json()) as T;
}

function jsonInit(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export function getErrorMessage(err: unknown, fallback = "Terjadi kesalahan."): string {
  return err instanceof Error && err.message ? err.message : fallback;
}

/** Nama pengajar sebagaimana tercatat di database untuk pendaftaran ini. */
export function getEnrollmentTeacher(
  enrollment: Pick<ParentEnrollment, "teacherName">
): string {
  return enrollment.teacherName?.trim() || "Belum ditentukan";
}

export function getAllEnrollments(): ParentEnrollment[] {
  return cache.enrollments;
}

export function getParentEnrollments(parentEmail: string): ParentEnrollment[] {
  const target = parentEmail.toLowerCase();
  return cache.enrollments.filter((item) => item.parentEmail.toLowerCase() === target);
}

export async function addParentEnrollment(
  enrollment: ParentEnrollment
): Promise<ParentEnrollment[]> {
  await apiRequest<{ enrollment: ParentEnrollment }>(
    "/api/enrollments",
    jsonInit("POST", { enrollment }),
    "Gagal menyimpan pendaftaran ke database."
  );
  cache.enrollments = [
    enrollment,
    ...cache.enrollments.filter((item) => item.id !== enrollment.id),
  ];
  return cache.enrollments;
}

export async function deleteEnrollment(enrollmentId: string): Promise<ParentEnrollment[]> {
  await apiRequest<{ deleted: boolean }>(
    `/api/enrollments/${encodeURIComponent(enrollmentId)}`,
    { method: "DELETE" },
    "Gagal menghapus pendaftaran dari database."
  );
  cache.enrollments = cache.enrollments.filter((item) => item.id !== enrollmentId);
  return cache.enrollments;
}

export async function updateEnrollmentStatus(
  enrollmentId: string,
  status: ApprovalStatus,
  adminNote?: string
): Promise<ParentEnrollment[]> {
  await apiRequest<unknown>(
    `/api/enrollments/${encodeURIComponent(enrollmentId)}`,
    jsonInit("PATCH", { action: "status", status, adminNote }),
    "Gagal memperbarui status pendaftaran di database."
  );
  cache.enrollments = cache.enrollments.map((item) =>
    item.id === enrollmentId
      ? {
          ...item,
          status,
          adminNote: adminNote ?? item.adminNote,
          approvedAt: status === "approved" ? new Date().toISOString() : item.approvedAt,
        }
      : item
  );
  return cache.enrollments;
}

export function getChildKey(parentEmail: string, studentName: string): string {
  return `${parentEmail.trim().toLowerCase()}::${studentName.trim().toLowerCase()}`;
}

export async function updateChildAndGuardianProfile(
  parentEmail: string,
  previousStudentName: string,
  updatedStudent: StudentProfile,
  updatedGuardian: GuardianProfile
): Promise<ParentEnrollment[]> {
  await apiRequest<unknown>(
    "/api/enrollments/profile",
    jsonInit("PATCH", {
      action: "update_profile",
      parentEmail,
      previousStudentName,
      student: updatedStudent,
      guardian: updatedGuardian,
    }),
    "Gagal menyimpan data siswa dan wali ke database."
  );
  const emailLower = parentEmail.trim().toLowerCase();
  const targetKey = getChildKey(parentEmail, previousStudentName);
  cache.enrollments = cache.enrollments.map((item) => {
    if (getChildKey(item.parentEmail, item.student.fullName) === targetKey) {
      return { ...item, student: { ...updatedStudent }, guardian: { ...updatedGuardian } };
    }
    if (item.parentEmail.trim().toLowerCase() === emailLower) {
      return { ...item, guardian: { ...updatedGuardian } };
    }
    return item;
  });

  const currentSession = getSession();
  const nextParentName = updatedGuardian.fullName.trim();
  if (
    currentSession &&
    currentSession.email.trim().toLowerCase() === emailLower &&
    nextParentName &&
    currentSession.name !== nextParentName
  ) {
    const nextSession: SessionUser = { ...currentSession, name: nextParentName };
    setSession(nextSession);
    await syncSessionCookie(nextSession);
  }

  return cache.enrollments;
}

export async function resubmitPaymentProof(
  enrollmentId: string,
  proofDataUrl: string,
  proofFileName: string,
  notes?: string
): Promise<ParentEnrollment[]> {
  await apiRequest<unknown>(
    `/api/enrollments/${encodeURIComponent(enrollmentId)}`,
    jsonInit("PATCH", {
      action: "resubmit_payment",
      proofDataUrl,
      proofFileName,
      notes,
    }),
    "Gagal mengirim ulang bukti pembayaran ke database."
  );
  cache.enrollments = cache.enrollments.map((item) =>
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
  return cache.enrollments;
}

export function getAllAttendanceRecords(): AttendanceRecord[] {
  return cache.attendance;
}

export async function upsertSessionAttendance(
  incoming: AttendanceRecord[]
): Promise<AttendanceRecord[]> {
  await apiRequest<unknown>(
    "/api/attendance",
    jsonInit("POST", { records: incoming }),
    "Gagal menyimpan presensi siswa ke database."
  );
  const next = [...cache.attendance];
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
  cache.attendance = next;
  return cache.attendance;
}

/** Presensi satu pendaftaran, sesuai isi database (kosong bila belum ada). */
export function getAttendanceForEnrollment(enrollmentId: string): AttendanceRecord[] {
  return cache.attendance
    .filter((r) => r.enrollmentId === enrollmentId)
    .sort((a, b) => a.meetingNumber - b.meetingNumber);
}

export function getTeacherAttendanceRecords(teacherEmail: string): TeacherAttendanceRecord[] {
  const target = teacherEmail.toLowerCase();
  return cache.teacherAttendance.filter((r) => r.teacherEmail.toLowerCase() === target);
}

export async function upsertTeacherAttendanceRecord(
  record: TeacherAttendanceRecord
): Promise<TeacherAttendanceRecord[]> {
  await apiRequest<unknown>(
    "/api/teacher/attendance",
    jsonInit("POST", { record }),
    "Gagal menyimpan presensi pengajar ke database."
  );
  const all = [...cache.teacherAttendance];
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
  cache.teacherAttendance = all;
  return cache.teacherAttendance;
}

/**
 * Mengambil data terbaru dari database dan MENGGANTI isi cache.
 * Tidak pernah menggabungkan dengan data lokal. Bila gagal, cache lama tidak
 * diubah dan hasilnya { ok: false, error } agar UI dapat menampilkan pesan.
 */
export async function syncStoreFromBackend(options: SyncOptions = {}): Promise<SyncResult> {
  if (typeof window === "undefined") return { ok: true };
  try {
    const enrQuery = options.parentEmail
      ? `?parentEmail=${encodeURIComponent(options.parentEmail)}`
      : "";
    const teacherQuery = options.teacherEmail
      ? `?teacherEmail=${encodeURIComponent(options.teacherEmail)}`
      : "";

    const [enrData, attData, teacherAttData] = await Promise.all([
      apiRequest<{ enrollments?: ParentEnrollment[] }>(
        `/api/enrollments${enrQuery}`,
        undefined,
        "Gagal memuat data pendaftaran dari database."
      ),
      apiRequest<{ records?: AttendanceRecord[] }>(
        "/api/attendance",
        undefined,
        "Gagal memuat data presensi dari database."
      ),
      apiRequest<{ records?: TeacherAttendanceRecord[] }>(
        `/api/teacher/attendance${teacherQuery}`,
        undefined,
        "Gagal memuat presensi pengajar dari database."
      ),
    ]);

    const enrollments = Array.isArray(enrData.enrollments) ? enrData.enrollments : [];
    const enrollmentIds = new Set(enrollments.map((e) => e.id));
    const attendance = Array.isArray(attData.records) ? attData.records : [];

    cache.enrollments = enrollments;
    // Untuk orang tua, simpan hanya presensi milik pendaftaran anaknya sendiri.
    cache.attendance = options.parentEmail
      ? attendance.filter((r) => enrollmentIds.has(r.enrollmentId))
      : attendance;
    cache.teacherAttendance = Array.isArray(teacherAttData.records)
      ? teacherAttData.records
      : [];
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getErrorMessage(err, "Gagal memuat data dari database.") };
  }
}
