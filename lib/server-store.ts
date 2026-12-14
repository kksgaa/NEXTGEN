import {
  SEED_ATTENDANCE,
  SEED_ENROLLMENTS,
  type ApprovalStatus,
  type AttendanceRecord,
  type GuardianProfile,
  type ParentEnrollment,
  type StudentProfile,
  type TeacherAttendanceRecord,
  type UserRole,
} from "./parent-store";

export interface ServerUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  aktif?: boolean;
  approvalStatus?: "pending" | "approved" | "rejected" | "deactivated";
  rejectionReason?: string;
}

interface NextGenMemoryStore {
  users: ServerUser[];
  enrollments: ParentEnrollment[];
  attendance: AttendanceRecord[];
  teacherAttendance: TeacherAttendanceRecord[];
  deactivatedTeacherEmails: string[];
  studentExtraMeta?: Record<
    string,
    { birthDate?: string; schoolName?: string; phone?: string; address?: string }
  >;
}

const DEFAULT_USERS: ServerUser[] = [
  { email: "admin@nextgen.com", password: "123", role: "admin", name: "Pengelola NextGen" },
  { email: "teacher@nextgen.com", password: "123", role: "teacher", name: "Pengajar NextGen" },
  { email: "parent@nextgen.com", password: "123", role: "parent", name: "Siti Rahmawati" },
];

const globalForStore = globalThis as unknown as {
  __nextgenMemoryStore?: NextGenMemoryStore;
};

export function getServerStore(): NextGenMemoryStore {
  if (!globalForStore.__nextgenMemoryStore) {
    globalForStore.__nextgenMemoryStore = {
      users: [...DEFAULT_USERS],
      enrollments: [...SEED_ENROLLMENTS],
      attendance: [...SEED_ATTENDANCE],
      teacherAttendance: [],
      deactivatedTeacherEmails: [],
    };
  }
  return globalForStore.__nextgenMemoryStore;
}

export function findServerUser(email: string, password: string, role: UserRole): ServerUser | null {
  const store = getServerStore();
  const normalized = email.trim().toLowerCase();
  const matched =
    store.users.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password && u.role === role
    ) ?? null;
  if (matched) return matched;
  return (
    DEFAULT_USERS.find(
      (u) => u.email.toLowerCase() === normalized && u.password === password && u.role === role
    ) ?? null
  );
}

export function registerParentUser(name: string, email: string, password: string): {
  user?: ServerUser;
  error?: string;
} {
  const store = getServerStore();
  const emailLower = email.trim().toLowerCase();
  const exists = store.users.some((u) => u.email.toLowerCase() === emailLower);
  if (exists) {
    return { error: "Email sudah terdaftar. Silakan masuk menggunakan akun Anda." };
  }
  const newUser: ServerUser = {
    name: name.trim(),
    email: emailLower,
    password,
    role: "parent",
    aktif: true,
  };
  store.users.push(newUser);
  return { user: newUser };
}

export function registerTeacherUser(name: string, email: string, password: string): {
  user?: ServerUser;
  error?: string;
} {
  const store = getServerStore();
  const emailLower = email.trim().toLowerCase();
  const exists = store.users.some((u) => u.email.toLowerCase() === emailLower);
  if (exists) {
    return { error: "Email sudah terdaftar. Silakan masuk atau tunggu persetujuan Pengelola." };
  }
  const newUser: ServerUser = {
    name: name.trim(),
    email: emailLower,
    password,
    role: "teacher",
    aktif: false,
  };
  store.users.push(newUser);
  return { user: newUser };
}

export function getServerTeacherUsers(): ServerUser[] {
  const store = getServerStore();
  return store.users.filter((u) => u.role === "teacher");
}

export function setServerTeacherAktif(email: string, aktif: boolean): void {
  const store = getServerStore();
  const lower = email.trim().toLowerCase();
  const target = store.users.find(
    (u) => u.email.toLowerCase() === lower && u.role === "teacher"
  );
  if (target) {
    target.aktif = aktif;
    target.approvalStatus = aktif ? "approved" : "deactivated";
    if (aktif) target.rejectionReason = undefined;
  }
  if (!store.deactivatedTeacherEmails) {
    store.deactivatedTeacherEmails = [];
  }
  if (aktif) {
    store.deactivatedTeacherEmails = store.deactivatedTeacherEmails.filter((e) => e !== lower);
  } else if (!store.deactivatedTeacherEmails.includes(lower)) {
    store.deactivatedTeacherEmails.push(lower);
  }
}

export function rejectServerTeacherRequest(email: string, reason?: string): void {
  const store = getServerStore();
  const lower = email.trim().toLowerCase();
  const target = store.users.find(
    (u) => u.email.toLowerCase() === lower && u.role === "teacher"
  );
  if (target) {
    target.aktif = false;
    target.approvalStatus = "rejected";
    target.rejectionReason =
      reason?.trim() || "Permintaan pendaftaran akun pengajar ditolak oleh Pengelola.";
  }
  store.deactivatedTeacherEmails = (store.deactivatedTeacherEmails ?? []).filter(
    (e) => e !== lower
  );
}

