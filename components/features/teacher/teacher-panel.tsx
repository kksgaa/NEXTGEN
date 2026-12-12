"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Info,
  KeyRound,
  LogOut,
  Menu,
  Plus,
  RefreshCw,
  Search,
  Thermometer,
  Upload,
  User,
  UserCircle2,
  Users,
  X,
  XCircle,
} from "lucide-react";
import {
  BIMBEL_PROGRAMS,
  getAllAttendanceRecords,
  getAttendanceForEnrollment,
  getTeacherAttendanceRecords,
  getTeacherByProgramId,
  resetUserPassword,
  upsertSessionAttendance,
  upsertTeacherAttendanceRecord,
  type AttendanceRecord,
  type AttendanceStatus,
  type ParentEnrollment,
  type SessionUser,
  type TeacherAttendanceRecord,
} from "@/lib/parent-store";

interface TeacherPanelProps {
  session: SessionUser;
  enrollments: ParentEnrollment[];
  onRefresh: () => void;
  onLogout: () => void;
}

type TeacherTab = "calendar" | "classes" | "attendance";

interface TeacherClassGroup {
  key: string;
  programId: string;
  programTitle: string;
  programTag: string;
  schedule: string;
  teacherName: string;
  students: ParentEnrollment[];
}

interface SessionDraft {
  meetingNumber: number;
  sessionDate: string;
  startTime: string;
  endTime: string;
  topic: string;
  isNew: boolean;
}

const STATUS_OPTIONS: {
  id: AttendanceStatus;
  label: string;
  activeClass: string;
  icon: typeof Check;
}[] = [
    {
      id: "hadir",
      label: "Hadir",
      activeClass: "bg-success-soft text-success border-success/50 ring-1 ring-success/20",
      icon: Check,
    },
    {
      id: "izin",
      label: "Izin",
      activeClass: "bg-warning-soft text-warning border-warning/50 ring-1 ring-warning/20",
      icon: FileText,
    },
    {
      id: "sakit",
      label: "Sakit",
      activeClass: "bg-info-soft text-info border-info/50 ring-1 ring-info/20",
      icon: Thermometer,
    },
    {
      id: "alpa",
      label: "Alpa",
      activeClass: "bg-danger-soft text-danger border-danger/50 ring-1 ring-danger/20",
      icon: X,
    },
  ];

function formatIndoDate(dateStr: string): string {
  if (!dateStr) return "-";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getScheduleDays(schedule: string): number[] {
  const s = schedule.toLowerCase();
  const days: number[] = [];
  if (s.includes("minggu")) days.push(0);
  if (s.includes("senin")) days.push(1);
  if (s.includes("selasa")) days.push(2);
  if (s.includes("rabu")) days.push(3);
  if (s.includes("kamis")) days.push(4);
  if (s.includes("jumat")) days.push(5);
  if (s.includes("sabtu")) days.push(6);
  if (days.length > 0) return days;
  if (s.includes("malam")) return [2, 4];
  return [1, 3, 5];
}

function extractTimeLabel(schedule: string): string {
  const match = schedule.match(/\(([^)]+)\)/);
  if (!match) return schedule;
  return match[1].replace(" WITA", "");
}

function getProgramBadgeClass(programId: string): string {
  switch (programId) {
    case "kelas-coding":
      return "bg-purple text-white";
    case "kelas-calistung":
      return "bg-accent-strong text-white";
    case "kelas-inggris":
      return "bg-success text-white";
    case "pengembangan-karir":
      return "bg-info text-white";
    default:
      return "bg-primary text-white";
  }
}

interface MultiDayCalendarEvent {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  programId: string;
}

const MULTI_DAY_EVENTS: MultiDayCalendarEvent[] = [];

function getProgramSoftPillClass(programId: string): string {
  switch (programId) {
    case "kelas-coding":
      return "bg-purple-soft border-l-[3px] border-l-purple";
    case "kelas-calistung":
      return "bg-accent-soft border-l-[3px] border-l-accent-strong";
    case "kelas-inggris":
      return "bg-success-soft border-l-[3px] border-l-success";
    case "pengembangan-karir":
      return "bg-info-soft border-l-[3px] border-l-info";
    default:
      return "bg-primary-soft border-l-[3px] border-l-primary";
  }
}

