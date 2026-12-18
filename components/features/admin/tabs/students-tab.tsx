"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Pencil,
  Search,
  Trash2,
  UserCircle,
  X,
} from "lucide-react";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";
import {
  deleteEnrollment,
  getErrorMessage,
  getChildKey,
  getAllEnrollments,
  updateChildAndGuardianProfile,
  type EducationLevel,
  type GuardianProfile,
  type StudentProfile,
} from "@/lib/parent-store";

const LEVEL_OPTIONS: EducationLevel[] = ["Preschool", "TK", "SD", "SMP", "SMA"];
const RELATIONSHIP_OPTIONS: GuardianProfile["relationship"][] = ["Ibu", "Ayah", "Wali"];

type EditTarget = {
  childKey: string;
  parentEmail: string;
  student: StudentProfile;
  guardian: GuardianProfile;
};

interface DbStudentRecapRow {
  student_code: string;
  nama_lengkap: string;
  orang_tua_id: string;
  nama_orang_tua: string;
  email_orang_tua: string;
  jenjang: string;
  tingkat_kelas: number | null;
  kelas_label: string;
  tgl_pertama_masuk: string;
  tgl_lahir?: string;
  asal_sekolah?: string;
  no_wa?: string;
  alamat?: string;
  status_siswa: string;
  kode_kelas: string;
  program: string;
  status: string;
  total_presensi: number;
  hadir: number;
  alpha: number;
  persen_hadir: number;
  rata_nilai: number | null;
}

interface DbEditFormState {
  student_code: string;
  nama_lengkap: string;
  jenjang: "TK/PAUD" | "SD" | "SMP" | "SMA";
  tingkat_kelas: string;
  kelas_label: string;
  orang_tua_id: string;
  nama_orang_tua: string;
  kode_kelas: string;
  programs: string;
  tgl_pertama_masuk: string;
  tgl_lahir: string;
  asal_sekolah: string;
  no_wa: string;
  alamat: string;
  status_siswa: "aktif" | "berhenti" | "selesai_modul";
}

interface DbClassOption {
  kode_kelas: string;
  program: string;
  tipe_layanan: string;
  jenjang_target: string;
}

const DB_JENJANG_OPTIONS: ("TK/PAUD" | "SD" | "SMP" | "SMA")[] = [
  "TK/PAUD",
  "SD",
  "SMP",
  "SMA",
];

const DB_STATUS_OPTIONS: { value: "aktif" | "berhenti" | "selesai_modul"; label: string }[] = [
  { value: "aktif", label: "Aktif" },
  { value: "berhenti", label: "Berhenti" },
  { value: "selesai_modul", label: "Selesai Modul" },
];

