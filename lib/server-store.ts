import type { UserRole } from "./parent-store";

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
  deactivatedTeacherEmails: string[];
}

const DEFAULT_USERS: ServerUser[] = [];

const globalForStore = globalThis as unknown as {
  __nextgenMemoryStore?: NextGenMemoryStore;
};

export function getServerStore(): NextGenMemoryStore {
  if (!globalForStore.__nextgenMemoryStore) {
    globalForStore.__nextgenMemoryStore = {
      users: [...DEFAULT_USERS],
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
  store.users = store.users.filter(
    (u) => !(u.email.toLowerCase() === lower && u.role === "teacher")
  );
  store.deactivatedTeacherEmails = (store.deactivatedTeacherEmails ?? []).filter(
    (e) => e !== lower
  );
}