export function isServerTeacherDeactivated(email: string): boolean {
  const store = getServerStore();
  const lower = email.trim().toLowerCase();
  return (store.deactivatedTeacherEmails ?? []).includes(lower);
}

export function deleteServerTeacher(email: string): void {
  const store = getServerStore();
  const lower = email.trim().toLowerCase();
  if (lower === "teacher@nextgen.com") return;
  store.users = store.users.filter(
    (u) => !(u.email.toLowerCase() === lower && u.role === "teacher")
  );
  store.deactivatedTeacherEmails = (store.deactivatedTeacherEmails ?? []).filter(
    (e) => e !== lower
  );
}

export function addServerEnrollment(enrollment: ParentEnrollment): ParentEnrollment {
  const store = getServerStore();
  const idx = store.enrollments.findIndex((item) => item.id === enrollment.id);
  if (idx >= 0) {
    store.enrollments[idx] = enrollment;
  } else {
    store.enrollments.unshift(enrollment);
  }
  return enrollment;
}

export function updateServerEnrollmentStatus(
  id: string,
  status: ApprovalStatus,
  adminNote?: string
): ParentEnrollment | null {
  const store = getServerStore();
  const idx = store.enrollments.findIndex((item) => item.id === id);
  if (idx < 0) return null;
  store.enrollments[idx] = {
    ...store.enrollments[idx],
    status,
    adminNote: adminNote ?? store.enrollments[idx].adminNote,
    approvedAt: status === "approved" ? new Date().toISOString() : store.enrollments[idx].approvedAt,
  };
  return store.enrollments[idx];
}

export function resubmitServerPayment(
  id: string,
  proofDataUrl: string,
  proofFileName: string,
  notes?: string
): ParentEnrollment | null {
  const store = getServerStore();
  const idx = store.enrollments.findIndex((item) => item.id === id);
  if (idx < 0) return null;
  store.enrollments[idx] = {
    ...store.enrollments[idx],
    status: "pending_approval",
    adminNote: undefined,
    payment: {
      ...store.enrollments[idx].payment,
      proofDataUrl,
      proofFileName,
      submittedAt: new Date().toISOString(),
      notes: notes?.trim() || store.enrollments[idx].payment.notes,
    },
  };
  return store.enrollments[idx];
}

export function updateServerProfile(
  parentEmail: string,
  previousStudentName: string,
  student: StudentProfile,
  guardian: GuardianProfile
): ParentEnrollment[] {
  const store = getServerStore();
  const key = `${parentEmail.trim().toLowerCase()}::${previousStudentName.trim().toLowerCase()}`;
  store.enrollments = store.enrollments.map((item) => {
    const itemKey = `${item.parentEmail.trim().toLowerCase()}::${item.student.fullName
      .trim()
      .toLowerCase()}`;
    return itemKey === key ? { ...item, student: { ...student }, guardian: { ...guardian } } : item;
  });
  return store.enrollments;
}

export function deleteServerEnrollment(id: string): boolean {
  const store = getServerStore();
  const before = store.enrollments.length;
  store.enrollments = store.enrollments.filter((item) => item.id !== id);
  return store.enrollments.length < before;
}

export function upsertServerAttendance(incoming: AttendanceRecord[]): AttendanceRecord[] {
  const store = getServerStore();
  for (const record of incoming) {
    const idx = store.attendance.findIndex(
      (item) =>
        item.id === record.id ||
        (item.enrollmentId === record.enrollmentId &&
          item.meetingNumber === record.meetingNumber)
    );
    if (idx >= 0) {
      store.attendance[idx] = { ...store.attendance[idx], ...record };
    } else {
      store.attendance.push(record);
    }
  }
  return store.attendance;
}

export function upsertServerTeacherAttendance(
  record: TeacherAttendanceRecord
): TeacherAttendanceRecord[] {
  const store = getServerStore();
  const idx = store.teacherAttendance.findIndex(
    (item) =>
      item.id === record.id ||
      (item.teacherEmail.toLowerCase() === record.teacherEmail.toLowerCase() &&
        item.classKey === record.classKey &&
        item.meetingNumber === record.meetingNumber)
  );
  if (idx >= 0) {
    store.teacherAttendance[idx] = { ...store.teacherAttendance[idx], ...record };
  } else {
    store.teacherAttendance.push(record);
  }
  return store.teacherAttendance;
}

export function setServerStudentMeta(
  studentCode: string,
  meta: { birthDate?: string; schoolName?: string; phone?: string; address?: string }
): void {
  const store = getServerStore();
  if (!store.studentExtraMeta) store.studentExtraMeta = {};
  const key = studentCode.trim().toUpperCase();
  store.studentExtraMeta[key] = { ...store.studentExtraMeta[key], ...meta };
}

export function getServerStudentMeta(studentCode: string): {
  birthDate?: string;
  schoolName?: string;
  phone?: string;
  address?: string;
} | null {
  const store = getServerStore();
  return store.studentExtraMeta?.[studentCode.trim().toUpperCase()] ?? null;
}