export function StudentsTab() {
  const enrollments = getAllEnrollments();
  const [dbStudents, setDbStudents] = useState<DbStudentRecapRow[]>([]);
  const [dbClasses, setDbClasses] = useState<DbClassOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("all");
  const [pageSize, setPageSize] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [editStudent, setEditStudent] = useState<StudentProfile | null>(null);
  const [editGuardian, setEditGuardian] = useState<GuardianProfile | null>(null);
  const [dbEditForm, setDbEditForm] = useState<DbEditFormState | null>(null);
  const [dbSaving, setDbSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    key: string;
    name: string;
    fromDb?: boolean;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [openMenu, setOpenMenu] = useState<{
    student: { key: string; name: string; fromDb?: boolean };
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  useLockBodyScroll(Boolean(dbEditForm || editTarget || deleteTarget));

  const reloadDbStudents = async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setSaveMsg({
          ok: false,
          text:
            (data && typeof data.error === "string" && data.error) ||
            "Data siswa gagal dimuat dari database.",
        });
        return;
      }
      if (data?.source === "supabase" && Array.isArray(data.studentRecap)) {
        setDbStudents(data.studentRecap);
      }
      if (data?.source === "supabase" && Array.isArray(data.classes)) {
        setDbClasses(data.classes);
      }
    } catch {
      setSaveMsg({
        ok: false,
        text: "Tidak dapat terhubung ke server. Data siswa gagal dimuat.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void reloadDbStudents(true);
  }, []);

  const students = useMemo(() => {
    if (loading) return [];
    const map = new Map<
      string,
      {
        key: string;
        name: string;
        level: string;
        schoolGrade: string;
        school: string;
        guardian: string;
        phone: string;
        programs: string[];
        statuses: string[];
        studentStatus?: string;
        attendanceSummary?: string;
        fromDb?: boolean;
      }
    >();

    if (dbStudents.length > 0) {
      for (const row of dbStudents) {
        const key = row.student_code;
        const progLabel = row.kode_kelas
          ? `${row.kode_kelas} · ${row.program}`
          : row.program || "-";
        const existing = map.get(key);
        const appStatus = row.status_siswa || "aktif";
        const recapText =
          row.total_presensi > 0
            ? `${row.hadir}/${row.total_presensi} hadir (${row.persen_hadir}%)${
                row.rata_nilai !== null ? ` · Nilai ${row.rata_nilai}` : ""
              }`
            : undefined;
        if (existing) {
          if (progLabel !== "-" && !existing.programs.includes(progLabel)) {
            existing.programs.push(progLabel);
          }
          if (!existing.statuses.includes(appStatus)) existing.statuses.push(appStatus);
        } else {
          map.set(key, {
            key,
            name: row.nama_lengkap,
            level: row.jenjang,
            schoolGrade: row.kelas_label,
            school: `Kode: ${row.student_code}`,
            guardian: row.nama_orang_tua,
            phone: row.email_orang_tua || row.orang_tua_id,
            programs: progLabel === "-" ? [] : [progLabel],
            statuses: [appStatus],
            studentStatus: appStatus,
            attendanceSummary: recapText,
            fromDb: true,
          });
        }
      }
      return Array.from(map.values());
    }

    for (const e of enrollments) {
      const key = getChildKey(e.parentEmail, e.student.fullName);
      const existing = map.get(key);
      if (existing) {
        if (!existing.programs.includes(e.programTitle)) {
          existing.programs.push(e.programTitle);
        }
        if (!existing.statuses.includes(e.status)) {
          existing.statuses.push(e.status);
        }
      } else {
        map.set(key, {
          key,
          name: e.student.fullName,
          level: e.student.level,
          schoolGrade: e.student.schoolGrade,
          school: e.student.schoolName,
          guardian: e.guardian.fullName,
          phone: e.guardian.phone,
          programs: [e.programTitle],
          statuses: [e.status === "rejected" ? "berhenti" : "aktif"],
          studentStatus: e.status === "rejected" ? "berhenti" : "aktif",
        });
      }
    }
    return Array.from(map.values());
  }, [enrollments, dbStudents]);

  const programOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of students) {
      for (const p of s.programs) set.add(p);
    }
    return Array.from(set).sort();
  }, [students]);

  const levelOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of students) {
      if (s.level && s.level !== "-") set.add(s.level);
    }
    return Array.from(set);
  }, [students]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (q) {
        const matchQ =
          s.name.toLowerCase().includes(q) ||
          s.guardian.toLowerCase().includes(q) ||
          s.level.toLowerCase().includes(q) ||
          s.schoolGrade.toLowerCase().includes(q) ||
          s.school.toLowerCase().includes(q);
        if (!matchQ) return false;
      }
      if (programFilter !== "all" && !s.programs.includes(programFilter)) {
        return false;
      }
      if (levelFilter !== "all" && s.level !== levelFilter) {
        return false;
      }
      if (statusFilter !== "all" && s.studentStatus !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [students, query, programFilter, statusFilter, levelFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const hasPending = (statuses: string[]) => statuses.includes("pending_approval");
  const hasApproved = (statuses: string[]) => statuses.includes("approved");

  const openEdit = (studentKey: string) => {
    setSaveMsg(null);
    const rowsForStudent = dbStudents.filter((row) => row.student_code === studentKey);
    const dbRow = rowsForStudent[0];
    if (dbRow) {
      const validJenjang = DB_JENJANG_OPTIONS.includes(
        dbRow.jenjang as (typeof DB_JENJANG_OPTIONS)[number]
      )
        ? (dbRow.jenjang as DbEditFormState["jenjang"])
        : "SD";
      const validStatus =
        dbRow.status_siswa === "berhenti" || dbRow.status_siswa === "selesai_modul"
          ? dbRow.status_siswa
          : "aktif";
      const enrolledPrograms = Array.from(
        new Set(
          rowsForStudent
            .map((r) =>
              r.kode_kelas ? `${r.kode_kelas} · ${r.program}` : r.program
            )
            .filter((p) => p && p !== "-")
        )
      ).join(", ");
      const matchedLocal = enrollments.find(
        (item) =>
          (dbRow.email_orang_tua &&
            item.parentEmail.toLowerCase() === dbRow.email_orang_tua.toLowerCase() &&
            item.student.fullName.trim().toLowerCase() === dbRow.nama_lengkap.trim().toLowerCase()) ||
          item.student.fullName.trim().toLowerCase() === dbRow.nama_lengkap.trim().toLowerCase()
      );
      setDbEditForm({
        student_code: dbRow.student_code,
        nama_lengkap: dbRow.nama_lengkap,
        jenjang: validJenjang,
        tingkat_kelas:
          validJenjang === "TK/PAUD" || dbRow.tingkat_kelas === null
            ? ""
            : String(dbRow.tingkat_kelas),
        kelas_label: dbRow.kelas_label === "-" ? "" : dbRow.kelas_label,
        orang_tua_id: dbRow.orang_tua_id,
        nama_orang_tua: dbRow.nama_orang_tua === "-" ? "" : dbRow.nama_orang_tua,
        kode_kelas: dbRow.kode_kelas || "",
        programs: enrolledPrograms || "",
        tgl_pertama_masuk: dbRow.tgl_pertama_masuk || "",
        tgl_lahir: dbRow.tgl_lahir || matchedLocal?.student.birthDate || "",
        asal_sekolah: dbRow.asal_sekolah || matchedLocal?.student.schoolName || "",
        no_wa: dbRow.no_wa || matchedLocal?.guardian.phone || "",
        alamat: dbRow.alamat || matchedLocal?.guardian.address || "",
        status_siswa: validStatus,
      });
      return;
    }

    const childKey = studentKey;
    const e = enrollments.find(
      (item) =>
        getChildKey(item.parentEmail, item.student.fullName) === childKey
    );
    if (!e) return;
    setEditTarget({
      childKey,
      parentEmail: e.parentEmail,
      student: { ...e.student },
      guardian: { ...e.guardian },
    });
    setEditStudent({ ...e.student });
    setEditGuardian({ ...e.guardian });
  };

  const handleSaveDbEdit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!dbEditForm) return;

    if (!dbEditForm.nama_lengkap.trim()) {
      setSaveMsg({ ok: false, text: "Nama lengkap siswa wajib diisi." });
      return;
    }
    if (!dbEditForm.kelas_label.trim()) {
      setSaveMsg({ ok: false, text: "Label kelas wajib diisi." });
      return;
    }
    if (!dbEditForm.tgl_pertama_masuk) {
      setSaveMsg({ ok: false, text: "Tanggal pertama masuk wajib diisi." });
      return;
    }

    const tingkatValue =
      dbEditForm.jenjang === "TK/PAUD" || !dbEditForm.tingkat_kelas.trim()
        ? null
        : Number(dbEditForm.tingkat_kelas);

    setDbSaving(true);
    setSaveMsg(null);
    try {
      const res = await fetch("/api/admin/students", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_code: dbEditForm.student_code,
          nama_lengkap: dbEditForm.nama_lengkap.trim(),
          kode_kelas: dbEditForm.kode_kelas,
          jenjang: dbEditForm.jenjang,
          tingkat_kelas: tingkatValue,
          kelas_label: dbEditForm.kelas_label.trim(),
          tgl_pertama_masuk: dbEditForm.tgl_pertama_masuk,
          tgl_lahir: dbEditForm.tgl_lahir || undefined,
          status_siswa: dbEditForm.status_siswa,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setSaveMsg({
          ok: false,
          text: json.error || "Gagal menyimpan perubahan ke database.",
        });
        return;
      }

      setDbStudents((prev) =>
        prev.map((row) =>
          row.student_code === dbEditForm.student_code
            ? {
                ...row,
                nama_lengkap: dbEditForm.nama_lengkap.trim(),
                jenjang: dbEditForm.jenjang,
                tingkat_kelas: tingkatValue,
                kelas_label: dbEditForm.kelas_label.trim(),
                tgl_pertama_masuk: dbEditForm.tgl_pertama_masuk,
                tgl_lahir: dbEditForm.tgl_lahir,
                status_siswa: dbEditForm.status_siswa,
              }
            : row
        )
      );
      void reloadDbStudents();
      setDbEditForm(null);
      setSaveMsg({
        ok: true,
        text: `Data siswa ${dbEditForm.student_code} berhasil diperbarui di database.`,
      });
    } catch {
      setSaveMsg({ ok: false, text: "Terjadi kesalahan jaringan saat menyimpan." });
    } finally {
      setDbSaving(false);
    }
  };

  const handleSaveEdit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!editTarget || !editStudent || !editGuardian) return;

    if (!editStudent.fullName.trim() || !editStudent.schoolGrade.trim()) {
      setSaveMsg({
        ok: false,
        text: "Nama siswa dan kelas/usia wajib diisi.",
      });
      return;
    }
    if (!editGuardian.fullName.trim() || !editGuardian.phone.trim()) {
      setSaveMsg({
        ok: false,
        text: "Nama wali dan nomor WhatsApp wajib diisi.",
      });
      return;
    }

    try {
      await updateChildAndGuardianProfile(
      editTarget.parentEmail,
      editTarget.student.fullName,
      {
        ...editStudent,
        fullName: editStudent.fullName.trim(),
        schoolGrade: editStudent.schoolGrade.trim(),
        schoolName: editStudent.schoolName.trim(),
      },
      {
        ...editGuardian,
        fullName: editGuardian.fullName.trim(),
        phone: editGuardian.phone.trim(),
        address: editGuardian.address.trim(),
      }
      );
    } catch (err) {
      setSaveMsg({
        ok: false,
        text: getErrorMessage(err, "Data siswa gagal disimpan ke database."),
      });
      return;
    }

    setSaveMsg({ ok: true, text: "Data siswa berhasil disimpan." });
    setEditTarget(null);
    setEditStudent(null);
    setEditGuardian(null);
  };

  const handleConfirmDeleteStudent = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setSaveMsg(null);
    try {
      if (deleteTarget.fromDb) {
        const res = await fetch(
          `/api/admin/students?student_code=${encodeURIComponent(deleteTarget.key)}`,
          { method: "DELETE" }
        );
        const json = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !json.ok) {
          setSaveMsg({
            ok: false,
            text: json.error || "Gagal menghapus data siswa dari database.",
          });
          setDeleteTarget(null);
          return;
        }
        setDbStudents((prev) =>
          prev.filter((row) => row.student_code !== deleteTarget.key)
        );
        setSaveMsg({
          ok: true,
          text: `Data siswa ${deleteTarget.name} berhasil dihapus dari database.`,
        });
      } else {
        const matching = enrollments.filter(
          (item) =>
            getChildKey(item.parentEmail, item.student.fullName) === deleteTarget.key
        );
        for (const item of matching) {
          await deleteEnrollment(item.id);
        }
        setSaveMsg({
          ok: true,
          text: `Data siswa ${deleteTarget.name} berhasil dihapus.`,
        });
      }
      setDeleteTarget(null);
    } catch {
      setSaveMsg({ ok: false, text: "Terjadi kesalahan jaringan saat menghapus." });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col lg:grid lg:grid-cols-[max-content_1fr] lg:items-center gap-3">
        <div className="w-fit max-w-full rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 text-xs sm:text-sm text-ink">
          Daftar siswa berdasarkan pendaftaran orang tua. Edit data siswa di sini.
        </div>
        <div className="hidden lg:block" />

        <div className="relative w-full">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari nama siswa, wali, atau jenjang..."
            aria-label="Cari siswa"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center lg:justify-end gap-2">
          <div className="relative">
            <select
              value={programFilter}
              onChange={(e) => {
                setProgramFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter Program"
              className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-white text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="all">Semua Program</option>
              {programOptions.map((prog) => (
                <option key={prog} value={prog}>
                  {prog}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <select
              value={levelFilter}
              onChange={(e) => {
                setLevelFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter Jenjang"
              className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-white text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="all">Semua Jenjang</option>
              {levelOptions.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted"
              aria-hidden="true"
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter Status"
              className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-white text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
            >
              <option value="all">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="berhenti">Berhenti</option>
              <option value="selesai_modul">Selesai Modul</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted"
              aria-hidden="true"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-text-muted whitespace-nowrap">
              Tampilkan:
            </span>
            <div className="relative">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Jumlah data per halaman"
                className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-border bg-white text-xs font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer tabular-nums"
              >
                <option value={10}>10</option>
                <option value={30}>30</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>

      {saveMsg && !dbEditForm && !editTarget && (
        <div
          className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-xs font-semibold ${
            saveMsg.ok
              ? "bg-success-soft text-success border border-success/20"
              : "bg-danger-soft text-danger border border-danger/20"
          }`}
        >
          <span>{saveMsg.text}</span>
          <button
            type="button"
            onClick={() => setSaveMsg(null)}
            className="p-0.5 rounded hover:bg-black/5 cursor-pointer"
            aria-label="Tutup pesan"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-border p-6 space-y-3 animate-pulse">
          <div className="h-5 bg-bg-muted rounded w-44" />
          <div className="h-12 bg-bg-muted rounded-xl" />
          <div className="h-12 bg-bg-muted rounded-xl" />
          <div className="h-12 bg-bg-muted rounded-xl" />
          <div className="h-12 bg-bg-muted rounded-xl" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-10 text-center">
          <div className="mx-auto w-12 h-12 rounded-full bg-bg-muted flex items-center justify-center mb-3">
            <UserCircle className="w-6 h-6 text-text-muted" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-ink">Siswa tidak ditemukan</p>
          <p className="text-xs text-text-muted mt-1">
            {query
              ? "Coba kata kunci lain atau kosongkan pencarian."
              : "Belum ada data siswa. Tambah pendaftaran di tab Verifikasi Pendaftaran."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-muted/70 border-b border-border text-xs font-bold uppercase tracking-wider text-text-muted">
                  <th className="py-3.5 px-4">Siswa</th>
                  <th className="py-3.5 px-4">Jenjang</th>
                  <th className="py-3.5 px-4">Wali</th>
                  <th className="py-3.5 px-4">Program</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 w-12 text-right">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {paginated.map((s, idx) => (
                  <tr
                    key={s.key}
                    className={idx % 2 === 1 ? "bg-bg-muted/30" : "bg-white"}
                  >
                    <td className="py-4 px-4">
                      <p className="font-bold text-ink">{s.name}</p>
                      <p className="text-xs text-text-muted">{s.school}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-ink">{s.level}</p>
                      <p className="text-xs text-text-muted">{s.schoolGrade}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-medium text-ink">{s.guardian}</p>
                      <p className="text-xs text-text-muted">{s.phone}</p>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-ink">{s.programs.join(", ")}</p>
                      {s.attendanceSummary && (
                        <p className="text-xs text-text-muted mt-0.5">{s.attendanceSummary}</p>
                      )}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {s.studentStatus === "berhenti" ? (
                        <span className="text-xs font-bold text-danger">Berhenti</span>
                      ) : s.studentStatus === "selesai_modul" ? (
                        <span className="text-xs font-bold text-primary">Selesai Modul</span>
                      ) : (
                        <span className="text-xs font-bold text-success">Aktif</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          if (openMenu?.student.key === s.key) {
                            setOpenMenu(null);
                            return;
                          }
                          const rect = e.currentTarget.getBoundingClientRect();
                          const openUp = rect.bottom + 120 > window.innerHeight;
                          const left = Math.min(
                            window.innerWidth - 180,
                            Math.max(8, rect.right - 168)
                          );
                          setOpenMenu({
                            student: { key: s.key, name: s.name, fromDb: s.fromDb },
                            top: openUp ? rect.top - 6 : rect.bottom + 6,
                            left,
                            openUp,
                          });
                        }}
                        aria-label={`Menu aksi untuk ${s.name}`}
                        aria-expanded={openMenu?.student.key === s.key}
                        className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition cursor-pointer ${
                          openMenu?.student.key === s.key
                            ? "bg-bg-muted text-ink"
                            : "text-text-muted hover:text-ink hover:bg-bg-muted"
                        }`}
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-border">
            {paginated.map((s) => (
              <div key={s.key} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-bold text-ink">
                      {s.name} ({s.level})
                    </p>
                    <p className="text-xs text-text-muted">
                      {s.schoolGrade} · {s.school}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      if (openMenu?.student.key === s.key) {
                        setOpenMenu(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      const openUp = rect.bottom + 120 > window.innerHeight;
                      const left = Math.min(
                        window.innerWidth - 180,
                        Math.max(8, rect.right - 168)
                      );
                      setOpenMenu({
                        student: { key: s.key, name: s.name, fromDb: s.fromDb },
                        top: openUp ? rect.top - 6 : rect.bottom + 6,
                        left,
                        openUp,
                      });
                    }}
                    aria-label={`Menu aksi untuk ${s.name}`}
                    aria-expanded={openMenu?.student.key === s.key}
                    className={`h-8 w-8 shrink-0 -mr-1 -mt-0.5 inline-flex items-center justify-center rounded-lg transition cursor-pointer ${
                      openMenu?.student.key === s.key
                        ? "bg-bg-muted text-ink"
                        : "text-text-muted hover:text-ink hover:bg-bg-muted"
                    }`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs text-text-muted">Wali: {s.guardian} ({s.phone})</p>
                <p className="text-xs text-text-muted">Program: {s.programs.join(", ")}</p>
                <div className="flex items-center justify-between pt-1">
                  {s.studentStatus === "berhenti" ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-danger-soft text-danger">
                      Berhenti
                    </span>
                  ) : s.studentStatus === "selesai_modul" ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-primary-soft text-primary">
                      Selesai Modul
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-success-soft text-success">
                      Aktif
                    </span>
                  )}
                  <span className="text-[11px] text-text-muted">Status siswa</span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Bar */}
          <div className="px-4 py-3.5 border-t border-border bg-bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <p className="text-text-muted">
              Menampilkan{" "}
              <strong className="text-ink tabular-nums">
                {(safePage - 1) * pageSize + 1}–{Math.min(safePage * pageSize, filtered.length)}
              </strong>{" "}
              dari <strong className="text-ink tabular-nums">{filtered.length}</strong> siswa
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Halaman sebelumnya"
                className="w-8 h-8 rounded-lg border border-border bg-white flex items-center justify-center text-ink hover:border-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 font-semibold text-ink tabular-nums">
                Halaman {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Halaman berikutnya"
                className="w-8 h-8 rounded-lg border border-border bg-white flex items-center justify-center text-ink hover:border-primary disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Siswa */}
      {editTarget && editStudent && editGuardian &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4 overflow-hidden"
            onClick={() => setEditTarget(null)}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-student-title"
              data-lenis-prevent
              onSubmit={handleSaveEdit}
              className="bg-white rounded-2xl max-w-2xl w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center justify-between">
              <h3 id="edit-student-title" className="text-base font-bold text-ink">
                Edit Data Siswa - {editTarget.student.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Data Siswa */}
            <div>
              <h4 className="text-sm font-bold text-ink mb-3">Data Siswa</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label htmlFor="ed-stu-name" className="block text-xs font-semibold text-ink mb-1">
                    Nama Lengkap <span className="text-danger">*</span>
                  </label>
                  <input
                    id="ed-stu-name"
                    type="text"
                    value={editStudent.fullName}
                    onChange={(e) =>
                      setEditStudent({ ...editStudent, fullName: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label htmlFor="ed-stu-level" className="block text-xs font-semibold text-ink mb-1">
                    Jenjang
                  </label>
                  <select
                    id="ed-stu-level"
                    value={editStudent.level}
                    onChange={(e) =>
                      setEditStudent({
                        ...editStudent,
                        level: e.target.value as EducationLevel,
                      })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    {LEVEL_OPTIONS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ed-stu-grade" className="block text-xs font-semibold text-ink mb-1">
                    Kelas / Usia <span className="text-danger">*</span>
                  </label>
                  <input
                    id="ed-stu-grade"
                    type="text"
                    value={editStudent.schoolGrade}
                    onChange={(e) =>
                      setEditStudent({ ...editStudent, schoolGrade: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label htmlFor="ed-stu-birth" className="block text-xs font-semibold text-ink mb-1">
                    Tanggal Lahir
                  </label>
                  <input
                    id="ed-stu-birth"
                    type="date"
                    value={editStudent.birthDate}
                    onChange={(e) =>
                      setEditStudent({ ...editStudent, birthDate: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  />
                </div>
                <div>
                  <label htmlFor="ed-stu-school" className="block text-xs font-semibold text-ink mb-1">
                    Asal Sekolah
                  </label>
                  <input
                    id="ed-stu-school"
                    type="text"
                    value={editStudent.schoolName}
                    onChange={(e) =>
                      setEditStudent({ ...editStudent, schoolName: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ed-stu-notes" className="block text-xs font-semibold text-ink mb-1">
                    Catatan (Opsional)
                  </label>
                  <input
                    id="ed-stu-notes"
                    type="text"
                    value={editStudent.notes ?? ""}
                    onChange={(e) =>
                      setEditStudent({ ...editStudent, notes: e.target.value })
                    }
                    placeholder="Minat belajar, alergi, atau kebutuhan khusus"
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
            </div>

            {/* Data Wali */}
            <div>
              <h4 className="text-sm font-bold text-ink mb-3">Data Wali</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="ed-grd-name" className="block text-xs font-semibold text-ink mb-1">
                    Nama Lengkap Wali <span className="text-danger">*</span>
                  </label>
                  <input
                    id="ed-grd-name"
                    type="text"
                    value={editGuardian.fullName}
                    onChange={(e) =>
                      setEditGuardian({ ...editGuardian, fullName: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label htmlFor="ed-grd-rel" className="block text-xs font-semibold text-ink mb-1">
                    Hubungan
                  </label>
                  <select
                    id="ed-grd-rel"
                    value={editGuardian.relationship}
                    onChange={(e) =>
                      setEditGuardian({
                        ...editGuardian,
                        relationship: e.target.value as GuardianProfile["relationship"],
                      })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                  >
                    {RELATIONSHIP_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ed-grd-phone" className="block text-xs font-semibold text-ink mb-1">
                    No. WhatsApp <span className="text-danger">*</span>
                  </label>
                  <input
                    id="ed-grd-phone"
                    type="tel"
                    value={editGuardian.phone}
                    onChange={(e) =>
                      setEditGuardian({ ...editGuardian, phone: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div>
                  <label htmlFor="ed-grd-email" className="block text-xs font-semibold text-ink mb-1">
                    Email Wali
                  </label>
                  <input
                    id="ed-grd-email"
                    type="email"
                    value={editGuardian.email}
                    onChange={(e) =>
                      setEditGuardian({ ...editGuardian, email: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ed-grd-addr" className="block text-xs font-semibold text-ink mb-1">
                    Alamat Lengkap
                  </label>
                  <textarea
                    id="ed-grd-addr"
                    rows={2}
                    value={editGuardian.address}
                    onChange={(e) =>
                      setEditGuardian({ ...editGuardian, address: e.target.value })
                    }
                    className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
            </div>

            {saveMsg && (
              <p
                className={`text-xs font-semibold px-3 py-2.5 rounded-xl ${
                  saveMsg.ok
                    ? "bg-success-soft text-success"
                    : "bg-danger-soft text-danger"
                }`}
              >
                {saveMsg.text}
              </p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Simpan Perubahan
              </button>
            </div>
            </form>
          </div>,
          document.body
        )}

      {/* Modal Edit Data Siswa (Supabase public.siswa) */}
      {dbEditForm &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4 overflow-hidden"
            onClick={() => !dbSaving && setDbEditForm(null)}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-db-student-title"
              data-lenis-prevent
              onSubmit={handleSaveDbEdit}
              className="bg-white rounded-2xl max-w-xl w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 id="edit-db-student-title" className="text-base font-bold text-ink">
                    Edit Data Siswa
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">
                    Kode Siswa: <strong className="text-ink">{dbEditForm.student_code}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => !dbSaving && setDbEditForm(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 1. Data Siswa */}
              <div>
                <h4 className="text-sm font-bold text-ink mb-3">Data Siswa</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="db-stu-name"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Nama Lengkap <span className="text-danger">*</span>
                    </label>
                    <input
                      id="db-stu-name"
                      type="text"
                      required
                      value={dbEditForm.nama_lengkap}
                      onChange={(e) =>
                        setDbEditForm({ ...dbEditForm, nama_lengkap: e.target.value })
                      }
                      className="w-full h-[42px] px-3 rounded-xl border border-border text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-jenjang"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Jenjang <span className="text-danger">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="db-stu-jenjang"
                        value={dbEditForm.jenjang}
                        onChange={(e) => {
                          const nextJenjang = e.target.value as DbEditFormState["jenjang"];
                          setDbEditForm({
                            ...dbEditForm,
                            jenjang: nextJenjang,
                            tingkat_kelas:
                              nextJenjang === "TK/PAUD" ? "" : dbEditForm.tingkat_kelas,
                          });
                        }}
                        className="w-full h-[42px] pl-3 pr-9 rounded-xl border border-border bg-white text-sm text-ink appearance-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                      >
                        {DB_JENJANG_OPTIONS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-tingkat"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Tingkat Kelas{" "}
                      <span className="text-text-muted font-normal">(1–12, opsional)</span>
                    </label>
                    <input
                      id="db-stu-tingkat"
                      type="number"
                      min={1}
                      max={12}
                      disabled={dbEditForm.jenjang === "TK/PAUD"}
                      placeholder={
                        dbEditForm.jenjang === "TK/PAUD" ? "Kosong untuk TK/PAUD" : "Mis. 1–6"
                      }
                      value={dbEditForm.tingkat_kelas}
                      onChange={(e) =>
                        setDbEditForm({ ...dbEditForm, tingkat_kelas: e.target.value })
                      }
                      className="w-full h-[42px] px-3 rounded-xl border border-border text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:bg-bg-muted disabled:text-text-muted"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-label"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Label Kelas <span className="text-danger">*</span>
                    </label>
                    <input
                      id="db-stu-label"
                      type="text"
                      required
                      placeholder="Mis. TK A, PAUD, Kelas 1 SD"
                      value={dbEditForm.kelas_label}
                      onChange={(e) =>
                        setDbEditForm({ ...dbEditForm, kelas_label: e.target.value })
                      }
                      className="w-full h-[42px] px-3 rounded-xl border border-border text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-program"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Nama Program
                    </label>
                    <div className="relative">
                      <select
                        id="db-stu-program"
                        value={dbEditForm.kode_kelas}
                        onChange={(e) =>
                          setDbEditForm({ ...dbEditForm, kode_kelas: e.target.value })
                        }
                        className="w-full h-[42px] pl-3 pr-9 rounded-xl border border-border bg-white text-sm text-ink appearance-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                      >
                        <option value="">-- Pilih Program Bimbel --</option>
                        {dbClasses.map((cls) => (
                          <option key={cls.kode_kelas} value={cls.kode_kelas}>
                            {cls.kode_kelas} · {cls.program} ({cls.tipe_layanan})
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted"
                        aria-hidden="true"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-tgl-lahir"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Tanggal Lahir
                    </label>
                    <input
                      id="db-stu-tgl-lahir"
                      type="date"
                      value={dbEditForm.tgl_lahir}
                      onChange={(e) =>
                        setDbEditForm({ ...dbEditForm, tgl_lahir: e.target.value })
                      }
                      className="w-full h-[42px] px-3 rounded-xl border border-border text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-sekolah"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Asal Sekolah
                    </label>
                    <input
                      id="db-stu-sekolah"
                      type="text"
                      readOnly
                      disabled
                      value={dbEditForm.asal_sekolah || "-"}
                      className="w-full h-[42px] px-3 rounded-xl border border-border bg-bg-muted text-sm text-text-muted cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-tgl"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Tanggal Pertama Masuk <span className="text-danger">*</span>
                    </label>
                    <input
                      id="db-stu-tgl"
                      type="date"
                      required
                      value={dbEditForm.tgl_pertama_masuk}
                      onChange={(e) =>
                        setDbEditForm({ ...dbEditForm, tgl_pertama_masuk: e.target.value })
                      }
                      className="w-full h-[42px] px-3 rounded-xl border border-border text-sm text-ink outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-status"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Status Siswa <span className="text-danger">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="db-stu-status"
                        value={dbEditForm.status_siswa}
                        onChange={(e) =>
                          setDbEditForm({
                            ...dbEditForm,
                            status_siswa: e.target.value as DbEditFormState["status_siswa"],
                          })
                        }
                        className="w-full h-[42px] pl-3 pr-9 rounded-xl border border-border bg-white text-sm text-ink appearance-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                      >
                        {DB_STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Data Wali */}
              <div className="pt-4 border-t border-border">
                <h4 className="text-sm font-bold text-ink mb-3">Data Wali</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="db-stu-wali"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Nama Wali
                    </label>
                    <input
                      id="db-stu-wali"
                      type="text"
                      readOnly
                      disabled
                      value={dbEditForm.nama_orang_tua || "-"}
                      className="w-full h-[42px] px-3 rounded-xl border border-border bg-bg-muted text-sm text-text-muted cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="db-stu-wa"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Nomor WhatsApp
                    </label>
                    <input
                      id="db-stu-wa"
                      type="text"
                      readOnly
                      disabled
                      value={dbEditForm.no_wa || "-"}
                      className="w-full h-[42px] px-3 rounded-xl border border-border bg-bg-muted text-sm text-text-muted cursor-not-allowed"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="db-stu-alamat"
                      className="block text-xs font-semibold text-ink mb-1"
                    >
                      Alamat Lengkap
                    </label>
                    <textarea
                      id="db-stu-alamat"
                      rows={2}
                      readOnly
                      disabled
                      value={dbEditForm.alamat || "-"}
                      className="w-full p-3 rounded-xl border border-border bg-bg-muted text-sm text-text-muted cursor-not-allowed resize-none"
                    />
                  </div>
                </div>
              </div>

              {saveMsg && !saveMsg.ok && (
                <p className="text-xs font-semibold px-3 py-2.5 rounded-xl bg-danger-soft text-danger">
                  {saveMsg.text}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  disabled={dbSaving}
                  onClick={() => setDbEditForm(null)}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={dbSaving}
                  className="min-h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover transition cursor-pointer disabled:opacity-50"
                >
                  {dbSaving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Modal Konfirmasi Hapus Siswa */}
      {deleteTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4 overflow-hidden"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-student-title"
              className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 id="delete-student-title" className="text-base font-bold text-ink">
                  Hapus Data Siswa?
                </h3>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-text-muted">
                Data siswa <strong className="text-ink">{deleteTarget.name}</strong> akan dihapus permanen beserta riwayat pendaftaran dan presensinya.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDeleteStudent}
                  className="min-h-10 px-4 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger-hover transition cursor-pointer disabled:opacity-50"
                >
                  {deleting ? "Menghapus..." : "Ya, Hapus"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Pop-up Menu Aksi Baris (Titik Tiga) */}
      {openMenu &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpenMenu(null)}
              aria-hidden="true"
            />
            <div
              role="menu"
              style={{
                top: openMenu.top,
                left: openMenu.left,
                transform: openMenu.openUp ? "translateY(-100%)" : undefined,
              }}
              className="fixed z-50 w-44 rounded-xl border border-border bg-white shadow-lg py-1.5"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const target = openMenu.student;
                  setOpenMenu(null);
                  openEdit(target.key);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-ink hover:bg-bg-muted flex items-center gap-2.5 transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-ink" />
                Edit
              </button>

              <div className="my-1 border-t border-border" />

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const target = openMenu.student;
                  setOpenMenu(null);
                  setDeleteTarget(target);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-danger hover:bg-danger-soft flex items-center gap-2.5 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus
              </button>
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
