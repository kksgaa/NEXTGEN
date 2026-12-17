"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PanelSmoothScroll } from "@/components/providers/panel-smooth-scroll";
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  Wallet,
  LogOut,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  Plus,
  CheckCircle2,
  FileText,
  HeartPulse,
  XCircle,
  Clock,
  UserCheck,
  GraduationCap,
  Calendar,
  Eye,
  X,
  Menu,
  UserCircle2,
  KeyRound,
  AlertCircle,
  BellRing,
  ImageIcon,
  Users,
  User,
  Upload,
  Filter,
} from "lucide-react";
import {
  type AttendanceRecord,
  type AttendanceStatus,
  type EducationLevel,
  type GuardianProfile,
  type ParentEnrollment,
  type SessionUser,
  type StudentProfile,
  PANEL_TAB_KEYS,
  formatRupiah,
  getAttendanceForEnrollment,
  getChildKey,
  getTeacherByProgramId,
  resetUserPassword,
  resubmitPaymentProof,
  updateChildAndGuardianProfile,
} from "@/lib/parent-store";
import { PendingApprovalView } from "./pending-approval-view";
import { ParentScheduleCalendar } from "./parent-schedule-calendar";

type TabId = "dashboard" | "classes" | "schedule" | "student-data" | "payments";

interface ParentPanelProps {
  session: SessionUser;
  enrollments: ParentEnrollment[];
  selectedEnrollmentId: string;
  onSelectEnrollment: (id: string) => void;
  onAddChild: () => void;
  onAddClassForChild: (childSample: ParentEnrollment) => void;
  onRefresh: () => void;
  onLogout: () => void;
}

const ATTENDANCE_BADGE: Record<
  AttendanceStatus,
  { label: string; classes: string; border: string; icon: typeof CheckCircle2 }
> = {
  hadir: {
    label: "Hadir",
    classes: "bg-success-soft text-success",
    border: "border-success/30",
    icon: CheckCircle2,
  },
  izin: {
    label: "Izin",
    classes: "bg-warning-soft text-warning",
    border: "border-warning/30",
    icon: FileText,
  },
  sakit: {
    label: "Sakit",
    classes: "bg-info-soft text-info",
    border: "border-info/30",
    icon: HeartPulse,
  },
  alpa: {
    label: "Alpa",
    classes: "bg-danger-soft text-danger",
    border: "border-danger/30",
    icon: XCircle,
  },
};

const METHOD_LABELS: Record<ParentEnrollment["payment"]["method"], string> = {
  transfer: "Transfer Bank",
  qris: "QRIS",
  cash: "Cash (Bayar di Tempat)",
};

