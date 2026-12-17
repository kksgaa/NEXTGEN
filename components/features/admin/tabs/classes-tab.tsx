"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, MoreVertical, Pencil, Plus, Trash2, X } from "lucide-react";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";
import {
  BIMBEL_PROGRAMS,
  getAllEnrollments,
  getTeacherByProgramId,
} from "@/lib/parent-store";

type ClassStatus = "Aktif" | "Nonaktif";

interface ScheduleSlot {
  hari: string;
  jam_mulai: string;
  jam_selesai: string;
}

interface ClassCard {
  key: string;
  programId: string;
  programTitle: string;
  rawProgram?: string;
  tipeLayanan?: string;
  schedules: string[];
  teacher: string;
  primaryTutor?: string;
  studentCount: number;
  status: ClassStatus;
  kodeKelas?: string;
  jenjangTarget?: string;
  mapelList?: string[];
}

const VALID_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;

function normalizeTime24(raw: string): string | null {
  const cleaned = raw.trim().replace(".", ":");
  const m = /^(\d{1,2}):(\d{2})$/.exec(cleaned);
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2]);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

function parseScheduleText(raw: string): ScheduleSlot {
  const m =
    /^(Senin|Selasa|Rabu|Kamis|Jumat|Sabtu)\s*\(?\s*(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/i.exec(
      raw.trim()
    );
  if (!m) {
    return { hari: "", jam_mulai: "", jam_selesai: "" };
  }
  const hariMatched =
    VALID_DAYS.find((d) => d.toLowerCase() === m[1].toLowerCase()) ?? "";
  const start = `${m[2].padStart(2, "0")}:${m[3]}`;
  const end = `${m[4].padStart(2, "0")}:${m[5]}`;
  return { hari: hariMatched, jam_mulai: start, jam_selesai: end };
}

function buildFallbackClasses(): ClassCard[] {
  const enrollments = getAllEnrollments();
  const countMap = new Map<string, number>();
  for (const e of enrollments) {
    if (e.status !== "approved") continue;
    const key = `${e.programId}__${e.selectedSchedule}`;
    countMap.set(key, (countMap.get(key) || 0) + 1);
  }
  const map = new Map<string, ClassCard>();
  for (const p of BIMBEL_PROGRAMS) {
    for (const s of p.scheduleOptions) {
      const key = `${p.id}__${s}`;
      map.set(key, {
        key,
        programId: p.id,
        programTitle: p.title,
        rawProgram: p.title,
        tipeLayanan: "Reguler",
        schedules: [s],
        teacher: getTeacherByProgramId(p.id),
        primaryTutor: getTeacherByProgramId(p.id),
        studentCount: countMap.get(key) || 0,
        status: "Aktif",
      });
    }
  }
  return Array.from(map.values());
}

export function ClassesTab({ onRefresh }: { onRefresh: () => void }) {
  const [classGroups, setClassGroups] = useState<ClassCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbTutorNames, setDbTutorNames] = useState<string[]>([]);
  const [dbMapelList, setDbMapelList] = useState<
    { kode_mapel: string; nama_mapel: string; kategori_mapel: string }[]
  >([]);
  const [dbProgramNames, setDbProgramNames] = useState<string[]>([]);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      const data = res.ok ? await res.json() : null;
      if (!data || data.source !== "supabase") {
        setClassGroups(buildFallbackClasses());
        return;
      }
      if (Array.isArray(data.tutors) && data.tutors.length > 0) {
        setDbTutorNames(
          (data.tutors as { nama_tutor: string }[]).map((t) => t.nama_tutor)
        );
      }
      if (Array.isArray(data.mapelList)) {
        setDbMapelList(data.mapelList);
      }
      if (!Array.isArray(data.classes) || data.classes.length === 0) {
        setClassGroups(buildFallbackClasses());
        return;
      }
      const progSet = new Set<string>();
      const mapped: ClassCard[] = data.classes.map(
        (k: {
          kode_kelas: string;
          program: string;
          tipe_layanan: string;
          jenjang_target: string;
          tutor_utama: string;
          tutor_pendamping: string | null;
          mapel_list: string[];
          jadwal_list: string[];
          active_students: number;
        }) => {
          if (k.program) progSet.add(k.program);
          const lower = k.program.toLowerCase();
          const pid = lower.includes("coding")
            ? "kelas-coding"
            : lower.includes("calistung")
              ? "kelas-calistung"
              : lower.includes("inggris")
                ? "kelas-inggris"
                : "bimbel-mapel";
          return {
            key: k.kode_kelas,
            kodeKelas: k.kode_kelas,
            programId: pid,
            programTitle: `${k.kode_kelas} · ${k.program} (${k.tipe_layanan})`,
            rawProgram: k.program,
            tipeLayanan: k.tipe_layanan,
            schedules:
              k.jadwal_list && k.jadwal_list.length > 0
                ? k.jadwal_list
                : ["Jadwal sesuai kesepakatan"],
            teacher: k.tutor_pendamping
              ? `${k.tutor_utama} & ${k.tutor_pendamping}`
              : k.tutor_utama,
            primaryTutor: k.tutor_utama,
            studentCount: k.active_students ?? 0,
            status: "Aktif",
            jenjangTarget: k.jenjang_target,
            mapelList: k.mapel_list ?? [],
          };
        }
      );
      setDbProgramNames(Array.from(progSet));
      setClassGroups(mapped);
    } catch {
      setClassGroups(buildFallbackClasses());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingClass, setEditingClass] = useState<ClassCard | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClassCard | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [openMenu, setOpenMenu] = useState<{
    cls: ClassCard;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

  useLockBodyScroll(Boolean(modalOpen || deleteTarget));

  useEffect(() => {
    if (!openMenu) return;
    const closeMenu = () => setOpenMenu(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("scroll", closeMenu, true);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", closeMenu, true);
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  // Unified form fields (Tambah & Edit)
  const [kodeKelasInput, setKodeKelasInput] = useState("");
  const [programTitle, setProgramTitle] = useState("");
  const [serviceType, setServiceType] = useState("Reguler");
  const [jenjangTarget, setJenjangTarget] = useState("SD");
  const [selectedMapels, setSelectedMapels] = useState<string[]>([]);
  const [scheduleSlots, setScheduleSlots] = useState<ScheduleSlot[]>([
    { hari: "Senin", jam_mulai: "16:30", jam_selesai: "18:00" },
  ]);
  const [teacher, setTeacher] = useState("");
  const [status, setStatus] = useState<ClassStatus>("Aktif");
  const [formError, setFormError] = useState("");
  const [savingClass, setSavingClass] = useState(false);

  const nextKodeKelas = useMemo(() => {
    const maxNum = classGroups.reduce((max, c) => {
      const m = /^K(\d+)$/i.exec(c.kodeKelas ?? "");
      return m ? Math.max(max, Number(m[1])) : max;
    }, 0);
    return `K${String(maxNum + 1).padStart(2, "0")}`;
  }, [classGroups]);

  const jenjangOptions = useMemo(() => {
    const fromDb = classGroups
      .map((c) => c.jenjangTarget)
      .filter((j): j is string => Boolean(j));
    const defaults = ["Pra-sekolah/TK", "SD", "SMP", "SMA", "SD,SMP,SMA"];
    return Array.from(new Set([...fromDb, ...defaults]));
  }, [classGroups]);

  const teacherNames = useMemo(() => {
    const base =
      dbTutorNames.length > 0
        ? dbTutorNames
        : BIMBEL_PROGRAMS.map((p) => getTeacherByProgramId(p.id));
    const fromClasses = classGroups.map((c) => c.primaryTutor || c.teacher).filter(Boolean);
    return Array.from(new Set([...base, ...fromClasses]));
  }, [dbTutorNames, classGroups]);

  const openAdd = () => {
    setIsEditing(false);
    setEditingClass(null);
    setKodeKelasInput(nextKodeKelas);
    setProgramTitle("");
    setServiceType("Reguler");
    setJenjangTarget(jenjangOptions[0] ?? "SD");
    setSelectedMapels([]);
    setScheduleSlots([
      { hari: "Senin", jam_mulai: "16:30", jam_selesai: "18:00" },
      { hari: "", jam_mulai: "", jam_selesai: "" },
      { hari: "", jam_mulai: "", jam_selesai: "" },
    ]);
    setTeacher(dbTutorNames[0] ?? teacherNames[0] ?? "");
    setStatus("Aktif");
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (c: ClassCard) => {
    setIsEditing(true);
    setEditingClass(c);
    setKodeKelasInput(c.kodeKelas ?? c.key);
    setProgramTitle(c.rawProgram ?? c.programTitle);
    setServiceType(c.tipeLayanan ?? "Reguler");
    setJenjangTarget(c.jenjangTarget ?? jenjangOptions[0] ?? "SD");
    setSelectedMapels(c.mapelList ? [...c.mapelList] : []);

    const parsedSlots = c.schedules.map(parseScheduleText).filter((s) => s.hari);
    const initialSlots: ScheduleSlot[] =
      parsedSlots.length > 0
        ? parsedSlots
        : [{ hari: "Senin", jam_mulai: "16:30", jam_selesai: "18:00" }];
    setScheduleSlots(initialSlots);
    setTeacher(c.primaryTutor || c.teacher);
    setStatus(c.status);
    setFormError("");
    setModalOpen(true);
  };

  const close = () => {
    if (savingClass) return;
    setModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const normalizedSchedules: ScheduleSlot[] = [];
    for (let i = 0; i < scheduleSlots.length; i++) {
      const s = scheduleSlots[i];
      if (!s.hari && !s.jam_mulai.trim() && !s.jam_selesai.trim()) continue;
      if (!s.hari) {
        setFormError(`Pilih hari untuk Sesi ${i + 1}.`);
        return;
      }
      const start = normalizeTime24(s.jam_mulai);
      const end = normalizeTime24(s.jam_selesai);
      if (!start || !end) {
        setFormError(
          `Format jam Sesi ${i + 1} harus 24 jam HH:MM (contoh: 16:30 dan 18:00).`
        );
        return;
      }
      normalizedSchedules.push({ hari: s.hari, jam_mulai: start, jam_selesai: end });
    }
    const filledSchedules = normalizedSchedules;
    if (!programTitle.trim()) {
      setFormError("Nama program wajib diisi.");
      return;
    }
    if (!serviceType.trim()) {
      setFormError("Tipe layanan wajib diisi.");
      return;
    }
    if (!jenjangTarget.trim()) {
      setFormError("Jenjang wajib dipilih.");
      return;
    }
    if (selectedMapels.length === 0) {
      setFormError("Minimal pilih satu mata pelajaran (mapel).");
      return;
    }
    if (filledSchedules.length === 0) {
      setFormError("Jadwal Sesi 1 (hari, jam mulai, dan jam selesai) wajib diisi.");
      return;
    }
    if (!teacher.trim()) {
      setFormError("Pengajar yang bertugas wajib dipilih.");
      return;
    }

    if (isEditing && editingClass && !editingClass.kodeKelas) {
      // Fallback update lokal jika tidak ada di database
      setClassGroups((prev) =>
        prev.map((c) =>
          c.key === editingClass.key
            ? {
                ...c,
                rawProgram: programTitle.trim(),
                tipeLayanan: serviceType.trim(),
                programTitle: `${programTitle.trim()} (${serviceType.trim()})`,
                jenjangTarget: jenjangTarget.trim(),
                mapelList: [...selectedMapels],
                schedules: filledSchedules.map(
                  (s) => `${s.hari} (${s.jam_mulai} - ${s.jam_selesai} WITA)`
                ),
                teacher: teacher.trim(),
                primaryTutor: teacher.trim(),
                status,
              }
            : c
        )
      );
      setModalOpen(false);
      onRefresh();
      return;
    }

    setSavingClass(true);
    setFormError("");
    try {
      const endpoint = "/api/admin/classes";
      const res = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode_kelas: isEditing ? kodeKelasInput : undefined,
          program: programTitle.trim(),
          tipe_layanan: serviceType.trim(),
          jenjang_target: jenjangTarget.trim(),
          tutor: teacher.trim(),
          mapels: selectedMapels,
          schedules: filledSchedules,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setFormError(
          json.error ||
            (isEditing
              ? "Gagal memperbarui kelas di database."
              : "Gagal menambahkan kelas ke database.")
        );
        return;
      }

      if (isEditing && status !== "Aktif") {
        await loadOverview();
        setClassGroups((prev) =>
          prev.map((c) =>
            c.key === editingClass?.key ? { ...c, status } : c
          )
        );
      } else {
        await loadOverview();
      }
      setModalOpen(false);
      onRefresh();
    } catch {
      setFormError("Terjadi kesalahan jaringan saat menyimpan kelas.");
    } finally {
      setSavingClass(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kodeKelas) {
        const res = await fetch(
          `/api/admin/classes?kode_kelas=${encodeURIComponent(deleteTarget.kodeKelas)}`,
          { method: "DELETE" }
        );
        if (!res.ok) {
          setDeleteTarget(null);
          return;
        }
        await loadOverview();
      } else {
        setClassGroups((prev) => prev.filter((item) => item.key !== deleteTarget.key));
      }
      setDeleteTarget(null);
      onRefresh();
    } finally {
      setDeleting(false);
    }
  };

  const accentFor: Record<string, string> = {
    "bimbel-mapel": "border-l-primary",
    "kelas-coding": "border-l-purple",
    "kelas-calistung": "border-l-accent-strong",
    "kelas-inggris": "border-l-success",
    "pengembangan-karir": "border-l-info",
    custom: "border-l-border",
  };

  const badgeFor: Record<string, string> = {
    "bimbel-mapel": "bg-primary-soft text-primary",
    "kelas-coding": "bg-purple-soft text-purple",
    "kelas-calistung": "bg-accent-soft text-accent-hover",
    "kelas-inggris": "bg-success-soft text-success",
    "pengembangan-karir": "bg-info-soft text-info",
    custom: "bg-bg-muted text-text-muted",
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 text-xs sm:text-sm text-ink">
          Rangkaian kelas aktif berdasarkan program bimbel NextGen.
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 min-h-9.5 px-3.5 rounded-xl bg-accent-strong hover:bg-accent-hover text-white text-xs font-bold transition focus-visible:ring-2 focus-visible:ring-accent-strong focus-visible:outline-none cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Tambah Kelas
        </button>
      </div>

      {loading ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 animate-pulse"
          role="status"
          aria-label="Memuat kelas..."
        >
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-border p-5 space-y-3">
              <div className="h-5 w-24 rounded-full bg-slate-200" />
              <div className="h-6 w-2/3 rounded-lg bg-slate-200" />
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-4/5 rounded bg-slate-100" />
              <div className="h-3 w-3/5 rounded bg-slate-100" />
              <div className="h-9 w-full rounded-xl bg-slate-100 mt-4" />
            </div>
          ))}
        </div>
      ) : classGroups.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-10 text-center">
          <p className="text-sm font-semibold text-ink">Belum ada kelas</p>
          <p className="text-xs text-text-muted mt-1">
            Klik Tambah Kelas untuk membuat kelas baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
          {classGroups.map((c) => (
            <article
              key={c.key}
              className={`bg-white rounded-2xl border border-border border-l-[3px] p-5 flex flex-col justify-between h-full shadow-xs ${
                accentFor[c.programId] ?? "border-l-border"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${
                      badgeFor[c.programId] ?? "bg-bg-muted text-text-muted"
                    }`}
                  >
                    {c.programTitle}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      if (openMenu?.cls.key === c.key) {
                        setOpenMenu(null);
                        return;
                      }
                      const rect = e.currentTarget.getBoundingClientRect();
                      const openUp = rect.bottom + 110 > window.innerHeight;
                      const left = Math.min(
                        window.innerWidth - 200,
                        Math.max(8, rect.right - 192)
                      );
                      setOpenMenu({
                        cls: c,
                        top: openUp ? rect.top - 6 : rect.bottom + 6,
                        left,
                        openUp,
                      });
                    }}
                    aria-label={`Menu aksi untuk ${c.programTitle}`}
                    aria-expanded={openMenu?.cls.key === c.key}
                    className={`h-7 w-7 shrink-0 inline-flex items-center justify-center rounded-lg transition cursor-pointer ${
                      openMenu?.cls.key === c.key
                        ? "bg-bg-muted text-ink"
                        : "text-text-muted hover:text-ink hover:bg-bg-muted"
                    }`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1.5 mb-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted">
                    Jadwal Sesi
                  </p>
                  <ul className="space-y-1">
                    {c.schedules.map((sched, idx) => (
                      <li
                        key={`${c.key}-sched-${idx}`}
                        className="flex items-center gap-2 text-xs text-ink font-semibold bg-bg-muted/60 px-2.5 py-1.5 rounded-lg"
                      >
                        <span className="text-[10px] font-bold text-primary shrink-0">
                          Sesi {idx + 1}
                        </span>
                        <span className="truncate">{sched}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <dl className="space-y-2 text-xs pt-3 border-t border-border/70">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-text-muted font-medium">Pengajar</dt>
                    <dd className="text-ink font-semibold text-right">{c.teacher}</dd>
                  </div>
                  {c.jenjangTarget && (
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-text-muted font-medium">Jenjang</dt>
                      <dd className="text-ink font-semibold text-right">{c.jenjangTarget}</dd>
                    </div>
                  )}
                  {c.mapelList && c.mapelList.length > 0 && (
                    <div className="flex items-start justify-between gap-3">
                      <dt className="text-text-muted font-medium shrink-0">Mapel</dt>
                      <dd className="text-ink font-medium text-right">{c.mapelList.join(", ")}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-text-muted font-medium">Jumlah Siswa</dt>
                    <dd className="text-ink font-bold tabular-nums">{c.studentCount}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-text-muted font-medium">Status</dt>
                    <dd
                      className={`font-bold text-right ${
                        c.status === "Aktif" ? "text-success" : "text-danger"
                      }`}
                    >
                      {c.status}
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal Tambah & Edit Kelas (Terstruktur & 24-Jam) */}
      {modalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4 overflow-hidden"
            onClick={close}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="class-modal-title"
              data-lenis-prevent
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 id="class-modal-title" className="text-base font-bold text-ink">
                    {isEditing ? "Edit Kelas & Atur Pengajar" : "Tambah Kelas Baru"}
                  </h3>
                  <p className="text-xs text-text-muted mt-0.5">
                    Kode Kelas:{" "}
                    <strong className="text-accent-strong">{kodeKelasInput}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cls-kode" className="block text-xs font-semibold text-ink mb-1">
                    Kode Kelas
                  </label>
                  <input
                    id="cls-kode"
                    type="text"
                    readOnly
                    value={kodeKelasInput}
                    className="w-full h-[42px] px-3 rounded-xl border border-border bg-bg-muted text-sm font-bold text-ink"
                  />
                </div>
                <div>
                  <label htmlFor="cls-jenjang" className="block text-xs font-semibold text-ink mb-1">
                    Jenjang <span className="text-danger">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="cls-jenjang"
                      value={jenjangTarget}
                      onChange={(e) => setJenjangTarget(e.target.value)}
                      className="w-full h-[42px] pl-3 pr-9 rounded-xl border border-border bg-white text-sm text-ink appearance-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                    >
                      {jenjangOptions.map((lvl) => (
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
                  <label htmlFor="cls-program" className="block text-xs font-semibold text-ink mb-1">
                    Nama Program <span className="text-danger">*</span>
                  </label>
                  <input
                    id="cls-program"
                    type="text"
                    value={programTitle}
                    onChange={(e) => setProgramTitle(e.target.value)}
                    placeholder="Contoh: Mapel Sekolah"
                    list="db-program-list"
                    className="w-full h-[42px] px-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <datalist id="db-program-list">
                    {(dbProgramNames.length > 0
                      ? dbProgramNames
                      : BIMBEL_PROGRAMS.map((p) => p.title)
                    ).map((p) => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label htmlFor="cls-service" className="block text-xs font-semibold text-ink mb-1">
                    Tipe Pelayanan <span className="text-danger">*</span>
                  </label>
                  <input
                    id="cls-service"
                    type="text"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    placeholder="Reguler / VIP / Privat"
                    className="w-full h-[42px] px-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>

              {/* Pilihan Mapel dari Database */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-ink">
                  Mata Pelajaran (Mapel) <span className="text-danger">*</span>
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {dbMapelList.map((m) => {
                    const active = selectedMapels.includes(m.nama_mapel);
                    return (
                      <button
                        key={m.kode_mapel}
                        type="button"
                        onClick={() =>
                          setSelectedMapels((prev) =>
                            active
                              ? prev.filter((item) => item !== m.nama_mapel)
                              : [...prev, m.nama_mapel]
                          )
                        }
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
                          active
                            ? "bg-primary text-white border-primary"
                            : "bg-white text-ink border-border hover:border-primary"
                        }`}
                      >
                        {m.kode_mapel} · {m.nama_mapel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Jadwal Sesi 24-Jam */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-ink">
                    Jadwal Sesi (Format 24 Jam) <span className="text-danger">*</span>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setScheduleSlots((prev) => [
                        ...prev,
                        { hari: "", jam_mulai: "", jam_selesai: "" },
                      ])
                    }
                    className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Tambah Sesi
                  </button>
                </div>

                {scheduleSlots.map((sch, idx) => (
                  <div
                    key={`sch-row-${idx}`}
                    className="p-2.5 rounded-xl bg-bg-muted/50 border border-border space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-text-muted">
                        Sesi {idx + 1} {idx === 0 ? "(Wajib)" : "(Opsional)"}
                      </span>
                      {scheduleSlots.length > 1 && idx > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setScheduleSlots((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label={`Hapus Sesi ${idx + 1}`}
                          className="text-xs text-text-muted hover:text-danger inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <div className="relative">
                        <select
                          aria-label={`Hari Sesi ${idx + 1}`}
                          value={sch.hari}
                          onChange={(e) =>
                            setScheduleSlots((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, hari: e.target.value } : item
                              )
                            )
                          }
                          className="w-full h-9 pl-2.5 pr-7 rounded-lg border border-border bg-white text-xs text-ink appearance-none outline-none focus:border-primary cursor-pointer"
                        >
                          <option value="">
                            {idx === 0 ? "Pilih Hari *" : "Pilih Hari"}
                          </option>
                          {VALID_DAYS.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted"
                          aria-hidden="true"
                        />
                      </div>

                      <input
                        type="time"
                        aria-label={`Jam Mulai Sesi ${idx + 1}`}
                        value={sch.jam_mulai}
                        onChange={(e) =>
                          setScheduleSlots((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, jam_mulai: e.target.value } : item
                            )
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-border bg-white text-xs text-ink outline-none focus:border-primary tabular-nums"
                      />

                      <input
                        type="time"
                        aria-label={`Jam Selesai Sesi ${idx + 1}`}
                        value={sch.jam_selesai}
                        onChange={(e) =>
                          setScheduleSlots((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, jam_selesai: e.target.value } : item
                            )
                          )
                        }
                        className="w-full h-9 px-2.5 rounded-lg border border-border bg-white text-xs text-ink outline-none focus:border-primary tabular-nums"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="class-teacher" className="block text-xs font-semibold text-ink mb-1">
                    Pengajar yang Bertugas <span className="text-danger">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="class-teacher"
                      value={teacher}
                      onChange={(e) => setTeacher(e.target.value)}
                      className="w-full h-[42px] pl-3 pr-9 rounded-xl border border-border text-sm bg-white text-ink appearance-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                    >
                      <option value="" disabled>
                        Pilih pengajar
                      </option>
                      {teacherNames.map((name) => (
                        <option key={name} value={name}>
                          {name}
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
                  <label htmlFor="class-status" className="block text-xs font-semibold text-ink mb-1">
                    Status Kelas
                  </label>
                  <div className="relative">
                    <select
                      id="class-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ClassStatus)}
                      className="w-full h-[42px] pl-3 pr-9 rounded-xl border border-border text-sm bg-white text-ink appearance-none outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              {formError && (
                <p className="text-xs font-semibold text-danger">{formError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={close}
                  disabled={savingClass}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingClass}
                  className="min-h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer disabled:opacity-50"
                >
                  {savingClass
                    ? "Menyimpan..."
                    : isEditing
                      ? "Simpan Perubahan"
                      : "Tambah Kelas"}
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Modal Konfirmasi Hapus Kelas */}
      {deleteTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4 overflow-hidden"
            onClick={() => !deleting && setDeleteTarget(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-class-title"
              className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 id="delete-class-title" className="text-base font-bold text-ink">
                  Hapus Kelas?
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
                Kelas <strong className="text-ink">{deleteTarget.programTitle}</strong> akan dihapus beserta jadwal dan tautan mapelnya.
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
                  onClick={handleConfirmDelete}
                  className="min-h-10 px-4 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger-hover transition cursor-pointer disabled:opacity-50"
                >
                  {deleting ? "Menghapus..." : "Ya, Hapus"}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Pop-up Menu Aksi Card (Titik Tiga) */}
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
              className="fixed z-50 w-48 rounded-xl border border-border bg-white shadow-lg py-1.5"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const target = openMenu.cls;
                  setOpenMenu(null);
                  openEdit(target);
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
                  const target = openMenu.cls;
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