export function TeacherPanel({
  session,
  enrollments,
  onRefresh,
  onLogout,
}: TeacherPanelProps) {
  const [activeTab, setActiveTab] = useState<TeacherTab>("calendar");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [calendarDate, setCalendarDate] = useState<Date>(() => new Date());
  const [calendarView, setCalendarView] = useState<"day" | "week" | "month">("month");
  const [detailClassKey, setDetailClassKey] = useState<string | null>(null);
  const [classDetailTab, setClassDetailTab] = useState<"students" | "attendance">("students");
  const [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [selectedDayEventsModal, setSelectedDayEventsModal] = useState<{
    dateIso: string;
    classes: TeacherClassGroup[];
  } | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // State pop-up presensi per sel (Siswa × Pertemuan 1–8 di tab Presensi Kelas Mengajar)
  const [cellModal, setCellModal] = useState<{
    cls: TeacherClassGroup;
    student: ParentEnrollment;
    meetingNumber: number;
    existing?: AttendanceRecord;
  } | null>(null);
  const [cellStatus, setCellStatus] = useState<AttendanceStatus | "">("");
  const [cellDate, setCellDate] = useState("");
  const [cellStartTime, setCellStartTime] = useState("16:00");
  const [cellEndTime, setCellEndTime] = useState("17:00");
  const [cellTopic, setCellTopic] = useState("");
  const [cellNote, setCellNote] = useState("");
  const [cellPhotoUrl, setCellPhotoUrl] = useState("");
  const [cellPhotoError, setCellPhotoError] = useState("");
  const [cellFormError, setCellFormError] = useState("");

  // State pop-up presensi pengajar sendiri (Kelas Mengajar × Pertemuan 1–8)
  const [teacherCellModal, setTeacherCellModal] = useState<{
    cls: TeacherClassGroup;
    meetingNumber: number;
    existing?: TeacherAttendanceRecord;
  } | null>(null);
  const [tCellStatus, setTCellStatus] = useState<AttendanceStatus | "">("");
  const [tCellDate, setTCellDate] = useState("");
  const [tCellNote, setTCellNote] = useState("");
  const [tCellPhotoUrl, setTCellPhotoUrl] = useState("");
  const [tCellPhotoError, setTCellPhotoError] = useState("");
  const [tCellFormError, setTCellFormError] = useState("");
  const [selectedCalendarEvent, setSelectedCalendarEvent] = useState<{
    cls: TeacherClassGroup;
    dateIso: string;
  } | null>(null);

  const classGroups = useMemo<TeacherClassGroup[]>(() => {
    const approved = enrollments.filter((e) => e.status === "approved");
    const map = new Map<string, TeacherClassGroup>();

    for (const item of approved) {
      const key = `${item.programId}__${item.selectedSchedule}`;
      const existing = map.get(key);
      if (existing) {
        existing.students.push(item);
      } else {
        map.set(key, {
          key,
          programId: item.programId,
          programTitle: item.programTitle,
          programTag: item.programTag,
          schedule: item.selectedSchedule,
          teacherName: getTeacherByProgramId(item.programId),
          students: [item],
        });
      }
    }

    return Array.from(map.values());
  }, [enrollments]);

  const filteredClasses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return classGroups;
    return classGroups.filter(
      (c) =>
        c.programTitle.toLowerCase().includes(q) ||
        c.schedule.toLowerCase().includes(q) ||
        c.teacherName.toLowerCase().includes(q) ||
        c.students.some((s) => s.student.fullName.toLowerCase().includes(q))
    );
  }, [classGroups, searchQuery]);

  const [selectedClassKey, setSelectedClassKey] = useState<string>("");
  const activeClass = useMemo(
    () =>
      classGroups.find((c) => c.key === selectedClassKey) ||
      classGroups[0] ||
      null,
    [classGroups, selectedClassKey]
  );

  const classSessions = useMemo(() => {
    if (!activeClass) return [];
    const sessionMap = new Map<
      number,
      {
        meetingNumber: number;
        sessionDate: string;
        startTime: string;
        endTime: string;
        topic: string;
        photoUrl?: string;
        recordsByEnrollment: Record<string, AttendanceRecord>;
      }
    >();

    for (const st of activeClass.students) {
      const recs = getAttendanceForEnrollment(st.id, st.programTitle);
      for (const rec of recs) {
        const current = sessionMap.get(rec.meetingNumber);
        if (current) {
          current.recordsByEnrollment[st.id] = rec;
          if (!current.photoUrl && rec.photoUrl) {
            current.photoUrl = rec.photoUrl;
          }
        } else {
          sessionMap.set(rec.meetingNumber, {
            meetingNumber: rec.meetingNumber,
            sessionDate: rec.sessionDate,
            startTime: rec.startTime,
            endTime: rec.endTime,
            topic: rec.topic,
            photoUrl: rec.photoUrl,
            recordsByEnrollment: { [st.id]: rec },
          });
        }
      }
    }

    return Array.from(sessionMap.values()).sort(
      (a, b) => a.meetingNumber - b.meetingNumber
    );
  }, [activeClass]);

  const [sessionDraft, setSessionDraft] = useState<SessionDraft | null>(null);
  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus | undefined>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [sessionPhotoUrl, setSessionPhotoUrl] = useState<string>("");
  const [photoError, setPhotoError] = useState<string>("");
  const [formError, setFormError] = useState<string>("");
  const [toastMessage, setToastMessage] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const summaryStats = useMemo(() => {
    const totalStudents = classGroups.reduce((acc, c) => acc + c.students.length, 0);
    let totalSessions = 0;
    let totalRecords = 0;
    let hadir = 0;
    let izin = 0;
    let sakit = 0;
    let alpa = 0;

    for (const c of classGroups) {
      const uniqueMeetings = new Set<number>();
      for (const st of c.students) {
        const recs = getAttendanceForEnrollment(st.id, st.programTitle);
        for (const r of recs) {
          uniqueMeetings.add(r.meetingNumber);
          totalRecords += 1;
          if (r.status === "hadir") hadir += 1;
          else if (r.status === "izin") izin += 1;
          else if (r.status === "sakit") sakit += 1;
          else if (r.status === "alpa") alpa += 1;
        }
      }
      totalSessions += uniqueMeetings.size;
    }

    const avgRate =
      totalRecords > 0 ? Math.round((hadir / totalRecords) * 100) : 0;

    return {
      totalClasses: classGroups.length,
      totalStudents,
      totalSessions,
      totalRecords,
      hadir,
      izin,
      sakit,
      alpa,
      avgRate,
    };
  }, [classGroups]);

  const recentActivities = useMemo(() => {
    const all = getAllAttendanceRecords();
    const approvedIds = new Set(
      enrollments.filter((e) => e.status === "approved").map((e) => e.id)
    );
    return all
      .filter((r) => approvedIds.has(r.enrollmentId))
      .slice(-5)
      .reverse();
  }, [enrollments]);

  const studentRates = useMemo(() => {
    const approved = enrollments.filter((e) => e.status === "approved");
    return approved.slice(0, 4).map((enr) => {
      const recs = getAttendanceForEnrollment(enr.id, enr.programTitle);
      const hadirCount = recs.filter((r) => r.status === "hadir").length;
      const rate = recs.length > 0 ? Math.round((hadirCount / recs.length) * 100) : 0;
      return { enr, rate, total: recs.length };
    });
  }, [enrollments]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 4000);
  };

  const openCellAttendanceModal = (
    cls: TeacherClassGroup,
    student: ParentEnrollment,
    meetingNumber: number,
    existing?: AttendanceRecord
  ) => {
    setCellModal({ cls, student, meetingNumber, existing });
    setCellStatus(existing?.status || "");
    setCellDate(existing?.sessionDate || getTodayIso());
    setCellStartTime(existing?.startTime || "16:00");
    setCellEndTime(existing?.endTime || "17:00");
    setCellTopic(
      existing?.topic || `Pertemuan ${meetingNumber} - ${cls.programTitle}`
    );
    setCellNote(existing?.note || "");
    setCellPhotoUrl(existing?.photoUrl || "");
    setCellPhotoError("");
    setCellFormError("");
  };

  const handleCellPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCellPhotoError("");

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setCellPhotoError(
        "Format foto harus JPG, PNG, atau WebP. Presensi tetap dapat disimpan tanpa foto."
      );
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setCellPhotoError(
        "Ukuran foto maksimal 2 MB. Presensi tetap dapat disimpan tanpa foto."
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCellPhotoUrl(reader.result as string);
    };
    reader.onerror = () => {
      setCellPhotoError(
        "Gagal membaca file foto. Presensi tetap dapat disimpan tanpa foto."
      );
    };
    reader.readAsDataURL(file);
  };

  const handleSaveCellAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cellModal) return;
    setCellFormError("");

    if (!cellStatus) {
      setCellFormError("Silakan pilih status kehadiran siswa terlebih dahulu.");
      return;
    }
    if (!cellDate) {
      setCellFormError("Tanggal pertemuan wajib diisi.");
      return;
    }

    const record: AttendanceRecord = {
      id:
        cellModal.existing?.id ||
        `att-${cellModal.student.id}-m${cellModal.meetingNumber}-${Date.now()}`,
      enrollmentId: cellModal.student.id,
      meetingNumber: cellModal.meetingNumber,
      className: cellModal.cls.programTitle,
      sessionDate: cellDate,
      startTime: cellStartTime || "16:00",
      endTime: cellEndTime || "17:00",
      topic:
        cellTopic.trim() ||
        `Pertemuan ${cellModal.meetingNumber} - ${cellModal.cls.programTitle}`,
      status: cellStatus,
      note: cellNote.trim() || undefined,
      photoUrl: cellPhotoUrl || undefined,
    };

    upsertSessionAttendance([record]);
    onRefresh();
    const savedName = cellModal.student.student.fullName;
    const savedMeeting = cellModal.meetingNumber;
    setCellModal(null);
    showToast(`Presensi ${savedName} (Pertemuan ${savedMeeting}) tersimpan.`);
  };

  const handleResetPassword = (e: React.FormEvent) => {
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
      setPasswordMsg({
        type: "error",
        text: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    const res = resetUserPassword(session.email, currentPassword, newPassword);
    if (res.ok) {
      setPasswordMsg({ type: "success", text: res.message });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } else {
      setPasswordMsg({ type: "error", text: res.message });
    }
  };

  const loadExistingSession = (
    cls: TeacherClassGroup,
    meetingNumber: number
  ) => {
    const nextStatuses: Record<string, AttendanceStatus | undefined> = {};
    const nextNotes: Record<string, string> = {};
    let meta = {
      sessionDate: getTodayIso(),
      startTime: "16:00",
      endTime: "17:00",
      topic: "",
      photoUrl: "",
    };

    for (const st of cls.students) {
      const recs = getAttendanceForEnrollment(st.id, st.programTitle);
      const found = recs.find((r) => r.meetingNumber === meetingNumber);
      if (found) {
        nextStatuses[st.id] = found.status;
        nextNotes[st.id] = found.note || "";
        meta = {
          sessionDate: found.sessionDate,
          startTime: found.startTime,
          endTime: found.endTime,
          topic: found.topic || "",
          photoUrl: meta.photoUrl || found.photoUrl || "",
        };
      }
    }

    setSessionDraft({
      meetingNumber,
      sessionDate: meta.sessionDate,
      startTime: meta.startTime,
      endTime: meta.endTime,
      topic: meta.topic,
      isNew: false,
    });
    setStatuses(nextStatuses);
    setNotes(nextNotes);
    setSessionPhotoUrl(meta.photoUrl);
    setPhotoError("");
    setFormError("");
  };

  const startNewSession = (cls: TeacherClassGroup, dateOverride?: string) => {
    let maxMeeting = 0;
    for (const st of cls.students) {
      const recs = getAttendanceForEnrollment(st.id, st.programTitle);
      for (const r of recs) {
        if (r.meetingNumber > maxMeeting) maxMeeting = r.meetingNumber;
      }
    }

    setSessionDraft({
      meetingNumber: maxMeeting + 1,
      sessionDate: dateOverride || getTodayIso(),
      startTime: "16:00",
      endTime: "17:00",
      topic: "",
      isNew: true,
    });
    setStatuses({});
    setNotes({});
    setSessionPhotoUrl("");
    setPhotoError("");
    setFormError("");
  };

  const openAttendanceForClass = (
    cls: TeacherClassGroup,
    meetingNumber?: number,
    dateOverride?: string
  ) => {
    setSelectedClassKey(cls.key);
    setActiveTab("attendance");
    setMobileMenuOpen(false);

    if (typeof meetingNumber === "number") {
      loadExistingSession(cls, meetingNumber);
    } else {
      startNewSession(cls, dateOverride);
    }
  };

  const handleMarkAllHadir = () => {
    if (!activeClass) return;
    const next: Record<string, AttendanceStatus> = {};
    for (const st of activeClass.students) {
      next[st.id] = "hadir";
    }
    setStatuses(next);
    setFormError("");
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError("");

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      setPhotoError("Format foto harus JPG, PNG, atau WebP. Presensi teks tetap dapat disimpan.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError("Ukuran foto maksimal 2 MB. Presensi teks tetap dapat disimpan.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSessionPhotoUrl(reader.result as string);
    };
    reader.onerror = () => {
      setPhotoError("Gagal membaca file foto. Presensi teks tetap dapat disimpan.");
    };
    reader.readAsDataURL(file);
  };

  const filledCount = activeClass
    ? activeClass.students.filter((st) => Boolean(statuses[st.id])).length
    : 0;

  const handleSaveAttendance = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!activeClass) {
      setFormError("Silakan pilih kelas terlebih dahulu.");
      return;
    }
    if (!sessionDraft || !sessionDraft.sessionDate) {
      setFormError("Silakan pilih atau buat sesi pertemuan beserta tanggalnya.");
      return;
    }
    const missingStudents = activeClass.students.filter((st) => !statuses[st.id]);
    if (missingStudents.length > 0) {
      setFormError(
        `Masih ada ${missingStudents.length} siswa yang belum diberi status kehadiran (${missingStudents
          .map((s) => s.student.fullName)
          .join(", ")}).`
      );
      return;
    }

    setSaving(true);
    const recordsToSave: AttendanceRecord[] = activeClass.students.map((st) => {
      const existingRecs = getAttendanceForEnrollment(st.id, st.programTitle);
      const existing = existingRecs.find(
        (r) => r.meetingNumber === sessionDraft.meetingNumber
      );

      return {
        id:
          existing?.id ||
          `att-${st.id}-m${sessionDraft.meetingNumber}-${Date.now()}`,
        enrollmentId: st.id,
        meetingNumber: sessionDraft.meetingNumber,
        className: activeClass.programTitle,
        sessionDate: sessionDraft.sessionDate,
        startTime: sessionDraft.startTime || "16:00",
        endTime: sessionDraft.endTime || "17:00",
        topic:
          sessionDraft.topic.trim() ||
          `Pertemuan ${sessionDraft.meetingNumber} - ${activeClass.programTitle}`,
        status: statuses[st.id]!,
        note: notes[st.id]?.trim() || undefined,
        photoUrl: sessionPhotoUrl || undefined,
      };
    });

    upsertSessionAttendance(recordsToSave);
    onRefresh();

    setTimeout(() => {
      setSaving(false);
      setSessionDraft((prev) => (prev ? { ...prev, isNew: false } : null));
      showToast(
        `Presensi Pertemuan ${sessionDraft.meetingNumber} (${activeClass.programTitle}) tersimpan.`
      );
    }, 250);
  };

  const navItems: { id: TeacherTab; label: string; icon: typeof BookOpen }[] = [
    { id: "calendar", label: "Kalender Mengajar", icon: Calendar },
    { id: "classes", label: "Kelas Mengajar", icon: BookOpen },
    { id: "attendance", label: "Presensi Pengajar", icon: CheckCircle2 },
  ];

  const activeNavLabel =
    navItems.find((n) => n.id === activeTab)?.label || "Kalender Mengajar";

  // Grid kalender 42 hari (6 minggu) termasuk tanggal bulan sebelumnya & berikutnya
  const calYear = calendarDate.getFullYear();
  const calMonth = calendarDate.getMonth();
  const calendarMonthLabel = calendarDate.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
  const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay();
  const daysInCurrMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(calYear, calMonth, 0).getDate();
  const todayIso = getTodayIso();

  const calendarCells = useMemo(() => {
    const totalCells = firstDayOfMonth + daysInCurrMonth > 35 ? 42 : 35;
    const cells: {
      dateIso: string;
      dayNumber: number;
      inCurrentMonth: boolean;
      dayOfWeek: number;
      classes: TeacherClassGroup[];
    }[] = [];

    for (let i = 0; i < totalCells; i++) {
      let y = calYear;
      let m = calMonth;
      let d = i - firstDayOfMonth + 1;
      let inCurrentMonth = true;

      if (d <= 0) {
        inCurrentMonth = false;
        m = calMonth - 1;
        if (m < 0) {
          m = 11;
          y -= 1;
        }
        d = daysInPrevMonth + d;
      } else if (d > daysInCurrMonth) {
        inCurrentMonth = false;
        m = calMonth + 1;
        if (m > 11) {
          m = 0;
          y += 1;
        }
        d = d - daysInCurrMonth;
      }

      const dateObj = new Date(y, m, d);
      const dayOfWeek = dateObj.getDay();
      const dateIso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const matchedClasses = filteredClasses.filter((cls) =>
        getScheduleDays(cls.schedule).includes(dayOfWeek)
      );

      cells.push({
        dateIso,
        dayNumber: d,
        inCurrentMonth,
        dayOfWeek,
        classes: matchedClasses,
      });
    }

    return cells;
  }, [calYear, calMonth, firstDayOfMonth, daysInCurrMonth, daysInPrevMonth, filteredClasses]);

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between py-6 pl-5 pr-0 bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] lg:bg-none lg:bg-transparent text-white overflow-y-auto overflow-x-hidden">
      <div className="space-y-6">
        <div className="pr-5 pb-4 border-b border-white/15">
          <span className="font-poppins font-bold text-2xl tracking-tight text-white">
            /nextgen
          </span>
          <p className="text-xs text-white/75 mt-0.5">Portal Pengajar</p>
        </div>

        <nav aria-label="Menu Pengajar" className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === "attendance" && activeClass && !sessionDraft) {
                    startNewSession(activeClass);
                  }
                  if (item.id === "classes") {
                    setDetailClassKey(null);
                  }
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`relative w-full min-h-[48px] pl-4 pr-5 text-sm font-semibold flex items-center gap-3 rounded-l-full transition-colors duration-200 ${active
                  ? "text-primary z-10"
                  : "text-white/85 hover:bg-white/10 hover:text-white mr-3"
                  }`}
              >
                {active && (
                  <motion.div
                    layoutId="teacher-sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-bg-muted rounded-l-full pointer-events-none"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="hidden lg:block pointer-events-none absolute right-0 -top-[23px] w-6 h-6 text-bg-muted fill-current"
                      aria-hidden="true"
                    >
                      <path d="M24 0 L24 24 L0 24 A24 24 0 0 0 24 0 Z" />
                    </svg>
                    <svg
                      viewBox="0 0 24 24"
                      className="hidden lg:block pointer-events-none absolute right-0 -bottom-[23px] w-6 h-6 text-bg-muted fill-current"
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] bg-fixed flex lg:p-3 lg:pl-0 overflow-x-clip">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 sticky top-0 h-[calc(100vh-1.5rem)]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-72 h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Rounded Container (Rubick-style) */}
      <div className="flex-1 min-w-0 bg-bg-muted lg:rounded-[28px] flex flex-col overflow-hidden">
        {/* Top Bar inside Content Area */}
        <header className="sticky top-0 z-30 bg-bg-muted/95 backdrop-blur-sm border-b border-border px-4 sm:px-7 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-11 h-11 rounded-xl bg-white border border-border flex items-center justify-center text-ink shrink-0"
              aria-label="Buka menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Profil Pengajar (klik untuk lihat profil & reset kata sandi) */}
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
              <p className="text-xs text-text-muted">Pengajar</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <UserCircle2 className="w-6 h-6" />
            </div>
          </button>
        </header>

        {/* Toast Notifikasi */}
        {toastMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-50 bg-success text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2.5 text-sm font-semibold max-w-sm"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}

        <main className="flex-1 px-4 sm:px-7 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="space-y-6"
            >
              {/* TAB 0: KALENDER JADWAL MENGAJAR */}
              {activeTab === "calendar" && (
                <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-5">
                  {/* Judul Kalender */}
                  <div className="flex items-center gap-2.5">
                    <Calendar className="w-5 h-5 text-primary shrink-0" />
                    <h1 className="text-lg sm:text-xl font-bold text-primary tracking-tight uppercase">
                      Kalender Jadwal Mengajar
                    </h1>
                  </div>

                  {/* Info Banner */}
                  <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-ink">
                    <Info className="w-4 h-4 text-primary shrink-0 mt-0.5 sm:mt-0" />
                    <p>
                      Jadwal mengajar kelas bimbel aktif ditampilkan otomatis sesuai hari dan
                      jam kelas. Klik jadwal pada tanggal tertentu untuk mencatat atau melihat presensi.
                    </p>
                  </div>

                  {/* Legenda Warna Program */}
                  <div className="flex flex-wrap items-center gap-2">
                    {BIMBEL_PROGRAMS.map((prog) => (
                      <span
                        key={prog.id}
                        className={`px-3 py-1 rounded-lg text-xs font-bold ${getProgramBadgeClass(
                          prog.id
                        )}`}
                      >
                        {prog.title}
                      </span>
                    ))}
                  </div>

                  {/* Toolbar Kalender (Desain Referensi: Judul + < > + Sekarang | Hari / Pekan / Bulan + Rentang Tanggal) */}
                  {(() => {
                    const activeYear = calendarDate.getFullYear();
                    const activeMonth = calendarDate.getMonth();
                    const activeDay = calendarDate.getDate();
                    const activeDow = calendarDate.getDay();

                    const formatShortDate = (d: Date, withYear = false) =>
                      d.toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        ...(withYear ? { year: "numeric" } : {}),
                      });

                    const weekStart = new Date(activeYear, activeMonth, activeDay - activeDow);
                    const weekEnd = new Date(activeYear, activeMonth, activeDay - activeDow + 6);
                    const monthStart = new Date(activeYear, activeMonth, 1);
                    const monthEnd = new Date(activeYear, activeMonth + 1, 0);

                    const dateRangeLabel =
                      calendarView === "day"
                        ? formatShortDate(calendarDate, true)
                        : calendarView === "week"
                          ? `${formatShortDate(weekStart)} - ${formatShortDate(weekEnd, true)}`
                          : `${formatShortDate(monthStart)} - ${formatShortDate(monthEnd, true)}`;

                    return (
                      <div className="pt-2 border-t border-border flex flex-col lg:grid lg:grid-cols-3 lg:items-center gap-3">
                        {/* Kiri: Arrow Ganti Bulan + Tombol Sekarang */}
                        <div className="flex flex-wrap items-center gap-2.5">
                          <div className="inline-flex items-center rounded-lg border border-border bg-white overflow-hidden">
                            <button
                              type="button"
                              onClick={() =>
                                setCalendarDate(new Date(calYear, calMonth - 1, 1))
                              }
                              className="min-h-[34px] px-2.5 hover:bg-bg-muted text-ink border-r border-border transition cursor-pointer"
                              aria-label="Bulan sebelumnya"
                              title="Bulan sebelumnya"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setCalendarDate(new Date(calYear, calMonth + 1, 1))
                              }
                              className="min-h-[34px] px-2.5 hover:bg-bg-muted text-ink transition cursor-pointer"
                              aria-label="Bulan berikutnya"
                              title="Bulan berikutnya"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => setCalendarDate(new Date())}
                            className="min-h-[34px] px-3.5 rounded-lg border border-border bg-white hover:bg-bg-muted text-xs font-semibold text-ink transition cursor-pointer"
                          >
                            Sekarang
                          </button>
                        </div>

                        {/* Tengah: Nama Bulan */}
                        <h2 className="text-lg sm:text-xl font-bold text-primary capitalize lg:text-center">
                          {calendarMonthLabel}
                        </h2>

                        {/* Kanan: Pill Rentang Tanggal + Filter Hari / Pekan / Bulan */}
                        <div className="flex flex-wrap items-center lg:justify-end gap-2.5">
                          <div className="min-h-[36px] px-3.5 rounded-xl border border-border bg-white text-xs font-semibold text-ink inline-flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            <span className="tabular-nums">{dateRangeLabel}</span>
                          </div>

                          <div className="bg-slate-100 p-1 rounded-xl inline-flex items-center gap-0.5">
                            {(
                              [
                                { id: "day", label: "Hari" },
                                { id: "week", label: "Pekan" },
                                { id: "month", label: "Bulan" },
                              ] as const
                            ).map((tab) => (
                              <button
                                key={tab.id}
                                type="button"
                                onClick={() => setCalendarView(tab.id)}
                                className={`min-h-[30px] px-3.5 rounded-lg text-xs transition cursor-pointer ${calendarView === tab.id
                                  ? "bg-white text-ink font-semibold shadow-xs"
                                  : "text-text-muted hover:text-ink font-medium"
                                  }`}
                              >
                                {tab.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Tampilan Bulan (Grid 7 Kolom Kartu Mengambang) */}
                  {calendarView === "month" ? (
                    <>
                      {/* Desktop & Tablet (>= 640px): Grid 7 Kolom Kartu Mengambang */}
                      <div className="hidden sm:block overflow-x-auto pb-2">
                        <div className="min-w-[680px] p-3 sm:p-4 rounded-xl bg-[linear-gradient(180deg,#f6f7f9,#eceef1)]">
                          {/* Header Hari (rata kanan seperti referensi) */}
                          <div className="grid grid-cols-7 gap-1 text-[11px] font-semibold tracking-wider uppercase text-slate-400 text-right">
                            {["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"].map(
                              (day) => (
                                <div key={day} className="pb-2 pr-2">
                                  {day}
                                </div>
                              )
                            )}
                          </div>

                          {/* Baris Minggu */}
                          <div className="space-y-1">
                            {Array.from(
                              { length: Math.ceil(calendarCells.length / 7) },
                              (_, weekIdx) => {
                                const weekCells = calendarCells.slice(
                                  weekIdx * 7,
                                  weekIdx * 7 + 7
                                );
                                const weekStartIso = weekCells[0]?.dateIso;
                                const weekEndIso = weekCells[6]?.dateIso;
                                const weekMultiEvents = MULTI_DAY_EVENTS.filter(
                                  (ev) =>
                                    weekStartIso &&
                                    weekEndIso &&
                                    ev.endDate >= weekStartIso &&
                                    ev.startDate <= weekEndIso
                                );

                                return (
                                  <div key={weekIdx} className="relative">
                                    {/* Multi-day Event Bars Overlay (melewati gap antar kartu) */}
                                    {weekMultiEvents.length > 0 && (
                                      <div className="pointer-events-none absolute inset-x-0 top-10 z-20 grid grid-cols-7 gap-1">
                                        {weekMultiEvents.map((ev) => {
                                          const startCol = Math.max(
                                            1,
                                            weekCells.findIndex(
                                              (c) => c.dateIso >= ev.startDate
                                            ) + 1 || 1
                                          );
                                          const endIdx = weekCells.findLastIndex(
                                            (c) => c.dateIso <= ev.endDate
                                          );
                                          const endCol =
                                            endIdx >= 0 ? endIdx + 1 : 7;
                                          const spanCols = Math.max(
                                            1,
                                            endCol - startCol + 1
                                          );
                                          return (
                                            <div
                                              key={`${weekIdx}-${ev.id}`}
                                              style={{
                                                gridColumn: `${startCol} / span ${spanCols}`,
                                              }}
                                              className={`pointer-events-auto h-[22px] px-2 rounded-[4px] flex items-center justify-between gap-2 shadow-xs ${getProgramSoftPillClass(
                                                ev.programId
                                              )}`}
                                            >
                                              {ev.startTime && (
                                                <span className="text-[10px] font-bold text-slate-700 shrink-0 tabular-nums">
                                                  {ev.startTime}
                                                </span>
                                              )}
                                              <span className="text-[11px] font-medium text-slate-700 truncate text-right flex-1">
                                                {ev.title}
                                              </span>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    )}

                                    {/* 7 Kartu Tanggal dalam Minggu Ini */}
                                    <div className="grid grid-cols-7 gap-1">
                                      {weekCells.map((cell) => {
                                        const isToday = cell.dateIso === todayIso;
                                        const desktopVisible = cell.classes.slice(
                                          0,
                                          3
                                        );
                                        const desktopExtra = Math.max(
                                          0,
                                          cell.classes.length - 3
                                        );
                                        const tabletExtra = Math.max(
                                          0,
                                          cell.classes.length - 2
                                        );

                                        return (
                                          <div
                                            key={cell.dateIso}
                                            className={`min-h-[120px] lg:min-h-[144px] p-2.5 rounded-[6px] flex flex-col gap-2 transition-[box-shadow,transform] duration-200 relative ${!cell.inCurrentMonth
                                              ? "bg-[linear-gradient(180deg,#e4e7ec,#d9dde4)] shadow-none"
                                              : isToday
                                                ? "bg-white shadow-[0_4px_12px_rgba(0,0,0,0.09)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
                                                : "bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
                                              }`}
                                          >
                                            <div className="flex items-start justify-between gap-1">
                                              <span className="text-[11px] font-semibold leading-tight pt-0.5">
                                                {isToday ? (
                                                  <span className="text-[#E8A317]">
                                                    Hari Ini
                                                  </span>
                                                ) : null}
                                              </span>
                                              <span
                                                className={`text-[20px] lg:text-[22px] leading-none font-normal tabular-nums ${cell.inCurrentMonth
                                                  ? "text-slate-600"
                                                  : "text-slate-500 opacity-40"
                                                  }`}
                                              >
                                                {cell.dayNumber}
                                              </span>
                                            </div>

                                            <div
                                              className={`space-y-1 ${!cell.inCurrentMonth
                                                ? "opacity-50"
                                                : ""
                                                }`}
                                            >
                                              {desktopVisible.map((cls, idx) => (
                                                <button
                                                  key={`${cell.dateIso}-${cls.key}`}
                                                  type="button"
                                                  onClick={() => {
                                                    setSelectedCalendarEvent({
                                                      cls,
                                                      dateIso: cell.dateIso,
                                                    });
                                                  }}
                                                  className={`w-full h-[22px] px-1.5 rounded-[4px] items-center justify-between gap-1.5 cursor-pointer transition hover:brightness-95 ${idx === 2
                                                    ? "hidden lg:flex"
                                                    : "flex"
                                                    } ${getProgramSoftPillClass(
                                                      cls.programId
                                                    )}`}
                                                  title={`${cls.programTitle} • ${cls.schedule}`}
                                                >
                                                  <span className="text-[10px] font-bold text-slate-700 shrink-0 tabular-nums">
                                                    {
                                                      extractTimeLabel(
                                                        cls.schedule
                                                      ).split(" - ")[0]
                                                    }
                                                  </span>
                                                  <span className="text-[11px] text-slate-700 font-medium truncate text-right flex-1">
                                                    {cls.programTitle}
                                                  </span>
                                                </button>
                                              ))}

                                              {tabletExtra > 0 && (
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedDayEventsModal({
                                                      dateIso: cell.dateIso,
                                                      classes: cell.classes,
                                                    });
                                                  }}
                                                  className="lg:hidden w-full text-left text-[10px] font-semibold text-primary hover:underline px-1 pt-0.5"
                                                >
                                                  +{tabletExtra} lainnya
                                                </button>
                                              )}

                                              {desktopExtra > 0 && (
                                                <button
                                                  type="button"
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedDayEventsModal({
                                                      dateIso: cell.dateIso,
                                                      classes: cell.classes,
                                                    });
                                                  }}
                                                  className="hidden lg:block w-full text-left text-[10px] font-semibold text-primary hover:underline px-1 pt-0.5"
                                                >
                                                  +{desktopExtra} lainnya
                                                </button>
                                              )}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              }
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Mobile (< 640px): Otomatis tampilkan tampilan agenda/daftar */}
                      <div className="sm:hidden space-y-2.5">
                        {calendarCells.filter(
                          (c) => c.inCurrentMonth && c.classes.length > 0
                        ).length === 0 ? (
                          <div className="p-6 rounded-xl border border-border text-center text-sm text-text-muted">
                            Belum ada jadwal kelas mengajar pada bulan ini.
                          </div>
                        ) : (
                          calendarCells
                            .filter((c) => c.inCurrentMonth && c.classes.length > 0)
                            .map((cell) => (
                              <div
                                key={`mob-${cell.dateIso}`}
                                className={`p-4 rounded-xl border flex flex-col gap-2 ${cell.dateIso === todayIso
                                  ? "border-[#E8A317] bg-warning-soft/30"
                                  : "border-border bg-white"
                                  }`}
                              >
                                <p className="text-xs font-bold text-primary">
                                  {formatIndoDate(cell.dateIso)}
                                  {cell.dateIso === todayIso && " (Hari Ini)"}
                                </p>
                                <div className="flex flex-col gap-1.5">
                                  {cell.classes.map((cls) => (
                                    <button
                                      key={`${cell.dateIso}-mob-${cls.key}`}
                                      type="button"
                                      onClick={() =>
                                        setSelectedCalendarEvent({
                                          cls,
                                          dateIso: cell.dateIso,
                                        })
                                      }
                                      className={`w-full h-[28px] px-2.5 rounded-[4px] flex items-center justify-between gap-2 ${getProgramSoftPillClass(
                                        cls.programId
                                      )}`}
                                    >
                                      <span className="text-[11px] font-bold text-slate-700 shrink-0 tabular-nums">
                                        {extractTimeLabel(cls.schedule)}
                                      </span>
                                      <span className="text-xs font-semibold text-slate-700 truncate">
                                        {cls.programTitle}
                                      </span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))
                        )}
                      </div>
                    </>
                  ) : calendarView === "week" ? (
                    /* Tampilan Pekan (1 Baris 7 Kartu Mengambang) */
                    (() => {
                      const activeYear = calendarDate.getFullYear();
                      const activeMonth = calendarDate.getMonth();
                      const activeDay = calendarDate.getDate();
                      const activeDow = calendarDate.getDay();

                      const activeWeekCells = Array.from({ length: 7 }, (_, i) => {
                        const d = new Date(
                          activeYear,
                          activeMonth,
                          activeDay - activeDow + i
                        );
                        const y = d.getFullYear();
                        const m = d.getMonth();
                        const dayNum = d.getDate();
                        const dow = d.getDay();
                        const dateIso = `${y}-${String(m + 1).padStart(2, "0")}-${String(
                          dayNum
                        ).padStart(2, "0")}`;
                        return {
                          dateIso,
                          dayNumber: dayNum,
                          inCurrentMonth: m === calMonth,
                          dayOfWeek: dow,
                          classes: filteredClasses.filter((cls) =>
                            getScheduleDays(cls.schedule).includes(dow)
                          ),
                        };
                      });

                      return (
                        <>
                          <div className="hidden sm:block overflow-x-auto pb-2">
                            <div className="min-w-[680px] p-3 sm:p-4 rounded-xl bg-[linear-gradient(180deg,#f6f7f9,#eceef1)]">
                              <div className="grid grid-cols-7 gap-1 text-[11px] font-semibold tracking-wider uppercase text-slate-400 text-right">
                                {["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"].map(
                                  (day) => (
                                    <div key={day} className="pb-2 pr-2">
                                      {day}
                                    </div>
                                  )
                                )}
                              </div>
                              <div className="grid grid-cols-7 gap-1">
                                {activeWeekCells.map((cell) => {
                                  const isToday = cell.dateIso === todayIso;
                                  return (
                                    <div
                                      key={`week-${cell.dateIso}`}
                                      className={`min-h-[200px] p-2.5 rounded-[6px] flex flex-col gap-2 transition-[box-shadow,transform] duration-200 relative ${!cell.inCurrentMonth
                                        ? "bg-[linear-gradient(180deg,#e4e7ec,#d9dde4)] shadow-none"
                                        : isToday
                                          ? "bg-white shadow-[0_4px_12px_rgba(0,0,0,0.09)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
                                          : "bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
                                        }`}
                                    >
                                      <div className="flex items-start justify-between gap-1">
                                        <span className="text-[11px] font-semibold leading-tight pt-0.5">
                                          {isToday ? (
                                            <span className="text-[#E8A317]">
                                              Hari Ini
                                            </span>
                                          ) : null}
                                        </span>
                                        <span
                                          className={`text-[20px] lg:text-[22px] leading-none font-normal tabular-nums ${cell.inCurrentMonth
                                            ? "text-slate-600"
                                            : "text-slate-500 opacity-40"
                                            }`}
                                        >
                                          {cell.dayNumber}
                                        </span>
                                      </div>
                                      <div
                                        className={`space-y-1 ${!cell.inCurrentMonth ? "opacity-50" : ""
                                          }`}
                                      >
                                        {cell.classes.map((cls) => (
                                          <button
                                            key={`week-${cell.dateIso}-${cls.key}`}
                                            type="button"
                                            onClick={() =>
                                              setSelectedCalendarEvent({
                                                cls,
                                                dateIso: cell.dateIso,
                                              })
                                            }
                                            className={`w-full h-[22px] px-1.5 rounded-[4px] flex items-center justify-between gap-1.5 cursor-pointer transition hover:brightness-95 ${getProgramSoftPillClass(
                                              cls.programId
                                            )}`}
                                            title={`${cls.programTitle} • ${cls.schedule}`}
                                          >
                                            <span className="text-[10px] font-bold text-slate-700 shrink-0 tabular-nums">
                                              {
                                                extractTimeLabel(
                                                  cls.schedule
                                                ).split(" - ")[0]
                                              }
                                            </span>
                                            <span className="text-[11px] text-slate-700 font-medium truncate text-right flex-1">
                                              {cls.programTitle}
                                            </span>
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          <div className="sm:hidden space-y-2.5">
                            {activeWeekCells.map((cell) => (
                              <div
                                key={`week-mob-${cell.dateIso}`}
                                className={`p-4 rounded-xl border flex flex-col gap-2 ${cell.dateIso === todayIso
                                  ? "border-[#E8A317] bg-warning-soft/30"
                                  : "border-border bg-white"
                                  }`}
                              >
                                <p className="text-xs font-bold text-primary">
                                  {formatIndoDate(cell.dateIso)}
                                  {cell.dateIso === todayIso && " (Hari Ini)"}
                                </p>
                                {cell.classes.length === 0 ? (
                                  <p className="text-xs text-text-muted">
                                    Tidak ada jadwal mengajar.
                                  </p>
                                ) : (
                                  <div className="flex flex-col gap-1.5">
                                    {cell.classes.map((cls) => (
                                      <button
                                        key={`week-mob-${cell.dateIso}-${cls.key}`}
                                        type="button"
                                        onClick={() =>
                                          setSelectedCalendarEvent({
                                            cls,
                                            dateIso: cell.dateIso,
                                          })
                                        }
                                        className={`w-full h-[28px] px-2.5 rounded-[4px] flex items-center justify-between gap-2 ${getProgramSoftPillClass(
                                          cls.programId
                                        )}`}
                                      >
                                        <span className="text-[11px] font-bold text-slate-700 shrink-0 tabular-nums">
                                          {extractTimeLabel(cls.schedule)}
                                        </span>
                                        <span className="text-xs font-semibold text-slate-700 truncate">
                                          {cls.programTitle}
                                        </span>
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </>
                      );
                    })()
                  ) : (
                    /* Tampilan Hari (Jadwal Fokus Satu Hari) */
                    (() => {
                      const y = calendarDate.getFullYear();
                      const m = calendarDate.getMonth();
                      const d = calendarDate.getDate();
                      const dow = calendarDate.getDay();
                      const dateIso = `${y}-${String(m + 1).padStart(2, "0")}-${String(
                        d
                      ).padStart(2, "0")}`;
                      const isToday = dateIso === todayIso;
                      const dayClasses = filteredClasses.filter((cls) =>
                        getScheduleDays(cls.schedule).includes(dow)
                      );

                      return (
                        <div className="p-4 sm:p-5 rounded-xl bg-[linear-gradient(180deg,#f6f7f9,#eceef1)] space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <p className="text-sm sm:text-base font-bold text-ink">
                                {formatIndoDate(dateIso)}
                              </p>
                              <p className="text-xs text-text-muted">
                                {dayClasses.length} jadwal kelas pada hari ini
                              </p>
                            </div>
                            {isToday && (
                              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-warning-soft text-[#E8A317]">
                                Hari Ini
                              </span>
                            )}
                          </div>

                          {dayClasses.length === 0 ? (
                            <div className="p-8 rounded-xl bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] text-center text-sm text-text-muted">
                              Tidak ada jadwal mengajar pada tanggal ini.
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {dayClasses.map((cls) => (
                                <div
                                  key={`day-${dateIso}-${cls.key}`}
                                  className="p-4 rounded-[10px] bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] flex flex-col justify-between gap-3"
                                >
                                  <div className="space-y-2">
                                    <div
                                      className={`w-full h-[24px] px-2 rounded-[4px] flex items-center justify-between gap-2 ${getProgramSoftPillClass(
                                        cls.programId
                                      )}`}
                                    >
                                      <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                                        {extractTimeLabel(cls.schedule)}
                                      </span>
                                      <span className="text-[11px] font-semibold text-slate-700 truncate">
                                        {cls.programTag}
                                      </span>
                                    </div>
                                    <h3 className="text-base font-bold text-ink">
                                      {cls.programTitle}
                                    </h3>
                                    <p className="text-xs text-text-muted">
                                      Pengajar: <strong className="text-ink">{cls.teacherName}</strong> •{" "}
                                      {cls.students.length} siswa
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setDetailClassKey(cls.key);
                                        setClassDetailTab("attendance");
                                        setActiveTab("classes");
                                      }}
                                      className="flex-1 min-h-[38px] px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Buka Presensi Kelas
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSelectedCalendarEvent({ cls, dateIso })
                                      }
                                      className="min-h-[38px] px-3 rounded-lg border border-border hover:bg-bg-muted text-xs font-semibold text-ink transition cursor-pointer"
                                    >
                                      Detail
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

              {/* TAB 1: KELAS Mengajar (STAR-style List & Detail tanpa Materi/Aktivitas) */}
              {activeTab === "classes" && (() => {
                const detailClass = detailClassKey
                  ? classGroups.find((c) => c.key === detailClassKey) || null
                  : null;

                if (detailClass) {
                  const prog = BIMBEL_PROGRAMS.find((p) => p.id === detailClass.programId);
                  const topAccent =
                    prog?.accentColor === "purple"
                      ? "bg-purple"
                      : prog?.accentColor === "accent"
                        ? "bg-accent"
                        : prog?.accentColor === "success"
                          ? "bg-success"
                          : prog?.accentColor === "info"
                            ? "bg-info"
                            : "bg-primary";

                  // Kumpulkan data pertemuan untuk tab Presensi
                  const meetingMap = new Map<
                    number,
                    {
                      meetingNumber: number;
                      sessionDate: string;
                      topic: string;
                      hadir: number;
                      izin: number;
                      sakit: number;
                      alpa: number;
                    }
                  >();

                  for (const st of detailClass.students) {
                    const recs = getAttendanceForEnrollment(st.id, st.programTitle);
                    for (const rec of recs) {
                      const curr = meetingMap.get(rec.meetingNumber) || {
                        meetingNumber: rec.meetingNumber,
                        sessionDate: rec.sessionDate,
                        topic: rec.topic,
                        hadir: 0,
                        izin: 0,
                        sakit: 0,
                        alpa: 0,
                      };
                      curr[rec.status] += 1;
                      meetingMap.set(rec.meetingNumber, curr);
                    }
                  }

                  const maxMeeting = Math.max(8, ...Array.from(meetingMap.keys()), 0);
                  const totalSlots = Math.min(16, Math.max(8, Math.ceil(maxMeeting / 4) * 4));
                  const filteredStudents = detailClass.students.filter((st) => {
                    const q = studentSearchQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      st.student.fullName.toLowerCase().includes(q) ||
                      st.student.schoolName.toLowerCase().includes(q) ||
                      st.student.level.toLowerCase().includes(q)
                    );
                  });

                  return (
                    <div className="space-y-5">
                      <button
                        type="button"
                        onClick={() => setDetailClassKey(null)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        Kembali ke Daftar Kelas
                      </button>

                      {/* Header Detail Kelas (STAR-style) */}
                      <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-xs">
                        <div className={`h-1.5 w-full ${topAccent}`} />
                        <div className="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-success-soft text-success">
                                Kelas Aktif
                              </span>
                              <span className="text-xs font-semibold text-text-muted">
                                {detailClass.programTag}
                              </span>
                            </div>

                            <div>
                              <h1 className="text-xl sm:text-2xl font-bold text-ink">
                                {detailClass.programTitle}
                              </h1>
                              <p className="text-sm text-text-muted mt-0.5">
                                {detailClass.schedule}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted pt-1">
                              <span className="inline-flex items-center gap-1.5">
                                <Users className="w-3.5 h-3.5 text-primary" />
                                <strong className="text-ink">{detailClass.students.length} Siswa</strong>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 text-primary" />
                                <span>{extractTimeLabel(detailClass.schedule)}</span>
                              </span>
                            </div>

                            <div className="pt-2 border-t border-border/70">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1.5">
                                Pengajar
                              </p>
                              <p className="text-xs font-medium text-ink inline-flex items-center gap-1.5">
                                <User className="w-3.5 h-3.5 text-primary" />
                                {detailClass.teacherName}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card Tab Detail: Hanya Siswa & Presensi (tanpa Materi & Aktivitas) */}
                      <div className="bg-white rounded-2xl border border-border shadow-xs overflow-hidden">
                        <div className="px-5 pt-3 border-b border-border flex items-center justify-between gap-3">
                          <div className="flex items-center gap-6">
                            <button
                              type="button"
                              onClick={() => setClassDetailTab("students")}
                              className={`pb-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border-b-2 transition cursor-pointer ${classDetailTab === "students"
                                ? "border-primary text-primary"
                                : "border-transparent text-text-muted hover:text-ink"
                                }`}
                            >
                              <Users className="w-4 h-4" />
                              Siswa
                            </button>
                            <button
                              type="button"
                              onClick={() => setClassDetailTab("attendance")}
                              className={`pb-3 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 border-b-2 transition cursor-pointer ${classDetailTab === "attendance"
                                ? "border-primary text-primary"
                                : "border-transparent text-text-muted hover:text-ink"
                                }`}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Presensi
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => onRefresh()}
                            className="mb-2 min-h-[34px] px-3 rounded-lg border border-border hover:bg-bg-muted text-xs font-semibold text-ink inline-flex items-center gap-1.5 transition cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Refresh
                          </button>
                        </div>

                        {classDetailTab === "students" ? (
                          <div className="p-5 space-y-4">
                            <div className="flex justify-start">
                              <div className="relative w-full sm:w-64">
                                <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                  type="search"
                                  value={studentSearchQuery}
                                  onChange={(e) => setStudentSearchQuery(e.target.value)}
                                  placeholder="Cari nama siswa atau sekolah..."
                                  className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-border text-xs outline-none focus:border-primary"
                                />
                              </div>
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-border">
                              <table className="w-full text-left border-collapse min-w-[520px]">
                                <thead>
                                  <tr className="bg-bg-muted/70 border-b border-border text-[11px] uppercase tracking-wider font-bold text-text-muted">
                                    <th className="py-3 px-4 w-14">No.</th>
                                    <th className="py-3 px-4">Siswa</th>
                                    <th className="py-3 px-4">Jenjang & Kelas</th>
                                    <th className="py-3 px-4 text-right">Kontak Wali</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border text-sm">
                                  {filteredStudents.length === 0 ? (
                                    <tr>
                                      <td
                                        colSpan={4}
                                        className="py-8 text-center text-xs text-text-muted"
                                      >
                                        Tidak ada siswa yang sesuai pencarian.
                                      </td>
                                    </tr>
                                  ) : (
                                    filteredStudents.map((st, idx) => (
                                      <tr key={st.id} className="hover:bg-bg-muted/40">
                                        <td className="py-3.5 px-4 text-xs font-bold text-text-muted tabular-nums">
                                          {idx + 1}
                                        </td>
                                        <td className="py-3.5 px-4">
                                          <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-primary-soft text-primary font-bold text-xs flex items-center justify-center shrink-0">
                                              {st.student.fullName.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                              <p className="text-xs sm:text-sm font-bold text-ink uppercase">
                                                {st.student.fullName}
                                              </p>
                                              <p className="text-[11px] text-text-muted">
                                                {st.student.schoolName}
                                              </p>
                                            </div>
                                          </div>
                                        </td>
                                        <td className="py-3.5 px-4 text-xs font-bold text-primary">
                                          {st.student.level} • {st.student.schoolGrade}
                                        </td>
                                        <td className="py-3.5 px-4 text-right text-xs font-bold text-ink tabular-nums">
                                          {st.guardian.phone}
                                        </td>
                                      </tr>
                                    ))
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ) : (
                          <div className="p-5 space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-muted border border-border text-xs font-semibold text-ink">
                                <span>Pertemuan Tercatat:</span>
                                <span className="text-primary font-bold tabular-nums">
                                  {meetingMap.size} / {totalSlots}
                                </span>
                              </div>

                              <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink">
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="w-6 h-6 rounded-full bg-success-soft text-success inline-flex items-center justify-center">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                  </span>
                                  Hadir
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="w-6 h-6 rounded-full bg-warning-soft text-warning inline-flex items-center justify-center">
                                    <FileText className="w-3.5 h-3.5" />
                                  </span>
                                  Izin
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="w-6 h-6 rounded-full bg-info-soft text-info inline-flex items-center justify-center">
                                    <Thermometer className="w-3.5 h-3.5" />
                                  </span>
                                  Sakit
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <span className="w-6 h-6 rounded-full bg-danger-soft text-danger inline-flex items-center justify-center">
                                    <XCircle className="w-3.5 h-3.5" />
                                  </span>
                                  Alpa
                                </span>
                              </div>
                            </div>

                            <div className="overflow-x-auto rounded-xl border border-border">
                              <table className="w-full text-left border-collapse min-w-[760px]">
                                <thead>
                                  <tr className="bg-bg-muted/70 border-b border-border text-[11px] uppercase tracking-wider font-semibold text-text-muted">
                                    <th rowSpan={2} className="py-3 px-4 w-14 align-middle">
                                      No.
                                    </th>
                                    <th
                                      rowSpan={2}
                                      className="py-3 px-4 min-w-[170px] sticky left-0 bg-bg-muted z-10 align-middle"
                                    >
                                      Siswa
                                    </th>
                                    <th
                                      colSpan={8}
                                      className="py-2 px-2 text-center border-b border-border/70"
                                    >
                                      Pertemuan
                                    </th>
                                    <th
                                      rowSpan={2}
                                      className="py-2.5 pl-5 pr-2.5 text-center align-middle w-14"
                                    >
                                      Hadir
                                    </th>
                                    <th rowSpan={2} className="py-2.5 px-2.5 text-center align-middle w-14">
                                      Izin
                                    </th>
                                    <th rowSpan={2} className="py-2.5 px-2.5 text-center align-middle w-14">
                                      Sakit
                                    </th>
                                    <th rowSpan={2} className="py-2.5 pl-2.5 pr-4 text-center align-middle w-14">
                                      Alpa
                                    </th>
                                  </tr>
                                  <tr className="bg-bg-muted/70 border-b border-border text-[11px] font-semibold text-text-muted">
                                    {Array.from({ length: 8 }, (_, idx) => (
                                      <th
                                        key={`th-p-${idx + 1}`}
                                        className="py-2 px-1.5 text-center w-10 tabular-nums"
                                      >
                                        {idx + 1}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border text-sm">
                                  {detailClass.students.length === 0 ? (
                                    <tr>
                                      <td
                                        colSpan={14}
                                        className="py-8 text-center text-xs text-text-muted"
                                      >
                                        Belum ada siswa terdaftar di kelas ini.
                                      </td>
                                    </tr>
                                  ) : (
                                    detailClass.students.map((st, idx) => {
                                      const recs = getAttendanceForEnrollment(
                                        st.id,
                                        st.programTitle
                                      );
                                      const recsIn8 = recs.filter(
                                        (r) => r.meetingNumber >= 1 && r.meetingNumber <= 8
                                      );
                                      const hadirCount = recsIn8.filter(
                                        (r) => r.status === "hadir"
                                      ).length;
                                      const izinCount = recsIn8.filter(
                                        (r) => r.status === "izin"
                                      ).length;
                                      const sakitCount = recsIn8.filter(
                                        (r) => r.status === "sakit"
                                      ).length;
                                      const alpaCount = recsIn8.filter(
                                        (r) => r.status === "alpa"
                                      ).length;

                                      return (
                                        <tr key={st.id} className="hover:bg-bg-muted/30">
                                          <td className="py-3.5 px-4 text-xs font-semibold text-text-muted tabular-nums">
                                            {idx + 1}
                                          </td>
                                          <td className="py-3.5 px-4 sticky left-0 bg-white z-10">
                                            <p className="text-xs sm:text-sm font-bold text-ink uppercase">
                                              {st.student.fullName}
                                            </p>
                                            <p className="text-[11px] text-text-muted">
                                              {st.student.level} • {st.student.schoolGrade}
                                            </p>
                                          </td>
                                          {Array.from({ length: 8 }, (_, mIdx) => {
                                            const mNum = mIdx + 1;
                                            const rec = recs.find(
                                              (r) => r.meetingNumber === mNum
                                            );

                                            const iconButton = (() => {
                                              if (!rec) {
                                                return (
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      openCellAttendanceModal(
                                                        detailClass,
                                                        st,
                                                        mNum
                                                      )
                                                    }
                                                    className="w-8 h-8 rounded-full border border-dashed border-slate-300 text-slate-400 hover:border-primary hover:text-primary hover:bg-primary-soft/30 inline-flex items-center justify-center text-xs font-semibold transition cursor-pointer"
                                                    title={`Isi presensi Pertemuan ${mNum}`}
                                                    aria-label={`Isi presensi ${st.student.fullName} Pertemuan ${mNum}`}
                                                  >
                                                    –
                                                  </button>
                                                );
                                              }

                                              const badgeMap: Record<
                                                AttendanceStatus,
                                                { cls: string; label: string; icon: React.ReactNode }
                                              > = {
                                                hadir: {
                                                  cls: "bg-success-soft text-success",
                                                  label: "Hadir",
                                                  icon: <CheckCircle2 className="w-4 h-4" />,
                                                },
                                                izin: {
                                                  cls: "bg-warning-soft text-warning",
                                                  label: "Izin",
                                                  icon: <FileText className="w-4 h-4" />,
                                                },
                                                sakit: {
                                                  cls: "bg-info-soft text-info",
                                                  label: "Sakit",
                                                  icon: <Thermometer className="w-4 h-4" />,
                                                },
                                                alpa: {
                                                  cls: "bg-danger-soft text-danger",
                                                  label: "Alpa",
                                                  icon: <XCircle className="w-4 h-4" />,
                                                },
                                              };
                                              const badge = badgeMap[rec.status];

                                              return (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    openCellAttendanceModal(
                                                      detailClass,
                                                      st,
                                                      mNum,
                                                      rec
                                                    )
                                                  }
                                                  className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition hover:scale-110 cursor-pointer ${badge.cls}`}
                                                  title={`Pertemuan ${mNum}: ${badge.label}${rec.note ? ` (${rec.note})` : ""
                                                    } — Klik untuk ubah`}
                                                  aria-label={`Pertemuan ${mNum}: ${badge.label}`}
                                                >
                                                  {badge.icon}
                                                </button>
                                              );
                                            })();

                                            return (
                                              <td
                                                key={`${st.id}-p-${mNum}`}
                                                className="py-3 px-1.5 text-center align-middle"
                                              >
                                                {iconButton}
                                              </td>
                                            );
                                          })}
                                          <td className="py-3.5 pl-5 pr-2.5 text-center text-xs font-bold text-ink tabular-nums">
                                            {hadirCount}
                                          </td>
                                          <td className="py-3.5 px-2.5 text-center text-xs font-bold text-ink tabular-nums">
                                            {izinCount}
                                          </td>
                                          <td className="py-3.5 px-2.5 text-center text-xs font-bold text-ink tabular-nums">
                                            {sakitCount}
                                          </td>
                                          <td className="py-3.5 pl-2.5 pr-4 text-center text-xs font-bold text-ink tabular-nums">
                                            {alpaCount}
                                          </td>
                                        </tr>
                                      );
                                    })
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                return (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary shrink-0" />
                        <div>
                          <h1 className="text-lg sm:text-xl font-bold text-ink uppercase tracking-tight">
                            Kelas Mengajar ({filteredClasses.length})
                          </h1>
                          <p className="text-xs sm:text-sm text-text-muted">
                            Pilih kelas yang Anda ampu untuk melihat Siswa atau mencatat presensi.
                          </p>
                        </div>
                      </div>

                      <div className="relative w-full sm:w-72">
                        <Search className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Cari kelas, jadwal, atau siswa..."
                          className="w-full min-h-[42px] pl-10 pr-4 rounded-xl border border-border bg-white text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    {filteredClasses.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-border p-10 text-center space-y-2">
                        <BookOpen className="w-10 h-10 text-text-muted mx-auto opacity-60" />
                        <p className="text-base font-bold text-ink">
                          Belum ada kelas aktif yang ditemukan
                        </p>
                        <p className="text-sm text-text-muted">
                          Kelas akan tampil di sini setelah pendaftaran siswa disetujui (ACC) oleh Admin.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredClasses.map((cls) => (
                          <article
                            key={cls.key}
                            className="bg-white rounded-xl border border-slate-200/90 border-l-[3px] border-l-slate-400/80 p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-4 hover:shadow-md transition"
                          >
                            <div className="space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                                  Aktif
                                </span>
                                <span className="text-[11px] font-semibold text-slate-500">
                                  {cls.students.length} SISWA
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
                                  <span>{cls.schedule}</span>
                                </p>
                                <p className="flex items-center gap-2">
                                  <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                  <span>{cls.teacherName}</span>
                                </p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setDetailClassKey(cls.key);
                                setClassDetailTab("students");
                                setStudentSearchQuery("");
                              }}
                              className="w-full min-h-[38px] px-4 rounded-lg bg-accent-strong hover:bg-accent-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-1 transition shadow-xs cursor-pointer"
                            >
                              <span>Lihat Detail</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </article>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}

              {/* TAB 2: PRESENSI PENGAJAR (Absen Pengajar per Kelas × Pertemuan 1–8) */}
              {activeTab === "attendance" && (() => {
                const teacherRecords = getTeacherAttendanceRecords(session.email);

                const openTeacherCellModal = (
                  cls: TeacherClassGroup,
                  meetingNumber: number,
                  existing?: TeacherAttendanceRecord
                ) => {
                  setTeacherCellModal({ cls, meetingNumber, existing });
                  setTCellStatus(existing?.status || "");
                  setTCellDate(existing?.sessionDate || getTodayIso());
                  setTCellNote(existing?.note || "");
                  setTCellPhotoUrl(existing?.photoUrl || "");
                  setTCellPhotoError("");
                  setTCellFormError("");
                };

                return (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                      <div>
                        <h1 className="text-2xl font-bold text-ink">
                          Presensi Pengajar
                        </h1>
                        <p className="text-sm text-text-muted mt-0.5">
                          Catat kehadiran mengajar Anda pada setiap kelas dan pertemuan (1–8).
                        </p>
                      </div>
                    </div>

                    {classGroups.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-border p-10 text-center space-y-2">
                        <BookOpen className="w-10 h-10 text-text-muted mx-auto opacity-60" />
                        <p className="text-base font-bold text-ink">
                          Belum ada kelas aktif yang diampu
                        </p>
                        <p className="text-sm text-text-muted">
                          Kelas akan tampil setelah pendaftaran siswa disetujui Admin.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-white rounded-2xl border border-border p-5 space-y-5 shadow-xs">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-bg-muted border border-border text-xs font-semibold text-ink">
                            <span>Total Kelas Diampu:</span>
                            <span className="text-primary font-bold tabular-nums">
                              {classGroups.length}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-ink">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-6 h-6 rounded-full bg-success-soft text-success inline-flex items-center justify-center">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </span>
                              Hadir
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-6 h-6 rounded-full bg-warning-soft text-warning inline-flex items-center justify-center">
                                <FileText className="w-3.5 h-3.5" />
                              </span>
                              Izin
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-6 h-6 rounded-full bg-info-soft text-info inline-flex items-center justify-center">
                                <Thermometer className="w-3.5 h-3.5" />
                              </span>
                              Sakit
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                              <span className="w-6 h-6 rounded-full bg-danger-soft text-danger inline-flex items-center justify-center">
                                <XCircle className="w-3.5 h-3.5" />
                              </span>
                              Alpa
                            </span>
                          </div>
                        </div>

                        <div className="overflow-x-auto rounded-xl border border-border">
                          <table className="w-full text-left border-collapse min-w-[780px]">
                            <thead>
                              <tr className="bg-bg-muted/70 border-b border-border text-[11px] uppercase tracking-wider font-semibold text-text-muted">
                                <th rowSpan={2} className="py-3 px-4 w-14 align-middle">
                                  No.
                                </th>
                                <th
                                  rowSpan={2}
                                  className="py-3 px-4 min-w-[190px] sticky left-0 bg-bg-muted z-10 align-middle"
                                >
                                  Kelas Mengajar
                                </th>
                                <th
                                  colSpan={8}
                                  className="py-2 px-2 text-center border-b border-border/70"
                                >
                                  Pertemuan
                                </th>
                                <th
                                  rowSpan={2}
                                  className="py-2.5 pl-5 pr-2.5 text-center align-middle w-14"
                                >
                                  Hadir
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2.5 text-center align-middle w-14">
                                  Izin
                                </th>
                                <th rowSpan={2} className="py-2.5 px-2.5 text-center align-middle w-14">
                                  Sakit
                                </th>
                                <th rowSpan={2} className="py-2.5 pl-2.5 pr-4 text-center align-middle w-14">
                                  Alpa
                                </th>
                              </tr>
                              <tr className="bg-bg-muted/70 border-b border-border text-[11px] font-semibold text-text-muted">
                                {Array.from({ length: 8 }, (_, idx) => (
                                  <th
                                    key={`th-tp-${idx + 1}`}
                                    className="py-2 px-1.5 text-center w-10 tabular-nums"
                                  >
                                    {idx + 1}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border text-sm">
                              {classGroups.map((cls, idx) => {
                                const clsRecs = teacherRecords.filter(
                                  (r) =>
                                    r.classKey === cls.key &&
                                    r.meetingNumber >= 1 &&
                                    r.meetingNumber <= 8
                                );
                                const hadirCount = clsRecs.filter(
                                  (r) => r.status === "hadir"
                                ).length;
                                const izinCount = clsRecs.filter(
                                  (r) => r.status === "izin"
                                ).length;
                                const sakitCount = clsRecs.filter(
                                  (r) => r.status === "sakit"
                                ).length;
                                const alpaCount = clsRecs.filter(
                                  (r) => r.status === "alpa"
                                ).length;

                                return (
                                  <tr key={cls.key} className="hover:bg-bg-muted/30">
                                    <td className="py-3.5 px-4 text-xs font-semibold text-text-muted tabular-nums">
                                      {idx + 1}
                                    </td>
                                    <td className="py-3.5 px-4 sticky left-0 bg-white z-10">
                                      <p className="text-xs sm:text-sm font-bold text-ink uppercase">
                                        {cls.programTitle}
                                      </p>
                                      <p className="text-[11px] text-text-muted">
                                        {cls.schedule}
                                      </p>
                                    </td>
                                    {Array.from({ length: 8 }, (_, mIdx) => {
                                      const mNum = mIdx + 1;
                                      const rec = clsRecs.find(
                                        (r) => r.meetingNumber === mNum
                                      );

                                      const badgeMap: Record<
                                        AttendanceStatus,
                                        { cls: string; label: string; icon: React.ReactNode }
                                      > = {
                                        hadir: {
                                          cls: "bg-success-soft text-success",
                                          label: "Hadir",
                                          icon: <CheckCircle2 className="w-4 h-4" />,
                                        },
                                        izin: {
                                          cls: "bg-warning-soft text-warning",
                                          label: "Izin",
                                          icon: <FileText className="w-4 h-4" />,
                                        },
                                        sakit: {
                                          cls: "bg-info-soft text-info",
                                          label: "Sakit",
                                          icon: <Thermometer className="w-4 h-4" />,
                                        },
                                        alpa: {
                                          cls: "bg-danger-soft text-danger",
                                          label: "Alpa",
                                          icon: <XCircle className="w-4 h-4" />,
                                        },
                                      };

                                      return (
                                        <td
                                          key={`${cls.key}-tp-${mNum}`}
                                          className="py-3 px-1.5 text-center align-middle"
                                        >
                                          {rec ? (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                openTeacherCellModal(cls, mNum, rec)
                                              }
                                              className={`w-8 h-8 rounded-full inline-flex items-center justify-center transition hover:scale-110 cursor-pointer ${badgeMap[rec.status].cls}`}
                                              title={`Pertemuan ${mNum}: ${badgeMap[rec.status].label} (Sudah terisi • Klik untuk lihat)`}
                                            >
                                              {badgeMap[rec.status].icon}
                                            </button>
                                          ) : (
                                            <button
                                              type="button"
                                              onClick={() =>
                                                openTeacherCellModal(cls, mNum)
                                              }
                                              className="w-8 h-8 rounded-full border border-dashed border-slate-300 text-slate-400 hover:border-primary hover:text-primary hover:bg-primary-soft/30 inline-flex items-center justify-center text-xs font-semibold transition cursor-pointer"
                                              title={`Isi presensi mengajar Pertemuan ${mNum}`}
                                            >
                                              –
                                            </button>
                                          )}
                                        </td>
                                      );
                                    })}
                                    <td className="py-3.5 pl-5 pr-2.5 text-center text-xs font-bold text-ink tabular-nums">
                                      {hadirCount}
                                    </td>
                                    <td className="py-3.5 px-2.5 text-center text-xs font-bold text-ink tabular-nums">
                                      {izinCount}
                                    </td>
                                    <td className="py-3.5 px-2.5 text-center text-xs font-bold text-ink tabular-nums">
                                      {sakitCount}
                                    </td>
                                    <td className="py-3.5 pl-2.5 pr-4 text-center text-xs font-bold text-ink tabular-nums">
                                      {alpaCount}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Pop-up Presensi Pengajar (Hanya bisa diisi 1x, jika sudah terisi bersifat read-only) */}
                    {teacherCellModal && (() => {
                      const isLocked = Boolean(teacherCellModal.existing);
                      return (
                        <div
                          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
                          onClick={() => setTeacherCellModal(null)}
                        >
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (isLocked) return;
                              setTCellFormError("");
                              if (!tCellStatus) {
                                setTCellFormError(
                                  "Silakan pilih status kehadiran Anda terlebih dahulu."
                                );
                                return;
                              }
                              if (!tCellDate) {
                                setTCellFormError("Tanggal pertemuan wajib diisi.");
                                return;
                              }
                              upsertTeacherAttendanceRecord({
                                id: `tatt-${teacherCellModal.cls.key}-m${teacherCellModal.meetingNumber}-${Date.now()}`,
                                teacherEmail: session.email,
                                classKey: teacherCellModal.cls.key,
                                programTitle: teacherCellModal.cls.programTitle,
                                meetingNumber: teacherCellModal.meetingNumber,
                                sessionDate: tCellDate,
                                status: tCellStatus,
                                note: tCellNote.trim() || undefined,
                                photoUrl: tCellPhotoUrl || undefined,
                              });
                              const clsName = teacherCellModal.cls.programTitle;
                              const mNum = teacherCellModal.meetingNumber;
                              setTeacherCellModal(null);
                              onRefresh();
                              showToast(
                                `Presensi pengajar ${clsName} (Pertemuan ${mNum}) tersimpan.`
                              );
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-xl border border-border"
                          >
                            <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
                              <div>
                                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                  Pertemuan {teacherCellModal.meetingNumber} • Presensi Pengajar
                                </span>
                                <h3 className="text-lg font-bold text-ink mt-0.5">
                                  {teacherCellModal.cls.programTitle}
                                </h3>
                                <p className="text-xs text-text-muted">
                                  {teacherCellModal.cls.schedule}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setTeacherCellModal(null)}
                                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted cursor-pointer"
                                aria-label="Tutup"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            </div>

                            {isLocked && (
                              <div className="p-3 rounded-xl bg-primary-soft/60 border border-primary/20 text-xs font-semibold text-primary">
                                Presensi pertemuan ini sudah terisi dan tidak dapat diubah lagi.
                              </div>
                            )}

                            <div>
                              <label className="block text-xs font-semibold text-ink mb-1">
                                Tanggal <span className="text-danger">*</span>
                              </label>
                              <input
                                type="date"
                                value={tCellDate}
                                disabled={isLocked}
                                onClick={(e) => {
                                  if (isLocked) return;
                                  try {
                                    e.currentTarget.showPicker?.();
                                  } catch {
                                    // Abaikan jika tidak didukung
                                  }
                                }}
                                onChange={(e) => setTCellDate(e.target.value)}
                                className="w-full min-h-[40px] px-3.5 rounded-xl border border-border text-xs sm:text-sm outline-none focus:border-primary disabled:bg-bg-muted disabled:text-text-muted cursor-pointer disabled:cursor-default"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-ink mb-2">
                                Status Kehadiran <span className="text-danger">*</span>
                              </label>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                {STATUS_OPTIONS.map((opt) => {
                                  const Icon = opt.icon;
                                  const selected = tCellStatus === opt.id;
                                  return (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      disabled={isLocked}
                                      onClick={() => {
                                        if (isLocked) return;
                                        setTCellStatus(opt.id);
                                        setTCellFormError("");
                                      }}
                                      className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${isLocked ? "cursor-default" : "cursor-pointer"
                                        } ${selected
                                          ? opt.activeClass
                                          : isLocked
                                            ? "bg-bg-muted/50 border-border text-text-muted/60"
                                            : "bg-white border-border text-text-muted hover:text-ink hover:border-primary/40"
                                        }`}
                                    >
                                      <Icon className="w-4 h-4 shrink-0" />
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <label className="block text-xs font-semibold text-ink">
                                Foto Dokumentasi Mengajar{" "}
                                <span className="text-text-muted font-normal">(Opsional)</span>
                              </label>
                              {!isLocked && (
                                <p className="text-[11px] text-text-muted">
                                  Ambil foto langsung lewat kamera HP atau pilih dari galeri (JPG/PNG/WebP, maks 2 MB).
                                </p>
                              )}

                              {!tCellPhotoUrl ? (
                                isLocked ? (
                                  <div className="p-3 rounded-xl border border-border bg-bg-muted/50 text-xs text-text-muted">
                                    Tidak ada foto dokumentasi yang diunggah.
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <label className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-primary/40 bg-primary-soft/30 hover:bg-primary-soft/60 text-primary text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition">
                                      <Camera className="w-4 h-4 shrink-0" />
                                      <span>Buka Kamera HP</span>
                                      <input
                                        type="file"
                                        accept="image/*"
                                        capture="environment"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          setTCellPhotoError("");
                                          if (
                                            !["image/jpeg", "image/png", "image/webp"].includes(
                                              file.type
                                            )
                                          ) {
                                            setTCellPhotoError(
                                              "Format foto harus JPG, PNG, atau WebP."
                                            );
                                            return;
                                          }
                                          if (file.size > 2 * 1024 * 1024) {
                                            setTCellPhotoError("Ukuran foto maksimal 2 MB.");
                                            return;
                                          }
                                          const reader = new FileReader();
                                          reader.onload = () =>
                                            setTCellPhotoUrl(reader.result as string);
                                          reader.readAsDataURL(file);
                                        }}
                                        className="hidden"
                                      />
                                    </label>

                                    <label className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border bg-bg-muted/50 hover:border-primary text-ink text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition">
                                      <Upload className="w-4 h-4 shrink-0" />
                                      <span>Pilih dari Galeri</span>
                                      <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (!file) return;
                                          setTCellPhotoError("");
                                          if (
                                            !["image/jpeg", "image/png", "image/webp"].includes(
                                              file.type
                                            )
                                          ) {
                                            setTCellPhotoError(
                                              "Format foto harus JPG, PNG, atau WebP."
                                            );
                                            return;
                                          }
                                          if (file.size > 2 * 1024 * 1024) {
                                            setTCellPhotoError("Ukuran foto maksimal 2 MB.");
                                            return;
                                          }
                                          const reader = new FileReader();
                                          reader.onload = () =>
                                            setTCellPhotoUrl(reader.result as string);
                                          reader.readAsDataURL(file);
                                        }}
                                        className="hidden"
                                      />
                                    </label>
                                  </div>
                                )
                              ) : (
                                <div className="p-3 rounded-xl border border-border bg-bg-muted/40 flex items-center gap-3">
                                  <img
                                    src={tCellPhotoUrl}
                                    alt="Foto dokumentasi mengajar"
                                    className="w-16 h-16 object-cover rounded-lg border border-border bg-white shrink-0"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-bold text-ink">
                                      Foto dokumentasi terlampir
                                    </p>
                                    <p className="text-[11px] text-success">
                                      {isLocked ? "Tersimpan pada presensi ini" : "Siap disimpan bersama presensi"}
                                    </p>
                                  </div>
                                  {!isLocked && (
                                    <button
                                      type="button"
                                      onClick={() => setTCellPhotoUrl("")}
                                      className="min-h-[36px] px-3 rounded-lg border border-border bg-white hover:bg-danger-soft hover:text-danger text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                      Hapus
                                    </button>
                                  )}
                                </div>
                              )}

                              {tCellPhotoError && (
                                <p
                                  role="alert"
                                  className="text-xs font-semibold text-danger flex items-center gap-1.5"
                                >
                                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                  {tCellPhotoError}
                                </p>
                              )}
                            </div>

                            <div>
                              <label className="block text-xs font-semibold text-ink mb-1">
                                Catatan Pengajar (Opsional)
                              </label>
                              <textarea
                                rows={2}
                                value={tCellNote}
                                disabled={isLocked}
                                onChange={(e) => setTCellNote(e.target.value)}
                                placeholder={
                                  isLocked
                                    ? "Tidak ada catatan."
                                    : "Contoh: Materi berjalan lancar, atau izin berhalangan hadir."
                                }
                                className="w-full p-3 rounded-xl border border-border text-xs sm:text-sm outline-none focus:border-primary resize-none disabled:bg-bg-muted disabled:text-text-muted"
                              />
                            </div>

                            {tCellFormError && (
                              <p
                                role="alert"
                                className="p-3 rounded-xl bg-danger-soft text-danger text-xs font-semibold flex items-center gap-1.5"
                              >
                                <AlertCircle className="w-4 h-4 shrink-0" />
                                {tCellFormError}
                              </p>
                            )}

                            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
                              {isLocked ? (
                                <button
                                  type="button"
                                  onClick={() => setTeacherCellModal(null)}
                                  className="min-h-[42px] px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition cursor-pointer"
                                >
                                  Tutup
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => setTeacherCellModal(null)}
                                    className="min-h-[42px] px-4 rounded-xl border border-border hover:bg-bg-muted text-xs font-semibold text-ink transition cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                  <button
                                    type="submit"
                                    className="min-h-[42px] px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition shadow-sm cursor-pointer"
                                  >
                                    Simpan
                                  </button>
                                </>
                              )}
                            </div>
                          </form>
                        </div>
                      );
                    })()}
                  </div>
                );
              })()}

            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Modal Pop-up Presensi Siswa per Sel (Pertemuan 1–8) */}
      {cellModal && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setCellModal(null)}
        >
          <form
            onSubmit={handleSaveCellAttendance}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-6 space-y-5 shadow-xl border border-border"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Pertemuan {cellModal.meetingNumber} • {cellModal.cls.programTitle}
                </span>
                <h3 className="text-lg font-bold text-ink mt-0.5">
                  {cellModal.student.student.fullName}
                </h3>
                <p className="text-xs text-text-muted">
                  {cellModal.student.student.level} •{" "}
                  {cellModal.student.student.schoolGrade}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCellModal(null)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tanggal */}
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Tanggal <span className="text-danger">*</span>
              </label>
              <input
                type="date"
                value={cellDate}
                onClick={(e) => {
                  try {
                    e.currentTarget.showPicker?.();
                  } catch {
                    // Abaikan jika tidak didukung
                  }
                }}
                onChange={(e) => setCellDate(e.target.value)}
                className="w-full min-h-[40px] px-3.5 rounded-xl border border-border text-xs sm:text-sm outline-none focus:border-primary cursor-pointer"
              />
            </div>

            {/* Status Kehadiran (4 Pilihan Sesuai Gambar) */}
            <div>
              <label className="block text-xs font-semibold text-ink mb-2">
                Status Kehadiran <span className="text-danger">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = cellStatus === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setCellStatus(opt.id);
                        setCellFormError("");
                      }}
                      className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${selected
                        ? opt.activeClass
                        : "bg-white border-border text-text-muted hover:text-ink hover:border-primary/40"
                        }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Foto Dokumentasi Siswa (Kamera HP / Galeri, Opsional) */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-ink">
                Foto Dokumentasi Siswa{" "}
                <span className="text-text-muted font-normal">(Opsional)</span>
              </label>
              <p className="text-[11px] text-text-muted">
                Ambil foto langsung lewat kamera HP atau pilih dari galeri (JPG/PNG/WebP, maks 2 MB).
              </p>

              {!cellPhotoUrl ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <label className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-primary/40 bg-primary-soft/30 hover:bg-primary-soft/60 text-primary text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition">
                    <Camera className="w-4 h-4 shrink-0" />
                    <span>Buka Kamera HP</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleCellPhotoUpload}
                      className="hidden"
                    />
                  </label>

                  <label className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-border bg-bg-muted/50 hover:border-primary text-ink text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition">
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>Pilih dari Galeri</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleCellPhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <div className="p-3 rounded-xl border border-border bg-bg-muted/40 flex items-center gap-3">
                  <img
                    src={cellPhotoUrl}
                    alt="Foto dokumentasi siswa"
                    className="w-16 h-16 object-cover rounded-lg border border-border bg-white shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-ink">
                      Foto dokumentasi terlampir
                    </p>
                    <p className="text-[11px] text-success">
                      Siap disimpan bersama presensi
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCellPhotoUrl("")}
                    className="min-h-[36px] px-3 rounded-lg border border-border bg-white hover:bg-danger-soft hover:text-danger text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    Hapus
                  </button>
                </div>
              )}

              {cellPhotoError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-danger flex items-center gap-1.5"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {cellPhotoError}
                </p>
              )}
            </div>

            {/* Catatan Pengajar (Opsional) */}
            <div>
              <label className="block text-xs font-semibold text-ink mb-1">
                Catatan Pengajar (Opsional)
              </label>
              <textarea
                rows={2}
                value={cellNote}
                onChange={(e) => setCellNote(e.target.value)}
                placeholder="Contoh: Aktif mengikuti sesi, atau izin acara keluarga."
                className="w-full p-3 rounded-xl border border-border text-xs sm:text-sm outline-none focus:border-primary resize-none"
              />
            </div>

            {cellFormError && (
              <p
                role="alert"
                className="p-3 rounded-xl bg-danger-soft text-danger text-xs font-semibold flex items-center gap-1.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                {cellFormError}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => setCellModal(null)}
                className="min-h-[42px] px-4 rounded-xl border border-border hover:bg-bg-muted text-xs font-semibold text-ink transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[42px] px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Semua Jadwal Hari Itu (+N lainnya) */}
      {selectedDayEventsModal && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setSelectedDayEventsModal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-ink">
                  Jadwal Mengajar
                </h3>
                <p className="text-xs text-text-muted">
                  {formatIndoDate(selectedDayEventsModal.dateIso)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDayEventsModal(null)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              {selectedDayEventsModal.classes.map((cls) => (
                <button
                  key={`${selectedDayEventsModal.dateIso}-all-${cls.key}`}
                  type="button"
                  onClick={() => {
                    const dateIso = selectedDayEventsModal.dateIso;
                    setSelectedDayEventsModal(null);
                    setSelectedCalendarEvent({ cls, dateIso });
                  }}
                  className={`w-full h-[30px] px-2.5 rounded-[4px] flex items-center justify-between gap-2 transition hover:brightness-95 ${getProgramSoftPillClass(
                    cls.programId
                  )}`}
                >
                  <span className="text-[11px] font-bold text-slate-700 shrink-0 tabular-nums">
                    {extractTimeLabel(cls.schedule)}
                  </span>
                  <span className="text-xs font-semibold text-slate-700 truncate">
                    {cls.programTitle}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Jadwal Kalender */}
      {selectedCalendarEvent && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setSelectedCalendarEvent(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full ${getProgramBadgeClass(
                    selectedCalendarEvent.cls.programId
                  )}`}
                >
                  {selectedCalendarEvent.cls.programTag}
                </span>
                <h3 className="text-lg font-bold text-ink mt-2">
                  {selectedCalendarEvent.cls.programTitle}
                </h3>
                <p className="text-xs text-text-muted mt-0.5">
                  {formatIndoDate(selectedCalendarEvent.dateIso)} •{" "}
                  {selectedCalendarEvent.cls.schedule}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCalendarEvent(null)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-bg-muted border border-border space-y-2">
              <p className="text-xs font-semibold text-ink">
                Pengajar: {selectedCalendarEvent.cls.teacherName}
              </p>
              <p className="text-xs text-text-muted">
                Siswa terdaftar ({selectedCalendarEvent.cls.students.length}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedCalendarEvent.cls.students.map((st) => (
                  <span
                    key={st.id}
                    className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white border border-border text-ink"
                  >
                    {st.student.fullName} ({st.student.level})
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  const { cls } = selectedCalendarEvent;
                  setSelectedCalendarEvent(null);
                  setDetailClassKey(cls.key);
                  setClassDetailTab("attendance");
                  setActiveTab("classes");
                }}
                className="min-h-[42px] px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold inline-flex items-center gap-1.5 transition shadow-sm cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Buka Presensi Kelas
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Profil Pengajar (Ikon Orang + Info Akun + Reset Kata Sandi) */}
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
              <h3 className="text-lg font-bold text-ink">Profil Akun Pengajar</h3>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <UserCircle2 className="w-10 h-10" />
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-ink truncate">{session.name}</p>
                <p className="text-xs text-text-muted truncate">{session.email}</p>
                <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary-soft text-primary">
                  Pengajar / Tutor NextGen
                </span>
              </div>
            </div>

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