export function ParentPanel({
  session,
  enrollments,
  selectedEnrollmentId,
  onSelectEnrollment,
  onAddChild,
  onAddClassForChild,
  onRefresh,
  onLogout,
}: ParentPanelProps) {
  const [activeTab, setActiveTabState] = useState<TabId>(() => {
    if (typeof window === "undefined") return "dashboard";
    try {
      const saved = sessionStorage.getItem(PANEL_TAB_KEYS.parent) as TabId | null;
      if (
        saved === "dashboard" ||
        saved === "classes" ||
        saved === "schedule" ||
        saved === "student-data" ||
        saved === "payments"
      ) {
        return saved;
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
    return "dashboard";
  });

  const setActiveTab = useCallback((tab: TabId) => {
    setActiveTabState(tab);
    try {
      sessionStorage.setItem(PANEL_TAB_KEYS.parent, tab);
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(PANEL_TAB_KEYS.parent) as TabId | null;
      if (
        saved !== "dashboard" &&
        saved !== "classes" &&
        saved !== "schedule" &&
        saved !== "student-data" &&
        saved !== "payments"
      ) {
        setActiveTabState("dashboard");
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }, [session.email]);
  const [childListOpen, setChildListOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [previewProof, setPreviewProof] = useState<ParentEnrollment | null>(null);

  // Presensi di dalam menu Kelas Bimbel & filter Kalender Kehadiran di Dashboard
  const [attendanceClassId, setAttendanceClassId] = useState<string | null>(null);
  const [calendarClassId, setCalendarClassId] = useState<string>("");
  const [calendarFilterOpen, setCalendarFilterOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<AttendanceRecord | null>(null);

  // Form Data Siswa (di tab Data Siswa)
  const [editStudent, setEditStudent] = useState<StudentProfile | null>(null);
  const [editGuardian, setEditGuardian] = useState<GuardianProfile | null>(null);
  const [editChildKey, setEditChildKey] = useState<string>("");
  const [dataSiswaMsg, setDataSiswaMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Upload Ulang Bukti Pembayaran (jika ditolak admin)
  const [reuploadTarget, setReuploadTarget] = useState<ParentEnrollment | null>(null);
  const [reuploadDataUrl, setReuploadDataUrl] = useState("");
  const [reuploadFileName, setReuploadFileName] = useState("");
  const [reuploadNotes, setReuploadNotes] = useState("");
  const [reuploadError, setReuploadError] = useState("");

  // Profil & Reset Password Modal state (tanpa foto profil, cukup ikon orang)
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Kelompokkan pendaftaran berdasarkan anak agar 1 anak bisa punya banyak kelas
  const groupedChildren = useMemo(() => {
    const map = new Map<
      string,
      {
        key: string;
        primary: ParentEnrollment;
        items: ParentEnrollment[];
      }
    >();
    for (const item of enrollments) {
      const key = getChildKey(item.parentEmail, item.student.fullName);
      const existing = map.get(key);
      if (!existing) {
        map.set(key, { key, primary: item, items: [item] });
      } else {
        existing.items.push(item);
        if (existing.primary.status !== "approved" && item.status === "approved") {
          existing.primary = item;
        }
      }
    }
    return Array.from(map.values());
  }, [enrollments]);

  const selectedChild =
    enrollments.find((e) => e.id === selectedEnrollmentId) || enrollments[0];

  const selectedChildKey = selectedChild
    ? getChildKey(selectedChild.parentEmail, selectedChild.student.fullName)
    : "";

  const selectedChildEnrollments = useMemo(() => {
    return enrollments.filter(
      (e) => getChildKey(e.parentEmail, e.student.fullName) === selectedChildKey
    );
  }, [enrollments, selectedChildKey]);

  const approvedClasses = useMemo(
    () => selectedChildEnrollments.filter((e) => e.status === "approved"),
    [selectedChildEnrollments]
  );

  // Kelas yang sedang dibuka presensinya di dalam Kelas Bimbel
  const activeAttendanceClass = useMemo(() => {
    if (!attendanceClassId) return null;
    return approvedClasses.find((c) => c.id === attendanceClassId) || null;
  }, [approvedClasses, attendanceClassId]);

  const classAttendanceRecords: AttendanceRecord[] = useMemo(() => {
    if (!activeAttendanceClass) return [];
    return getAttendanceForEnrollment(
      activeAttendanceClass.id,
      activeAttendanceClass.programTitle
    );
  }, [activeAttendanceClass]);

  // Ringkasan presensi gabungan semua kelas aktif anak (untuk Dashboard)
  const overallAttendanceSummary = useMemo(() => {
    let all: AttendanceRecord[] = [];
    for (const cls of approvedClasses) {
      all = all.concat(getAttendanceForEnrollment(cls.id, cls.programTitle));
    }
    const hadir = all.filter((r) => r.status === "hadir").length;
    const total = all.length;
    const rate = total > 0 ? Math.round((hadir / total) * 100) : 0;
    return { hadir, total, rate };
  }, [approvedClasses]);

  // Ringkasan presensi per kelas
  const classAttendanceSummary = useMemo(() => {
    const counts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
    for (const r of classAttendanceRecords) {
      counts[r.status] += 1;
    }
    const total = classAttendanceRecords.length;
    const rate = total > 0 ? Math.round((counts.hadir / total) * 100) : 0;
    return { ...counts, total, rate };
  }, [classAttendanceRecords]);

  // Slot 8 Pertemuan dalam 1 bulan (untuk kelas yang sedang dibuka di Kelas Bimbel)
  const eightMeetings = useMemo(() => {
    return Array.from({ length: 8 }, (_, idx) => {
      const num = idx + 1;
      const found = classAttendanceRecords.find((r) => r.meetingNumber === num);
      return { meetingNumber: num, record: found || null };
    });
  }, [classAttendanceRecords]);

  // Kelas yang dipilih untuk Kalender Kehadiran di Dashboard
  const activeCalendarClass = useMemo(() => {
    if (approvedClasses.length === 0) return null;
    return (
      approvedClasses.find((c) => c.id === calendarClassId) || approvedClasses[0]
    );
  }, [approvedClasses, calendarClassId]);

  // Slot 8 Pertemuan untuk Kalender Kehadiran di Dashboard
  const dashboardMeetings = useMemo(() => {
    const records = activeCalendarClass
      ? getAttendanceForEnrollment(
        activeCalendarClass.id,
        activeCalendarClass.programTitle
      )
      : [];
    return Array.from({ length: 8 }, (_, idx) => {
      const num = idx + 1;
      const found = records.find((r) => r.meetingNumber === num);
      return { meetingNumber: num, record: found || null };
    });
  }, [activeCalendarClass]);

  // Sinkronkan form Data Siswa saat anak berganti atau tab Data Siswa dibuka
  const currentStudentForm =
    editChildKey === selectedChildKey && editStudent
      ? editStudent
      : selectedChild?.student || null;
  const currentGuardianForm =
    editChildKey === selectedChildKey && editGuardian
      ? editGuardian
      : selectedChild?.guardian || null;

  const navItems: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "schedule", label: "Jadwal Bimbel", icon: Calendar },
    { id: "classes", label: "Kelas Bimbel", icon: BookOpen },
    { id: "student-data", label: "Data Siswa & Wali", icon: Users },
    { id: "payments", label: "Status Pembayaran", icon: Wallet },
  ];

  const handleSaveDataSiswa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChild || !currentStudentForm || !currentGuardianForm) return;
    setDataSiswaMsg(null);

    if (
      !currentStudentForm.fullName.trim() ||
      !currentStudentForm.schoolGrade.trim() ||
      !currentStudentForm.schoolName.trim()
    ) {
      setDataSiswaMsg({
        type: "error",
        text: "Nama anak, kelas/usia, dan asal sekolah wajib diisi.",
      });
      return;
    }
    if (
      !currentGuardianForm.fullName.trim() ||
      !currentGuardianForm.phone.trim() ||
      !currentGuardianForm.address.trim()
    ) {
      setDataSiswaMsg({
        type: "error",
        text: "Nama wali, nomor WhatsApp, dan alamat lengkap wajib diisi.",
      });
      return;
    }

    updateChildAndGuardianProfile(
      session.email,
      selectedChild.student.fullName,
      {
        ...currentStudentForm,
        fullName: currentStudentForm.fullName.trim(),
        schoolGrade: currentStudentForm.schoolGrade.trim(),
        schoolName: currentStudentForm.schoolName.trim(),
      },
      {
        ...currentGuardianForm,
        fullName: currentGuardianForm.fullName.trim(),
        phone: currentGuardianForm.phone.trim(),
        address: currentGuardianForm.address.trim(),
      }
    );
    setEditStudent(null);
    setEditGuardian(null);
    setEditChildKey("");
    setDataSiswaMsg({
      type: "success",
      text: "Data siswa dan wali berhasil diperbarui.",
    });
    onRefresh();
  };

  const handleReuploadFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReuploadError("");

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setReuploadError("Format file harus JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setReuploadError("Ukuran file maksimal 2 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setReuploadDataUrl(reader.result as string);
      setReuploadFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitReupload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reuploadTarget) return;
    if (!reuploadDataUrl) {
      setReuploadError("Silakan pilih foto bukti pembayaran yang baru.");
      return;
    }
    resubmitPaymentProof(
      reuploadTarget.id,
      reuploadDataUrl,
      reuploadFileName,
      reuploadNotes
    );
    setReuploadTarget(null);
    setReuploadDataUrl("");
    setReuploadFileName("");
    setReuploadNotes("");
    setReuploadError("");
    onRefresh();
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (!currentPassword) {
      setPasswordMsg({ type: "error", text: "Kata sandi saat ini wajib diisi." });
      return;
    }
    if (newPassword.length < 8) {
      setPasswordMsg({ type: "error", text: "Kata sandi baru minimal 8 karakter." });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ type: "error", text: "Konfirmasi kata sandi baru tidak cocok." });
      return;
    }

    try {
      const apiRes = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await apiRes.json()) as { ok?: boolean; message?: string; error?: string };
      if (!apiRes.ok) {
        setPasswordMsg({
          type: "error",
          text: data.error || "Gagal memperbarui kata sandi.",
        });
        return;
      }
      resetUserPassword(session.email, currentPassword, newPassword);
      setPasswordMsg({
        type: "success",
        text: data.message || "Kata sandi berhasil diperbarui.",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch {
      const res = resetUserPassword(session.email, currentPassword, newPassword);
      if (res.ok) {
        setPasswordMsg({ type: "success", text: res.message });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
      } else {
        setPasswordMsg({ type: "error", text: res.message });
      }
    }
  };

  const renderPaymentCard = (item: ParentEnrollment, readOnly = false) => (
    <div
      key={item.id}
      className="bg-white rounded-2xl border border-border p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-text-muted tabular-nums">
            {item.payment.id}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${item.status === "approved"
              ? "bg-success-soft text-success"
              : item.status === "rejected"
                ? "bg-danger-soft text-danger"
                : "bg-warning-soft text-warning"
              }`}
          >
            {item.status === "approved" ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Terverifikasi (ACC)
              </>
            ) : item.status === "rejected" ? (
              <>
                <XCircle className="w-3.5 h-3.5" />
                Ditolak Admin
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5" />
                Menunggu Persetujuan Admin
              </>
            )}
          </span>
        </div>
        <h3 className="text-base font-bold text-ink">
          {item.student.fullName} - {item.programTitle}
        </h3>
        <p className="text-xs text-text-muted">
          Metode: <strong>{METHOD_LABELS[item.payment.method]}</strong> • Tanggal:{" "}
          {new Date(item.payment.submittedAt).toLocaleDateString("id-ID")}
        </p>
        {item.status === "pending_approval" && (
          <p className="text-xs text-warning font-medium mt-1">
            Kelas ini sedang menunggu akses / verifikasi bukti pembayaran dari Admin.
          </p>
        )}
        {item.status === "rejected" && (
          <p className="text-xs text-danger font-medium mt-1">
            Catatan Admin:{" "}
            {item.adminNote || "Bukti pembayaran ditolak. Silakan unggah ulang."}
          </p>
        )}
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
        <p className="text-lg font-bold text-ink tabular-nums">
          {formatRupiah(item.payment.amount)}
        </p>
        {!readOnly && (
          <div className="flex flex-wrap items-center gap-2">
            {item.status !== "rejected" && (
              <button
                type="button"
                onClick={() => setPreviewProof(item)}
                className="min-h-[38px] px-3.5 rounded-xl bg-accent-strong hover:bg-accent-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition shadow-sm"
              >
                <Eye className="w-3.5 h-3.5" />
                Lihat Bukti
              </button>
            )}
            {item.status === "rejected" && (
              <button
                type="button"
                onClick={() => {
                  setReuploadTarget(item);
                  setReuploadDataUrl("");
                  setReuploadFileName("");
                  setReuploadNotes("");
                  setReuploadError("");
                }}
                className="min-h-[38px] px-3.5 rounded-xl bg-accent-strong hover:opacity-95 text-white text-xs font-bold inline-flex items-center gap-1.5 transition"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Ulang Bukti Pembayaran
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const renderSidebarContent = (onItemClick?: () => void, isMobile = false) => (
    <div className="bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] lg:bg-none lg:bg-transparent text-white flex-1 flex flex-col justify-between py-6 pl-5 pr-0 overflow-y-auto overflow-x-hidden">
      <div className="space-y-5">
        <div className="pr-5 pb-4 border-b border-white/15 flex items-center justify-between">
          <div>
            <img
              src="/assets/logo-full-outline.png"
              alt="NextGen"
              className="h-14 w-auto object-contain block"
            />
            <p className="text-xs text-white/75 mt-0.5">Portal Orang Tua</p>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              className="p-2 rounded-xl hover:bg-white/15 text-white"
              aria-label="Tutup menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* 1. Ganti Data Anak */}
        <div className="pr-5 pb-4 border-b border-white/15">
          <div className="relative">
            <button
              type="button"
              onClick={() => setChildListOpen((prev) => !prev)}
              aria-expanded={childListOpen}
              className="w-full min-h-[46px] px-3 py-2 rounded-2xl bg-white/15 hover:bg-white/20 text-white flex items-center justify-between gap-2 transition"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-full bg-white text-primary text-xs font-bold flex items-center justify-center shrink-0">
                  {selectedChild?.student.fullName.charAt(0).toUpperCase() || "A"}
                </div>
                <div className="text-left min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-white/75 font-semibold leading-none">
                    Ganti Data Anak
                  </p>
                  <p className="text-xs font-bold text-white truncate mt-0.5">
                    {selectedChild?.student.fullName || "Pilih Anak"}
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-white/80 shrink-0 transition-transform ${childListOpen ? "rotate-180" : ""
                  }`}
              />
            </button>

            {childListOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setChildListOpen(false)}
                />
                <div className="absolute left-0 right-0 top-full mt-2 z-50 p-2 rounded-2xl bg-white text-ink shadow-xl border border-border space-y-1">
                  <div className="space-y-1 max-h-52 overflow-y-auto">
                    {groupedChildren.map((group) => {
                      const isSelected = group.key === selectedChildKey;
                      const activeCount = group.items.filter(
                        (i) => i.status === "approved"
                      ).length;
                      return (
                        <button
                          key={group.key}
                          type="button"
                          onClick={() => {
                            onSelectEnrollment(group.primary.id);
                            setAttendanceClassId(null);
                            setCalendarClassId("");
                            setEditStudent(null);
                            setEditGuardian(null);
                            setChildListOpen(false);
                            onItemClick?.();
                          }}
                          className={`w-full p-2.5 rounded-xl text-left flex items-center gap-2.5 transition ${isSelected
                            ? "bg-primary-soft text-primary"
                            : "hover:bg-bg-muted text-ink"
                            }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isSelected
                              ? "bg-primary text-white"
                              : "bg-bg-muted text-ink"
                              }`}
                          >
                            {group.primary.student.fullName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold truncate">
                              {group.primary.student.fullName}
                            </p>
                            <p className="text-[10px] text-text-muted truncate">
                              {group.primary.student.level} • {group.items.length} Kelas
                              {activeCount === 0 ? " (Menunggu Persetujuan)" : ""}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-1.5 mt-1.5 border-t border-border">
                    <button
                      type="button"
                      onClick={() => {
                        setChildListOpen(false);
                        onItemClick?.();
                        onAddChild();
                      }}
                      className="w-full min-h-[38px] px-3 rounded-xl bg-primary text-white hover:bg-primary-hover text-xs font-bold flex items-center justify-center gap-1.5 transition"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah Data Anak
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* 2. Menu Navigasi: Dashboard, Kelas Bimbel, Data Siswa & Wali, Status Pembayaran */}
        <nav aria-label="Menu Panel Orang Tua" className="space-y-1.5 pr-3 lg:pr-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== "classes") setAttendanceClassId(null);
                  setDataSiswaMsg(null);
                  onItemClick?.();
                }}
                className={`relative w-full min-h-[48px] pl-4 pr-5 flex items-center gap-3 text-sm font-semibold rounded-full lg:rounded-l-full lg:rounded-r-none transition-colors duration-200 ${isActive
                  ? "text-primary z-10"
                  : "text-white/85 hover:bg-white/10 hover:text-white lg:mr-3"
                  }`}
              >
                {isActive && (
                  <motion.div
                    layoutId={isMobile ? "parent-sidebar-mobile-pill" : "parent-sidebar-active-pill"}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-white rounded-full lg:rounded-l-full lg:rounded-r-none pointer-events-none"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="hidden lg:block pointer-events-none absolute right-0 -top-[23px] w-6 h-6 text-white fill-current"
                      aria-hidden="true"
                    >
                      <path d="M24 0 L24 24 L0 24 A24 24 0 0 0 24 0 Z" />
                    </svg>
                    <svg
                      viewBox="0 0 24 24"
                      className="hidden lg:block pointer-events-none absolute right-0 -bottom-[23px] w-6 h-6 text-white fill-current"
                      aria-hidden="true"
                    >
                      <path d="M0 0 L24 0 L24 24 A24 24 0 0 0 0 0 Z" />
                    </svg>
                  </motion.div>
                )}
                <Icon className="w-4 h-4 shrink-0 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* 3. Tombol Keluar di Bagian Paling Bawah Sidebar */}
      <div className="pt-5 mt-6 pr-5 border-t border-white/15">
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[44px] px-4 rounded-xl bg-danger hover:bg-danger-hover text-white text-sm font-bold flex items-center justify-center gap-2 transition shadow-sm"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  const activeNavLabel =
    navItems.find((n) => n.id === activeTab)?.label || "Dashboard";

  return (
    <div className="h-dvh overflow-hidden bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] flex lg:p-3 lg:pl-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 h-full overflow-y-auto">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-72 max-w-[85vw] bg-primary h-full flex flex-col overflow-y-auto shadow-2xl"
            >
              {renderSidebarContent(() => setMobileDrawerOpen(false), true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Rounded Container */}
      <div className="flex-1 min-w-0 bg-nextgen-panel lg:rounded-[28px] flex flex-col overflow-hidden">
        <PanelSmoothScroll activeKey={activeTab}>
        {/* Top Bar inside Content Area */}
        <header className="relative z-30 h-16 bg-transparent px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden min-h-[40px] min-w-[40px] rounded-xl bg-white border border-border flex items-center justify-center text-ink hover:bg-bg-muted"
              aria-label="Buka menu sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Profil Wali Murid (klik untuk lihat profil & reset kata sandi) */}
          <button
            type="button"
            onClick={() => setProfileModalOpen(true)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-border bg-white hover:border-primary/50 hover:shadow-xs transition text-right cursor-pointer"
            title="Lihat Profil & Reset Kata Sandi"
          >
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-ink leading-tight">
                {session.name}
              </p>
              <p className="text-xs text-text-muted">Wali Murid</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary-soft text-primary flex items-center justify-center">
              <UserCircle2 className="w-6 h-6" />
            </div>
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-7 max-w-6xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="space-y-6"
            >
              {approvedClasses.length === 0 &&
                activeTab !== "payments" &&
                activeTab !== "classes" &&
                activeTab !== "student-data" ? (
                <PendingApprovalView
                  session={session}
                  enrollments={selectedChildEnrollments}
                  onRefresh={onRefresh}
                  onAddAnotherChild={onAddChild}
                  onLogout={onLogout}
                  embedded
                />
              ) : (
                <>
                  {/* TAB: DASHBOARD (Bento Grid seperti referensi, read-only tanpa tombol interaksi, warna biru-putih-oranye) */}
                  {activeTab === "dashboard" && selectedChild && (
                    <div className="space-y-5">
                      <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-ink">
                          Halo, {session.name}
                        </h1>
                        <p className="text-sm text-text-muted mt-0.5">
                          Pantau jadwal, kehadiran, dan status pembayaran untuk{" "}
                          <strong className="text-ink">
                            {selectedChild.student.fullName}
                          </strong>
                        </p>
                      </div>

                      {/* BENTO ROW 1: 3 Kolom (Jadwal & Kelas | 2x2 Metrik | Grafik Kehadiran) */}
                      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                        {/* Kolom Kiri: Pengingat Jadwal & Daftar Mini Kelas */}
                        <div className="xl:col-span-4 bg-white rounded-3xl border border-border p-5 shadow-xs flex flex-col justify-between gap-4">
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                                Jadwal Terdekat
                              </span>
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-accent-soft text-accent-strong">
                                <BellRing className="w-3 h-3" />
                                Pengingat
                              </span>
                            </div>
                            {approvedClasses.length > 0 ? (
                              <>
                                <p className="text-xl font-bold text-ink leading-snug">
                                  {approvedClasses[0].programTitle}
                                </p>
                                <p className="text-xs font-semibold text-primary mt-1">
                                  {approvedClasses[0].selectedSchedule}
                                </p>
                                <p className="text-xs text-text-muted mt-0.5">
                                  Pengajar:{" "}
                                  <strong className="text-ink">
                                    {getTeacherByProgramId(approvedClasses[0].programId)}
                                  </strong>
                                </p>
                              </>
                            ) : (
                              <p className="text-sm text-text-muted">
                                Belum ada jadwal kelas aktif.
                              </p>
                            )}
                          </div>

                          <div className="pt-3 border-t border-border space-y-2.5">
                            <p className="text-xs font-bold text-ink">
                              Ringkasan Kelas ({selectedChildEnrollments.length})
                            </p>
                            <div className="grid grid-cols-2 gap-2.5">
                              {selectedChildEnrollments.slice(0, 4).map((cls) => (
                                <div
                                  key={cls.id}
                                  className="p-3 rounded-2xl bg-bg-muted/70 border border-border space-y-1"
                                >
                                  <p className="text-xs font-bold text-ink truncate">
                                    {cls.programTitle}
                                  </p>
                                  <p className="text-[10px] text-text-muted truncate">
                                    {cls.programTag}
                                  </p>
                                  <span
                                    className={`inline-block text-[10px] font-bold ${cls.status === "approved"
                                      ? "text-success"
                                      : cls.status === "rejected"
                                        ? "text-danger"
                                        : "text-warning"
                                      }`}
                                  >
                                    {cls.status === "approved"
                                      ? "• Aktif"
                                      : cls.status === "rejected"
                                        ? "• Ditolak"
                                        : "• Menunggu Persetujuan"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Kolom Tengah: Grid 2x2 Metrik (Kartu 1 Oranye #E97828 seperti referensi) */}
                        <div className="xl:col-span-4 grid grid-cols-2 gap-4">
                          <div className="bg-accent-strong text-white rounded-3xl p-5 shadow-sm flex flex-col justify-between gap-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-white">
                                  Kelas Aktif
                                </p>
                                <p className="text-[11px] text-white/80 mt-0.5 truncate">
                                  Program berjalan
                                </p>
                              </div>
                              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                                <BookOpen className="w-4 h-4 text-white" />
                              </div>
                            </div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-poppins text-4xl font-bold leading-none tracking-tight tabular-nums">
                                {approvedClasses.length}
                              </span>
                              <span className="text-xs font-medium text-white/80">
                                kelas
                              </span>
                            </div>
                          </div>

                          <div className="bg-white rounded-3xl border border-border p-5 shadow-xs flex flex-col justify-between gap-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-ink">
                                  Kehadiran
                                </p>
                                <p className="text-[11px] text-success font-medium mt-0.5 truncate">
                                  {overallAttendanceSummary.hadir} sesi hadir
                                </p>
                              </div>
                              <div className="w-8 h-8 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                                <UserCheck className="w-4 h-4" />
                              </div>
                            </div>
                            <div className="flex items-baseline">
                              <span className="font-poppins text-4xl font-bold text-ink leading-none tracking-tight tabular-nums">
                                {overallAttendanceSummary.rate}%
                              </span>
                            </div>
                          </div>

                          <div className="bg-white rounded-3xl border border-border p-5 shadow-xs flex flex-col justify-between gap-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-ink">
                                  Total Sesi
                                </p>
                                <p className="text-[11px] text-text-muted mt-0.5 truncate">
                                  Total pertemuan
                                </p>
                              </div>
                              <div className="w-8 h-8 rounded-xl bg-accent-soft text-accent-strong flex items-center justify-center shrink-0">
                                <Calendar className="w-4 h-4" />
                              </div>
                            </div>
                            <div className="flex items-baseline gap-1.5">
                              <span className="font-poppins text-4xl font-bold text-ink leading-none tracking-tight tabular-nums">
                                {overallAttendanceSummary.total}
                              </span>
                              <span className="text-xs font-medium text-text-muted">
                                sesi
                              </span>
                            </div>
                          </div>

                          <div className="bg-white rounded-3xl border border-border p-5 shadow-xs flex flex-col justify-between gap-4">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-ink">
                                  Pembayaran
                                </p>
                                <p className="text-[11px] text-text-muted mt-0.5 truncate">
                                  Sudah diverifikasi
                                </p>
                              </div>
                              <div className="w-8 h-8 rounded-xl bg-primary-soft text-primary flex items-center justify-center shrink-0">
                                <Wallet className="w-4 h-4" />
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-poppins text-4xl font-bold text-ink leading-none tracking-tight tabular-nums">
                                {approvedClasses.length}
                              </span>
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-primary-soft text-primary">
                                ACC
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Kolom Kanan: Kalender Mini / Dot Matrix Kehadiran (Heatmap 8 Pertemuan + Ikon Filter Kelas) */}
                        <div className="xl:col-span-4 bg-white rounded-3xl border border-border p-5 shadow-xs flex flex-col justify-between gap-4">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h2 className="text-base font-bold text-ink">
                                Kalender Kehadiran
                              </h2>
                              <p className="text-xs text-text-muted truncate">
                                {activeCalendarClass
                                  ? activeCalendarClass.programTitle
                                  : "Peta status Pertemuan 1–8"}
                              </p>
                            </div>

                            {approvedClasses.length > 0 && (
                              <div className="relative shrink-0">
                                <button
                                  type="button"
                                  onClick={() => setCalendarFilterOpen((prev) => !prev)}
                                  aria-label="Filter kelas kalender kehadiran"
                                  title="Pilih kelas bimbel"
                                  className="w-8 h-8 rounded-xl border border-border bg-bg-muted/60 hover:bg-primary-soft hover:border-primary/40 text-ink hover:text-primary flex items-center justify-center transition"
                                >
                                  <Filter className="w-3.5 h-3.5" />
                                </button>

                                {calendarFilterOpen && (
                                  <>
                                    <div
                                      className="fixed inset-0 z-40"
                                      onClick={() => setCalendarFilterOpen(false)}
                                    />
                                    <div className="absolute right-0 top-full mt-1.5 w-52 z-50 p-1.5 rounded-2xl bg-white border border-border shadow-xl space-y-1">
                                      <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                                        Pilih Kelas Bimbel
                                      </p>
                                      {approvedClasses.map((cls) => {
                                        const isSel = activeCalendarClass?.id === cls.id;
                                        return (
                                          <button
                                            key={cls.id}
                                            type="button"
                                            onClick={() => {
                                              setCalendarClassId(cls.id);
                                              setCalendarFilterOpen(false);
                                            }}
                                            className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-semibold transition ${isSel
                                              ? "bg-primary-soft text-primary font-bold"
                                              : "text-ink hover:bg-bg-muted"
                                              }`}
                                          >
                                            {cls.programTitle}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  </>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-4 gap-2.5">
                            {dashboardMeetings.map(({ meetingNumber, record }) => {
                              const tileStyle = !record
                                ? "bg-bg-muted text-text-muted border border-border"
                                : record.status === "hadir"
                                  ? "bg-primary text-white"
                                  : record.status === "alpa"
                                    ? "bg-danger text-white"
                                    : "bg-accent-strong text-white";

                              const statusShort = !record
                                ? "Belum"
                                : record.status === "hadir"
                                  ? "Hadir"
                                  : record.status === "izin"
                                    ? "Izin"
                                    : record.status === "sakit"
                                      ? "Sakit"
                                      : "Alpa";

                              return (
                                <div
                                  key={meetingNumber}
                                  className={`p-2.5 rounded-2xl flex flex-col items-center justify-center text-center min-h-[68px] ${tileStyle}`}
                                >
                                  <span className="text-xs font-bold tabular-nums">
                                    P{meetingNumber}
                                  </span>
                                  <span className="text-[10px] opacity-90 mt-0.5">
                                    {statusShort}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          <div className="pt-3 border-t border-border flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-text-muted">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                              Hadir
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-accent-strong" />
                              Izin/Sakit
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-danger" />
                              Alpa
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-border" />
                              Belum Ada
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* BENTO ROW 2: 2 Kolom Asimetris (Kiri: Progress + Kelas Bimbel | Kanan: Tabel Status Pembayaran) */}
                      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                        {/* Kolom Kiri (4 cols): Progress Kehadiran + Kelas Bimbel yang Diikuti */}
                        <div className="xl:col-span-4 space-y-5">
                          <div className="bg-white rounded-3xl border border-border p-5 shadow-xs space-y-3">
                            <div className="flex items-center justify-between">
                              <h2 className="text-sm font-bold text-ink">
                                Capaian Kehadiran Bulan Ini
                              </h2>
                              <span className="text-xs font-bold text-accent-strong tabular-nums">
                                {overallAttendanceSummary.rate}%
                              </span>
                            </div>
                            <div className="h-3 w-full rounded-full bg-bg-muted overflow-hidden">
                              <div
                                className="h-full rounded-full bg-accent-strong transition-all"
                                style={{ width: `${overallAttendanceSummary.rate}%` }}
                              />
                            </div>
                            <div className="flex items-center justify-between text-xs text-text-muted tabular-nums">
                              <span>
                                <strong className="text-ink">
                                  {overallAttendanceSummary.hadir} sesi
                                </strong>{" "}
                                hadir
                              </span>
                              <span>dari {overallAttendanceSummary.total} sesi tercatat</span>
                            </div>
                          </div>

                          <div className="bg-white rounded-3xl border border-border p-5 shadow-xs space-y-3">
                            <div>
                              <h2 className="text-base font-bold text-ink">
                                Kelas Bimbel yang Diikuti
                              </h2>
                              <p className="text-xs text-text-muted">
                                Program aktif & menunggu verifikasi
                              </p>
                            </div>
                            <div className="space-y-2.5">
                              {selectedChildEnrollments.map((cls) => (
                                <div
                                  key={cls.id}
                                  className="p-3.5 rounded-2xl bg-bg-muted/70 border border-border flex items-start justify-between gap-2"
                                >
                                  <div className="min-w-0">
                                    <p className="text-sm font-bold text-ink truncate">
                                      {cls.programTitle}
                                    </p>
                                    <p className="text-[11px] text-text-muted truncate">
                                      {cls.selectedSchedule}
                                    </p>
                                    <p className="text-[11px] text-text-muted">
                                      {getTeacherByProgramId(cls.programId)}
                                    </p>
                                  </div>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${cls.status === "approved"
                                      ? "bg-success-soft text-success"
                                      : cls.status === "rejected"
                                        ? "bg-danger-soft text-danger"
                                        : "bg-warning-soft text-warning"
                                      }`}
                                  >
                                    {cls.status === "approved"
                                      ? "Aktif"
                                      : cls.status === "rejected"
                                        ? "Ditolak"
                                        : "Menunggu Persetujuan"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Kolom Kanan (8 cols): Status Pembayaran Semuanya (Tabel seperti Recent Activities Finexy, read-only) */}
                        <div className="xl:col-span-8 bg-white rounded-3xl border border-border p-5 shadow-xs space-y-4">
                          <div>
                            <h2 className="text-base font-bold text-ink">
                              Status Pembayaran
                            </h2>
                            <p className="text-xs text-text-muted">
                              Seluruh status verifikasi pembayaran pendaftaran bimbel
                            </p>
                          </div>

                          {/* Desktop Table */}
                          <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="bg-bg-muted text-[11px] font-bold uppercase tracking-wider text-text-muted">
                                  <th className="py-3 px-3.5 rounded-l-xl">ID</th>
                                  <th className="py-3 px-3.5">Siswa & Program</th>
                                  <th className="py-3 px-3.5">Metode</th>
                                  <th className="py-3 px-3.5">Nominal</th>
                                  <th className="py-3 px-3.5">Status</th>
                                  <th className="py-3 px-3.5 rounded-r-xl">Tanggal</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border text-sm">
                                {enrollments.map((item) => (
                                  <tr key={item.id}>
                                    <td className="py-3.5 px-3.5 text-xs font-bold text-text-muted tabular-nums whitespace-nowrap">
                                      {item.payment.id}
                                    </td>
                                    <td className="py-3.5 px-3.5">
                                      <p className="font-bold text-ink text-xs">
                                        {item.student.fullName}
                                      </p>
                                      <p className="text-[11px] text-text-muted">
                                        {item.programTitle}
                                      </p>
                                    </td>
                                    <td className="py-3.5 px-3.5 text-xs text-ink whitespace-nowrap">
                                      {METHOD_LABELS[item.payment.method]}
                                    </td>
                                    <td className="py-3.5 px-3.5 text-xs font-bold text-ink tabular-nums whitespace-nowrap">
                                      {formatRupiah(item.payment.amount)}
                                    </td>
                                    <td className="py-3.5 px-3.5 whitespace-nowrap">
                                      <span
                                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${item.status === "approved"
                                          ? "bg-success-soft text-success"
                                          : item.status === "rejected"
                                            ? "bg-danger-soft text-danger"
                                            : "bg-warning-soft text-warning"
                                          }`}
                                      >
                                        {item.status === "approved"
                                          ? "Terverifikasi (ACC)"
                                          : item.status === "rejected"
                                            ? "Ditolak"
                                            : "Menunggu Persetujuan"}
                                      </span>
                                    </td>
                                    <td className="py-3.5 px-3.5 text-xs text-text-muted tabular-nums whitespace-nowrap">
                                      {new Date(item.payment.submittedAt).toLocaleDateString(
                                        "id-ID"
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* Mobile Cards */}
                          <div className="md:hidden space-y-3">
                            {enrollments.map((item) => renderPaymentCard(item, true))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB: KELAS BIMBEL (Daftar Kelas + Presensi 8 Pertemuan per Kelas di dalamnya) */}
                  {activeTab === "classes" && selectedChild && (
                    <div className="space-y-6">
                      {activeAttendanceClass ? (
                        /* Tampilan Presensi Per Kelas (8 Pertemuan) */
                        <div className="space-y-6">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setAttendanceClassId(null)}
                              aria-label="Kembali ke Kelas Bimbel"
                              className="min-h-[40px] min-w-[40px] rounded-xl border border-border bg-white hover:bg-bg-muted text-ink inline-flex items-center justify-center transition"
                            >
                              <ArrowLeft className="w-5 h-5" />
                            </button>
                            <div>
                              <h1 className="text-xl sm:text-2xl font-bold text-ink">
                                Presensi - {activeAttendanceClass.programTitle}
                              </h1>
                              <p className="text-xs text-text-muted">
                                Siswa: <strong>{selectedChild.student.fullName}</strong> •
                                Pengajar:{" "}
                                <strong>
                                  {getTeacherByProgramId(activeAttendanceClass.programId)}
                                </strong>
                              </p>
                            </div>
                          </div>

                          {/* Ringkasan Hadir / Izin / Sakit / Alpa */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {(
                              ["hadir", "izin", "sakit", "alpa"] as AttendanceStatus[]
                            ).map((st) => {
                              const badge = ATTENDANCE_BADGE[st];
                              const Icon = badge.icon;
                              return (
                                <div
                                  key={st}
                                  className="bg-white rounded-2xl border border-border p-4 flex items-center gap-3"
                                >
                                  <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${badge.classes}`}
                                  >
                                    <Icon className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <p className="text-xl font-bold text-ink tabular-nums">
                                      {classAttendanceSummary[st]}
                                    </p>
                                    <p className="text-xs text-text-muted">{badge.label}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* Grid 8 Pertemuan */}
                          {classAttendanceRecords.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-border p-10 text-center">
                              <CalendarCheck className="w-10 h-10 text-text-muted mx-auto mb-3 opacity-60" />
                              <p className="text-base font-bold text-ink">
                                Riwayat kehadiran belum tersedia
                              </p>
                              <p className="text-sm text-text-muted mt-1">
                                Data presensi pertemuan 1–8 akan muncul setelah pengajar
                                mengisi absensi kelas ini.
                              </p>
                            </div>
                          ) : (
                            <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-base font-bold text-ink">
                                  Daftar Pertemuan (1 Bulan / 8 Pertemuan)
                                </h2>
                                <span className="text-xs text-text-muted">
                                  Klik kartu pertemuan untuk lihat detail & foto dokumentasi
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                {eightMeetings.map(({ meetingNumber, record }) => {
                                  if (!record) {
                                    return (
                                      <div
                                        key={meetingNumber}
                                        className="p-4 rounded-2xl border border-dashed border-border bg-bg-muted/40 flex flex-col justify-between min-h-[124px]"
                                      >
                                        <div className="flex items-center justify-between">
                                          <span className="text-xs font-bold text-text-muted">
                                            Pertemuan {meetingNumber}
                                          </span>
                                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-bg-muted text-text-muted">
                                            Belum Diisi
                                          </span>
                                        </div>
                                        <p className="text-xs text-text-muted mt-4">
                                          Menunggu jadwal pertemuan
                                        </p>
                                      </div>
                                    );
                                  }

                                  const badge = ATTENDANCE_BADGE[record.status];
                                  const Icon = badge.icon;

                                  return (
                                    <button
                                      key={meetingNumber}
                                      type="button"
                                      onClick={() => setSelectedMeeting(record)}
                                      className={`p-4 rounded-2xl border text-left transition hover:shadow-md flex flex-col justify-between min-h-[124px] bg-white ${badge.border}`}
                                    >
                                      <div className="flex items-center justify-between gap-2 w-full">
                                        <span className="text-xs font-bold text-ink">
                                          Pertemuan {meetingNumber}
                                        </span>
                                        <span
                                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${badge.classes}`}
                                        >
                                          <Icon className="w-3 h-3" />
                                          {badge.label}
                                        </span>
                                      </div>

                                      <div className="mt-2">
                                        <p className="text-xs font-semibold text-ink line-clamp-2">
                                          {record.topic}
                                        </p>
                                      </div>

                                      <div className="mt-3 pt-2 border-t border-border w-full flex items-center justify-between text-[11px] text-text-muted">
                                        <span className="tabular-nums">
                                          {record.sessionDate}
                                        </span>
                                        {record.photoUrl && (
                                          <span className="inline-flex items-center gap-1 text-primary font-semibold">
                                            <ImageIcon className="w-3.5 h-3.5" />
                                            Foto
                                          </span>
                                        )}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        /* Daftar Kelas Bimbel yang Diikuti */
                        <>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <h1 className="text-2xl font-bold text-ink">Kelas Bimbel</h1>
                              <p className="text-sm text-text-muted">
                                Daftar kelas bimbel yang diikuti oleh{" "}
                                <strong className="text-ink">
                                  {selectedChild.student.fullName}
                                </strong>{" "}
                                ({selectedChildEnrollments.length} kelas)
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() => onAddClassForChild(selectedChild)}
                              className="min-h-[42px] px-4 rounded-xl bg-accent-strong hover:bg-accent-hover text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition shadow-sm w-fit"
                            >
                              <Plus className="w-4 h-4" />
                              Tambah Kelas Bimbel
                            </button>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {selectedChildEnrollments.map((cls) => {
                              const clsTeacher = getTeacherByProgramId(cls.programId);
                              const clsAttendanceCount =
                                cls.status === "approved"
                                  ? getAttendanceForEnrollment(cls.id, cls.programTitle).length
                                  : 0;
                              return (
                                <article
                                  key={cls.id}
                                  className="bg-white rounded-xl border border-slate-200/90 border-l-[3px] border-l-slate-400/80 p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-4 hover:shadow-md transition"
                                >
                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                                          cls.status === "approved"
                                            ? "bg-slate-100 text-slate-600"
                                            : cls.status === "rejected"
                                              ? "bg-danger-soft text-danger"
                                              : "bg-warning-soft text-warning"
                                        }`}
                                      >
                                        {cls.status === "approved"
                                          ? "Aktif"
                                          : cls.status === "rejected"
                                            ? "Ditolak"
                                            : "Menunggu Persetujuan"}
                                      </span>
                                      <span className="text-[11px] font-semibold text-slate-500">
                                        {cls.status === "approved"
                                          ? `${clsAttendanceCount}/8 SESI`
                                          : "VERIFIKASI"}
                                      </span>
                                    </div>

                                    <div>
                                      <h2 className="text-[15px] font-bold text-ink leading-snug">
                                        {cls.programTitle}
                                      </h2>
                                      <p className="text-xs font-bold text-accent-strong mt-0.5">
                                        {cls.programTag}
                                      </p>
                                      <p className="text-[11px] text-slate-400 mt-1">
                                        Ruang Kelas NextGen
                                      </p>
                                    </div>

                                    <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                                      <p className="flex items-start gap-2">
                                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                        <span>{cls.selectedSchedule}</span>
                                      </p>
                                      <p className="flex items-center gap-2">
                                        <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span>{clsTeacher}</span>
                                      </p>
                                    </div>
                                  </div>

                                  {cls.status === "approved" ? (
                                    <button
                                      type="button"
                                      onClick={() => setAttendanceClassId(cls.id)}
                                      className="w-full min-h-[38px] px-4 rounded-lg bg-accent-strong hover:bg-accent-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-1 transition shadow-xs cursor-pointer"
                                    >
                                      <span>Lihat Detail</span>
                                      <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                  ) : cls.status === "rejected" ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setReuploadTarget(cls);
                                        setReuploadDataUrl("");
                                        setReuploadFileName("");
                                        setReuploadNotes("");
                                        setReuploadError("");
                                      }}
                                      className="w-full min-h-[38px] px-4 rounded-lg bg-danger hover:bg-danger-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                                    >
                                      <Upload className="w-3.5 h-3.5" />
                                      Upload Ulang Bukti
                                    </button>
                                  ) : (
                                    <div className="w-full min-h-[38px] px-4 rounded-lg bg-warning-soft text-warning text-xs font-semibold flex items-center justify-center">
                                      Menunggu Akses Admin
                                    </div>
                                  )}
                                </article>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* TAB: JADWAL BIMBEL (kalender jadwal kelas anak, read-only) */}
                  {activeTab === "schedule" && selectedChild && (
                    <ParentScheduleCalendar
                      key={selectedChildKey}
                      classes={approvedClasses}
                      studentName={selectedChild.student.fullName}
                    />
                  )}

                  {/* TAB: DATA SISWA (Edit Data Anak & Wali di Sidebar) */}
                  {activeTab === "student-data" &&
                    selectedChild &&
                    currentStudentForm &&
                    currentGuardianForm && (
                      <div className="space-y-6">
                        <div>
                          <h1 className="text-2xl font-bold text-ink">Data Siswa & Wali</h1>
                          <p className="text-sm text-text-muted">
                            Perbarui data diri{" "}
                            <strong className="text-ink">
                              {selectedChild.student.fullName}
                            </strong>{" "}
                            atau data wali murid jika ada kesalahan penulisan.
                          </p>
                        </div>

                        <form
                          onSubmit={handleSaveDataSiswa}
                          className="bg-white rounded-2xl border border-border p-6 shadow-xs space-y-6"
                        >
                          <div>
                            <h2 className="text-base font-bold text-ink mb-4">
                              1. Data Diri Anak
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold text-ink mb-1.5">
                                  Nama Lengkap Anak <span className="text-danger">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={currentStudentForm.fullName}
                                  onChange={(e) => {
                                    setEditChildKey(selectedChildKey);
                                    setEditGuardian(currentGuardianForm);
                                    setEditStudent({
                                      ...currentStudentForm,
                                      fullName: e.target.value,
                                    });
                                  }}
                                  className="w-full min-h-[44px] px-4 rounded-xl border border-border text-sm outline-none focus:border-primary"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-ink mb-1.5">
                                  Jenjang <span className="text-danger">*</span>
                                </label>
                                <select
                                  value={currentStudentForm.level}
                                  onChange={(e) => {
                                    setEditChildKey(selectedChildKey);
                                    setEditGuardian(currentGuardianForm);
                                    setEditStudent({
                                      ...currentStudentForm,
                                      level: e.target.value as EducationLevel,
                                    });
                                  }}
                                  className="w-full min-h-[44px] px-4 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary"
                                >
                                  {(
                                    ["Preschool", "TK", "SD", "SMP", "SMA"] as EducationLevel[]
                                  ).map((lvl) => (
                                    <option key={lvl} value={lvl}>
                                      {lvl}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-ink mb-1.5">
                                  Kelas / Usia <span className="text-danger">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={currentStudentForm.schoolGrade}
                                  onChange={(e) => {
                                    setEditChildKey(selectedChildKey);
                                    setEditGuardian(currentGuardianForm);
                                    setEditStudent({
                                      ...currentStudentForm,
                                      schoolGrade: e.target.value,
                                    });
                                  }}
                                  className="w-full min-h-[44px] px-4 rounded-xl border border-border text-sm outline-none focus:border-primary"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-ink mb-1.5">
                                  Tanggal Lahir
                                </label>
                                <input
                                  type="date"
                                  value={currentStudentForm.birthDate}
                                  onClick={(e) => {
                                    try {
                                      e.currentTarget.showPicker?.();
                                    } catch {
                                      // Abaikan jika browser tidak mendukung showPicker()
                                    }
                                  }}
                                  onChange={(e) => {
                                    setEditChildKey(selectedChildKey);
                                    setEditGuardian(currentGuardianForm);
                                    setEditStudent({
                                      ...currentStudentForm,
                                      birthDate: e.target.value,
                                    });
                                  }}
                                  className="w-full min-h-[44px] px-4 rounded-xl border border-border text-sm outline-none focus:border-primary cursor-pointer"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-ink mb-1.5">
                                  Asal Sekolah <span className="text-danger">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={currentStudentForm.schoolName}
                                  onChange={(e) => {
                                    setEditChildKey(selectedChildKey);
                                    setEditGuardian(currentGuardianForm);
                                    setEditStudent({
                                      ...currentStudentForm,
                                      schoolName: e.target.value,
                                    });
                                  }}
                                  className="w-full min-h-[44px] px-4 rounded-xl border border-border text-sm outline-none focus:border-primary"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-border">
                            <h2 className="text-base font-bold text-ink mb-4">
                              2. Data Diri Wali / Orang Tua
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              <div>
                                <label className="block text-xs font-semibold text-ink mb-1.5">
                                  Nama Lengkap Wali <span className="text-danger">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={currentGuardianForm.fullName}
                                  onChange={(e) => {
                                    setEditChildKey(selectedChildKey);
                                    setEditStudent(currentStudentForm);
                                    setEditGuardian({
                                      ...currentGuardianForm,
                                      fullName: e.target.value,
                                    });
                                  }}
                                  className="w-full min-h-[44px] px-4 rounded-xl border border-border text-sm outline-none focus:border-primary"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-ink mb-1.5">
                                  Nomor WhatsApp <span className="text-danger">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={currentGuardianForm.phone}
                                  onChange={(e) => {
                                    setEditChildKey(selectedChildKey);
                                    setEditStudent(currentStudentForm);
                                    setEditGuardian({
                                      ...currentGuardianForm,
                                      phone: e.target.value,
                                    });
                                  }}
                                  className="w-full min-h-[44px] px-4 rounded-xl border border-border text-sm outline-none focus:border-primary"
                                />
                              </div>

                              <div className="sm:col-span-2">
                                <label className="block text-xs font-semibold text-ink mb-1.5">
                                  Alamat Lengkap <span className="text-danger">*</span>
                                </label>
                                <textarea
                                  rows={2}
                                  value={currentGuardianForm.address}
                                  onChange={(e) => {
                                    setEditChildKey(selectedChildKey);
                                    setEditStudent(currentStudentForm);
                                    setEditGuardian({
                                      ...currentGuardianForm,
                                      address: e.target.value,
                                    });
                                  }}
                                  className="w-full p-3.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
                                />
                              </div>
                            </div>
                          </div>

                          {dataSiswaMsg && (
                            <div
                              className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${dataSiswaMsg.type === "success"
                                ? "bg-success-soft text-success"
                                : "bg-danger-soft text-danger"
                                }`}
                            >
                              {dataSiswaMsg.type === "success" ? (
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                              ) : (
                                <AlertCircle className="w-4 h-4 shrink-0" />
                              )}
                              <span>{dataSiswaMsg.text}</span>
                            </div>
                          )}

                          <div className="flex justify-end">
                            <button
                              type="submit"
                              className="min-h-[44px] px-6 rounded-xl bg-primary hover:bg-primary-hover text-white text-sm font-bold transition shadow-sm"
                            >
                              Simpan Data Siswa
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                  {/* TAB: STATUS PEMBAYARAN */}
                  {activeTab === "payments" && (
                    <div className="space-y-6">
                      <div>
                        <h1 className="text-2xl font-bold text-ink">Status Pembayaran</h1>
                        <p className="text-sm text-text-muted">
                          Riwayat pembayaran dan verifikasi admin untuk semua pendaftaran anak
                          Anda.
                        </p>
                      </div>

                      <div className="space-y-4">
                        {enrollments.map((item) => renderPaymentCard(item))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
        </PanelSmoothScroll>
      </div>

      {/* Modal Detail Pertemuan & Foto Dokumentasi Sesi */}
      {selectedMeeting && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setSelectedMeeting(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <span className="text-xs font-bold text-primary uppercase tracking-wider">
                  Pertemuan {selectedMeeting.meetingNumber}
                </span>
                <h3 className="text-lg font-bold text-ink">{selectedMeeting.topic}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMeeting(null)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-text-muted tabular-nums">
                {selectedMeeting.sessionDate} • {selectedMeeting.startTime} -{" "}
                {selectedMeeting.endTime}
              </span>
              {(() => {
                const badge = ATTENDANCE_BADGE[selectedMeeting.status];
                const Icon = badge.icon;
                return (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${badge.classes}`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {badge.label}
                  </span>
                );
              })()}
            </div>

            {selectedMeeting.note && (
              <div className="p-3.5 rounded-xl bg-bg-muted border border-border text-sm text-ink">
                <p className="text-xs font-bold text-text-muted mb-1">
                  Catatan Pengajar
                </p>
                <p>{selectedMeeting.note}</p>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-xs font-bold text-text-muted uppercase tracking-wider">
                Foto Dokumentasi Sesi (Opsional)
              </p>
              {selectedMeeting.photoUrl ? (
                <img
                  src={selectedMeeting.photoUrl}
                  alt={`Dokumentasi Pertemuan ${selectedMeeting.meetingNumber}`}
                  className="w-full rounded-xl border border-border bg-bg-muted object-contain"
                />
              ) : (
                <div className="p-6 rounded-xl border border-dashed border-border bg-bg-muted/50 text-center text-xs text-text-muted">
                  Tidak ada foto dokumentasi yang diunggah pengajar untuk pertemuan ini.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Upload Ulang Bukti Pembayaran (jika ditolak admin) */}
      {reuploadTarget && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setReuploadTarget(null)}
        >
          <form
            onSubmit={handleSubmitReupload}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div>
                <h3 className="text-base font-bold text-ink">
                  Upload Ulang Bukti Pembayaran
                </h3>
                <p className="text-xs text-text-muted">
                  {reuploadTarget.student.fullName} - {reuploadTarget.programTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReuploadTarget(null)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!reuploadDataUrl ? (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-primary rounded-2xl p-6 cursor-pointer bg-bg-muted/40 transition">
                <Upload className="w-7 h-7 text-primary mb-2" />
                <span className="text-xs font-semibold text-ink">
                  Pilih foto bukti pembayaran baru
                </span>
                <span className="text-[11px] text-text-muted mt-0.5">
                  JPG / PNG / WebP • Maks 2 MB
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleReuploadFileChange}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="p-3 rounded-xl border border-border bg-bg-muted/40 flex items-center gap-3">
                <img
                  src={reuploadDataUrl}
                  alt="Pratinjau bukti baru"
                  className="w-16 h-16 rounded-lg object-cover border border-border bg-white"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-ink truncate">
                    {reuploadFileName}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setReuploadDataUrl("");
                      setReuploadFileName("");
                    }}
                    className="text-[11px] font-semibold text-danger hover:underline mt-0.5"
                  >
                    Ganti Foto
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Catatan (Opsional)
              </label>
              <input
                type="text"
                value={reuploadNotes}
                onChange={(e) => setReuploadNotes(e.target.value)}
                placeholder="Contoh: Foto bukti transfer terbaru lebih jelas"
                className="w-full min-h-[40px] px-3.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
              />
            </div>

            {reuploadError && (
              <p className="text-xs font-semibold text-danger flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                {reuploadError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setReuploadTarget(null)}
                className="min-h-[40px] px-4 rounded-xl border border-border text-xs font-semibold text-ink"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-accent-strong text-white text-xs font-bold"
              >
                Kirim Ulang ke Admin
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Pratinjau Bukti Pembayaran */}
      {previewProof && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setPreviewProof(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">
                Bukti Pembayaran - {previewProof.payment.id}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {previewProof.payment.proofDataUrl ? (
              <img
                src={previewProof.payment.proofDataUrl}
                alt="Bukti pembayaran"
                className="w-full max-h-80 object-contain rounded-xl border border-border bg-bg-muted"
              />
            ) : (
              <div className="p-8 rounded-xl border border-border bg-bg-muted text-center text-sm text-text-muted">
                File demo: <strong>{previewProof.payment.proofFileName}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Profil Wali Murid (Ikon Orang + Info Akun + Reset Kata Sandi) */}
      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setProfileModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="text-lg font-bold text-ink">Profil Akun Orang Tua</h3>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Info Utama dengan Ikon Orang */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <UserCircle2 className="w-10 h-10" />
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-ink truncate">{session.name}</p>
                <p className="text-xs text-text-muted truncate">{session.email}</p>
                <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary-soft text-primary">
                  Wali Murid / Orang Tua
                </span>
              </div>
            </div>

            {/* Reset Kata Sandi */}
            <form
              onSubmit={handleResetPassword}
              className="pt-4 border-t border-border space-y-4"
            >
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-primary" />
                <h4 className="text-sm font-bold text-ink">Reset Kata Sandi</h4>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink mb-1">
                  Kata Sandi Saat Ini <span className="text-danger">*</span>
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan kata sandi lama"
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Kata Sandi Baru <span className="text-danger">*</span>
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    Konfirmasi Sandi Baru <span className="text-danger">*</span>
                  </label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              {passwordMsg && (
                <div
                  className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${passwordMsg.type === "success"
                    ? "bg-success-soft text-success"
                    : "bg-danger-soft text-danger"
                    }`}
                >
                  {passwordMsg.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{passwordMsg.text}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="min-h-[40px] px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold"
                >
                  Simpan Kata Sandi Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
