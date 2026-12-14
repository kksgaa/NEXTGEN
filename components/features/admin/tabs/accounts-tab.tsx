"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLockBodyScroll } from "@/lib/use-lock-body-scroll";
import {
  Ban,
  ChevronDown,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";

interface TeacherAccountItem {
  user_id: string;
  email: string;
  nama_lengkap: string;
  tutor_id: string | null;
  nama_tutor: string | null;
  spesialisasi: string | null;
  aktif: boolean;
  sumber_data: string;
  status_verifikasi?: string | null;
  catatan_penolakan?: string | null;
  rejected?: boolean;
  deactivated?: boolean;
}

interface TutorOptionItem {
  tutor_id: string;
  nama_tutor: string;
  spesialisasi: string | null;
}

interface ClassOptionItem {
  kode_kelas: string;
  label: string;
  value: string;
  tutor_utama: string | null;
  tutor_pendamping: string | null;
}

export function AccountsTab({ onRefresh }: { onRefresh: () => void }) {
  const [teacherUsers, setTeacherUsers] = useState<TeacherAccountItem[]>([]);
  const [tutors, setTutors] = useState<TutorOptionItem[]>([]);
  const [classOptions, setClassOptions] = useState<ClassOptionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [pendingSpecMap, setPendingSpecMap] = useState<Record<string, string>>({});

  // Pop-up modal state for editing tutor spesialisasi
  const [specModalTarget, setSpecModalTarget] = useState<TeacherAccountItem | null>(null);
  const [specSlots, setSpecSlots] = useState<string[]>([""]);
  const [specError, setSpecError] = useState<string>("");

  // Pop-up modal state for confirming teacher account rejection / deletion
  const [deleteTarget, setDeleteTarget] = useState<TeacherAccountItem | null>(null);
  const [rejectReason, setRejectReason] = useState<string>("");

  useLockBodyScroll(Boolean(specModalTarget || deleteTarget));

  // Pop-up dropdown menu state for row actions (three-dots menu)
  const [openMenu, setOpenMenu] = useState<{
    teacher: TeacherAccountItem;
    top: number;
    left: number;
    openUp: boolean;
  } | null>(null);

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

  const applyServerTeachers = useCallback((list: TeacherAccountItem[]) => {
    const rawDeactivated = localStorage.getItem("nextgen_deactivated_teachers");
    const deactivatedList: string[] = rawDeactivated ? JSON.parse(rawDeactivated) : [];
    setTeacherUsers(
      list.map((t) => {
        const isRejected =
          !t.aktif && (Boolean(t.rejected) || t.status_verifikasi === "ditolak");
        const isDeactivated =
          !t.aktif &&
          !isRejected &&
          (Boolean(t.deactivated) ||
            t.status_verifikasi === "nonaktif" ||
            deactivatedList.includes(t.email.toLowerCase()));
        return {
          ...t,
          rejected: isRejected,
          deactivated: isDeactivated,
        };
      })
    );
  }, []);

  const loadTeachers = useCallback(async () => {
    try {
      const [teachersRes, overviewRes] = await Promise.all([
        fetch("/api/admin/teachers", { cache: "no-store" }),
        fetch("/api/admin/overview", { cache: "no-store" }),
      ]);

      const data = teachersRes.ok
        ? ((await teachersRes.json()) as {
            source?: "supabase" | "fallback";
            teachers?: TeacherAccountItem[];
            tutors?: TutorOptionItem[];
          })
        : null;

      if (overviewRes.ok) {
        const overviewData = (await overviewRes.json()) as {
          classes?: {
            kode_kelas: string;
            program: string;
            tipe_layanan: string;
            jenjang_target: string;
            tutor_utama?: string | null;
            tutor_pendamping?: string | null;
          }[];
        };
        if (Array.isArray(overviewData.classes)) {
          const opts: ClassOptionItem[] = overviewData.classes.map((c) => {
            const text = `${c.program} (${c.tipe_layanan}) - ${c.jenjang_target}`;
            return {
              kode_kelas: c.kode_kelas,
              label: `${c.kode_kelas} · ${text}`,
              value: `${c.kode_kelas} · ${text}`,
              tutor_utama: c.tutor_utama ?? null,
              tutor_pendamping: c.tutor_pendamping ?? null,
            };
          });
          setClassOptions(opts);
        }
      }

      const list: TeacherAccountItem[] = Array.isArray(data?.teachers) ? [...data.teachers] : [];
      if (Array.isArray(data?.tutors)) setTutors(data.tutors);

      if (data?.source === "supabase") {
        // Supabase is authoritative: purge any stale teacher/deactivated entries from browser cache
        const dbEmailSet = new Set(list.map((s) => s.email.toLowerCase()));
        const rawLocal = localStorage.getItem("nextgen_users");
        if (rawLocal) {
          const localUsers = JSON.parse(rawLocal) as {
            email?: string;
            role?: string;
          }[];
          const cleaned = localUsers.filter(
            (u) => u.role !== "teacher" || (u.email && dbEmailSet.has(u.email.toLowerCase()))
          );
          if (cleaned.length !== localUsers.length) {
            localStorage.setItem("nextgen_users", JSON.stringify(cleaned));
          }
        }
        const rawDeactivated = localStorage.getItem("nextgen_deactivated_teachers");
        if (rawDeactivated) {
          const deactivatedList = JSON.parse(rawDeactivated) as string[];
          const cleanedDeactivated = deactivatedList.filter((e) => dbEmailSet.has(e.toLowerCase()));
          if (cleanedDeactivated.length !== deactivatedList.length) {
            localStorage.setItem(
              "nextgen_deactivated_teachers",
              JSON.stringify(cleanedDeactivated)
            );
          }
        }
      }

      applyServerTeachers(list);
    } catch {
      // Abaikan jika gagal memuat
    } finally {
      setLoading(false);
    }
  }, [applyServerTeachers]);

  useEffect(() => {
    void loadTeachers();
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        void loadTeachers();
      }
    };
    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);
    return () => {
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [loadTeachers]);

  const resolveTeacherClasses = useCallback(
    (teacher: TeacherAccountItem): string[] => {
      const rawSpec = teacher.tutor_id
        ? teacher.spesialisasi ?? ""
        : pendingSpecMap[teacher.user_id] ?? "";
      const tokens = rawSpec
        .split(";")
        .map((s) => s.trim())
        .filter(Boolean);

      if (classOptions.length > 0) {
        const matched = tokens
          .map((tok) => {
            const byExact = classOptions.find(
              (o) =>
                o.value === tok ||
                o.label === tok ||
                o.value.endsWith(` · ${tok}`) ||
                tok.startsWith(`${o.kode_kelas} `)
            );
            return byExact?.value ?? "";
          })
          .filter(Boolean);
        if (matched.length > 0) return Array.from(new Set(matched));

        const tutorName = (teacher.nama_tutor || teacher.nama_lengkap || "").trim().toLowerCase();
        if (tutorName && teacher.tutor_id) {
          const fromDb = classOptions
            .filter(
              (o) =>
                o.tutor_utama?.trim().toLowerCase() === tutorName ||
                o.tutor_pendamping?.trim().toLowerCase() === tutorName
            )
            .map((o) => o.value);
          if (fromDb.length > 0) return fromDb;
        }
        return [];
      }

      return tokens;
    },
    [classOptions, pendingSpecMap]
  );

  const openSpecModal = (teacher: TeacherAccountItem) => {
    const resolved = resolveTeacherClasses(teacher);
    setSpecSlots(resolved.length > 0 ? resolved : [""]);
    setSpecError("");
    setSpecModalTarget(teacher);
  };

  const handleSaveSpecModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!specModalTarget) return;

    if (!specSlots[0]?.trim()) {
      setSpecError("Kelas yang Diajar 1 wajib dipilih terlebih dahulu.");
      return;
    }

    const joined = Array.from(
      new Set(specSlots.map((s) => s.trim()).filter(Boolean))
    ).join("; ");

    if (!specModalTarget.tutor_id) {
      setPendingSpecMap((prev) => ({
        ...prev,
        [specModalTarget.user_id]: joined,
      }));
      setSpecModalTarget(null);
      return;
    }

    setActionLoading(specModalTarget.tutor_id);
    try {
      const res = await fetch("/api/admin/teachers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_spesialisasi",
          tutorId: specModalTarget.tutor_id,
          spesialisasi: joined,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          teachers?: TeacherAccountItem[];
          tutors?: TutorOptionItem[];
        };
        if (Array.isArray(data.teachers)) applyServerTeachers(data.teachers);
        if (Array.isArray(data.tutors)) setTutors(data.tutors);
        setSpecModalTarget(null);
        onRefresh();
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleTeacherAction = async (
    teacher: TeacherAccountItem,
    action: "approve" | "reject"
  ) => {
    setActionLoading(teacher.user_id);
    try {
      const emailLower = teacher.email.toLowerCase();
      const rawDeactivated = localStorage.getItem("nextgen_deactivated_teachers");
      const deactivatedList: string[] = rawDeactivated ? JSON.parse(rawDeactivated) : [];
      const nextDeactivated =
        action === "reject"
          ? Array.from(new Set([...deactivatedList, emailLower]))
          : deactivatedList.filter((e) => e !== emailLower);
      localStorage.setItem("nextgen_deactivated_teachers", JSON.stringify(nextDeactivated));

      const res = await fetch("/api/admin/teachers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: teacher.user_id,
          email: teacher.email,
          name: teacher.nama_lengkap,
          action,
          spesialisasi: pendingSpecMap[teacher.user_id] ?? "",
        }),
      });

      const rawLocal = localStorage.getItem("nextgen_users");
      if (rawLocal) {
        const localUsers = JSON.parse(rawLocal) as { email?: string; aktif?: boolean }[];
        const updatedLocal = localUsers.map((u) =>
          u.email?.toLowerCase() === emailLower
            ? { ...u, aktif: action === "approve" }
            : u
        );
        localStorage.setItem("nextgen_users", JSON.stringify(updatedLocal));
      }

      if (res.ok) {
        const data = (await res.json()) as {
          teachers?: TeacherAccountItem[];
          tutors?: TutorOptionItem[];
        };
        if (Array.isArray(data.teachers)) applyServerTeachers(data.teachers);
        if (Array.isArray(data.tutors)) setTutors(data.tutors);
        onRefresh();
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectRequest = async () => {
    if (!deleteTarget) return;
    setActionLoading(deleteTarget.user_id);
    try {
      const emailLower = deleteTarget.email.toLowerCase();
      const reasonText =
        rejectReason.trim() || "Permintaan pendaftaran akun pengajar ditolak oleh Pengelola.";
      const res = await fetch("/api/admin/teachers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: deleteTarget.user_id,
          email: deleteTarget.email,
          name: deleteTarget.nama_lengkap,
          action: "reject_request",
          reason: reasonText,
        }),
      });

      const rawDeactivated = localStorage.getItem("nextgen_deactivated_teachers");
      if (rawDeactivated) {
        const deactivatedList: string[] = JSON.parse(rawDeactivated);
        localStorage.setItem(
          "nextgen_deactivated_teachers",
          JSON.stringify(deactivatedList.filter((e) => e !== emailLower))
        );
      }

      const rawLocal = localStorage.getItem("nextgen_users");
      if (rawLocal) {
        const localUsers = JSON.parse(rawLocal) as { email?: string; aktif?: boolean }[];
        const updatedLocal = localUsers.map((u) =>
          u.email?.toLowerCase() === emailLower ? { ...u, aktif: false } : u
        );
        localStorage.setItem("nextgen_users", JSON.stringify(updatedLocal));
      }

      if (res.ok) {
        const data = (await res.json()) as {
          teachers?: TeacherAccountItem[];
          tutors?: TutorOptionItem[];
        };
        if (Array.isArray(data.teachers)) applyServerTeachers(data.teachers);
        if (Array.isArray(data.tutors)) setTutors(data.tutors);
        setDeleteTarget(null);
        setRejectReason("");
        onRefresh();
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteTeacher = async () => {
    if (!deleteTarget) return;
    setActionLoading(deleteTarget.user_id);
    try {
      const emailLower = deleteTarget.email.toLowerCase();
      const res = await fetch("/api/admin/teachers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: deleteTarget.user_id,
          tutorId: deleteTarget.tutor_id,
          email: deleteTarget.email,
        }),
      });

      const rawLocal = localStorage.getItem("nextgen_users");
      if (rawLocal) {
        const localUsers = JSON.parse(rawLocal) as { email?: string; role?: string }[];
        const filtered = localUsers.filter(
          (u) => !(u.email?.toLowerCase() === emailLower && u.role === "teacher")
        );
        localStorage.setItem("nextgen_users", JSON.stringify(filtered));
      }

      const rawDeactivated = localStorage.getItem("nextgen_deactivated_teachers");
      if (rawDeactivated) {
        const deactivatedList: string[] = JSON.parse(rawDeactivated);
        localStorage.setItem(
          "nextgen_deactivated_teachers",
          JSON.stringify(deactivatedList.filter((e) => e !== emailLower))
        );
      }

      if (res.ok) {
        const data = (await res.json()) as {
          teachers?: TeacherAccountItem[];
          tutors?: TutorOptionItem[];
        };
        if (Array.isArray(data.teachers)) applyServerTeachers(data.teachers);
        if (Array.isArray(data.tutors)) setTutors(data.tutors);
        setDeleteTarget(null);
        onRefresh();
      }
    } finally {
      setActionLoading(null);
    }
  };

  const pendingCount = teacherUsers.filter(
    (t) => !t.aktif && !t.deactivated && !t.rejected
  ).length;
  const maxTutorNum = tutors.reduce((max, item) => {
    const match = /^T(\d+)$/i.exec(item.tutor_id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);

  let unlinkedOffset = 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 text-xs sm:text-sm text-ink">
          Kelola persetujuan (ACC), status aktif/nonaktif, dan spesialisasi kelas pengajar.
        </div>
        {pendingCount > 0 && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-soft text-accent-hover text-xs font-bold shrink-0">
            <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
            {pendingCount} Menunggu Persetujuan
          </span>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-border p-8 space-y-3 animate-pulse">
          <div className="h-5 bg-bg-muted rounded w-48" />
          <div className="h-12 bg-bg-muted rounded-xl" />
          <div className="h-12 bg-bg-muted rounded-xl" />
        </div>
      ) : teacherUsers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-10 text-center">
          <p className="text-sm font-semibold text-ink">Belum ada data akun pengajar</p>
          <p className="text-xs text-text-muted mt-1">
            Pengajar yang mendaftar melalui halaman registrasi akan muncul di sini untuk diverifikasi.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-bg-muted/70 border-b border-border text-xs font-bold uppercase tracking-wider text-text-muted">
                  <th className="py-3.5 px-4">Pengajar</th>
                  <th className="py-3.5 px-4">Tutor Tertaut</th>
                  <th className="py-3.5 px-4">Spesialisasi Kelas</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 w-12 text-right">
                    <span className="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {teacherUsers.map((t) => {
                  const displayTutorId =
                    t.tutor_id ?? `T${String(maxTutorNum + ++unlinkedOffset).padStart(2, "0")}`;
                  const specItems = resolveTeacherClasses(t);

                  return (
                    <tr key={t.user_id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <p className="font-bold text-ink">{t.nama_lengkap}</p>
                        <p className="text-xs text-text-muted">{t.email}</p>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-semibold text-ink">
                          {displayTutorId} · {t.nama_tutor || t.nama_lengkap}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 min-w-[240px]">
                        {specItems.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {specItems.map((item, idx) => (
                              <span
                                key={`${t.user_id}-spec-${idx}`}
                                className="inline-block px-2 py-0.5 rounded-md bg-bg-muted border border-border text-[11px] font-medium text-ink"
                              >
                                {item}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-text-muted italic">
                            Belum diatur
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {t.aktif ? (
                          <span className="text-xs font-bold text-success">
                            Aktif
                          </span>
                        ) : t.rejected ? (
                          <span className="text-xs font-bold text-danger">
                            Ditolak
                          </span>
                        ) : t.deactivated ? (
                          <span className="text-xs font-bold text-danger">
                            Nonaktif
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-warning">
                            Menunggu Persetujuan
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={actionLoading === t.user_id}
                          onClick={(e) => {
                            if (openMenu?.teacher.user_id === t.user_id) {
                              setOpenMenu(null);
                              return;
                            }
                            const rect = e.currentTarget.getBoundingClientRect();
                            const openUp = rect.bottom + 180 > window.innerHeight;
                            const left = Math.min(
                              window.innerWidth - 216,
                              Math.max(8, rect.right - 208)
                            );
                            setOpenMenu({
                              teacher: t,
                              top: openUp ? rect.top - 6 : rect.bottom + 6,
                              left,
                              openUp,
                            });
                          }}
                          aria-label={`Menu aksi untuk ${t.nama_lengkap}`}
                          aria-expanded={openMenu?.teacher.user_id === t.user_id}
                          className={`h-8 w-8 inline-flex items-center justify-center rounded-lg transition disabled:opacity-50 cursor-pointer ${
                            openMenu?.teacher.user_id === t.user_id
                              ? "bg-bg-muted text-ink"
                              : "text-text-muted hover:text-ink hover:bg-bg-muted"
                          }`}
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Edit Spesialisasi Mengajar */}
      {specModalTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4 overflow-hidden"
            onClick={() => setSpecModalTarget(null)}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="spec-modal-title"
              data-lenis-prevent
              onSubmit={handleSaveSpecModal}
              className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                    Atur Spesialisasi Mengajar
                  </span>
                  <h3 id="spec-modal-title" className="text-base font-bold text-ink mt-0.5">
                    {specModalTarget.nama_lengkap}
                  </h3>
                  <p className="text-xs text-text-muted">
                    Pilih kelas bimbel yang diajar oleh pengajar ini dari daftar kelas.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSpecModalTarget(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted cursor-pointer"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                {specSlots.map((val, idx) => (
                  <div key={`slot-${idx}`} className="flex items-end gap-2">
                    <div className="flex-1">
                      <label
                        htmlFor={`spec-slot-${idx}`}
                        className="block text-xs font-semibold text-ink mb-1.5"
                      >
                        Kelas yang Diajar {idx + 1}{" "}
                        {idx === 0 ? (
                          <span className="text-danger">*</span>
                        ) : (
                          <span className="text-text-muted font-normal">(Opsional)</span>
                        )}
                      </label>
                      <div className="relative">
                        <select
                          id={`spec-slot-${idx}`}
                          value={val}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            setSpecSlots((prev) =>
                              prev.map((item, i) => (i === idx ? nextVal : item))
                            );
                            if (specError) setSpecError("");
                          }}
                          className="w-full h-[42px] pl-3 pr-9 rounded-xl border border-border bg-white text-xs sm:text-sm text-ink appearance-none focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                        >
                          <option value="">-- Pilih Kelas Bimbel --</option>
                          {classOptions.map((opt) => (
                            <option key={opt.kode_kelas} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                      </div>
                    </div>
                    {specSlots.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSpecSlots((prev) => prev.filter((_, i) => i !== idx));
                          if (specError) setSpecError("");
                        }}
                        aria-label={`Hapus kelas ${idx + 1}`}
                        className="h-[42px] w-[42px] shrink-0 inline-flex items-center justify-center rounded-xl border border-border text-text-muted hover:border-danger hover:text-danger transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {specError && (
                <p className="text-xs font-semibold px-3 py-2 rounded-xl bg-danger-soft text-danger">
                  {specError}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  const lastSlot = specSlots[specSlots.length - 1];
                  if (!lastSlot || !lastSlot.trim()) {
                    setSpecError(
                      `Harap pilih Kelas yang Diajar ${specSlots.length} terlebih dahulu sebelum menambah kelas baru.`
                    );
                    return;
                  }
                  setSpecError("");
                  setSpecSlots((prev) => [...prev, ""]);
                }}
                className="w-full min-h-10 rounded-xl border border-dashed border-primary/50 text-primary hover:bg-primary-soft/50 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Tambah Kelas yang Diajar
              </button>

              <div className="flex justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setSpecModalTarget(null)}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={Boolean(actionLoading)}
                  className="min-h-10 px-4 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Modal Konfirmasi Tolak / Hapus Akun */}
      {deleteTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setDeleteTarget(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-teacher-title"
              className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              {!deleteTarget.aktif && !deleteTarget.deactivated && !deleteTarget.rejected ? (
                <>
                  <h3 id="delete-teacher-title" className="text-base font-bold text-ink">
                    Tolak Permintaan Akun?
                  </h3>
                  <p className="text-sm text-text-muted">
                    Permintaan pendaftaran akun <strong>{deleteTarget.nama_lengkap}</strong> ({deleteTarget.email}) akan ditolak. Pengajar akan melihat status penolakan saat memeriksa status persetujuan.
                  </p>
                  <div>
                    <label
                      htmlFor="reject-teacher-reason"
                      className="block text-xs font-semibold text-ink mb-1.5"
                    >
                      Alasan Penolakan <span className="text-text-muted font-normal">(Opsional)</span>
                    </label>
                    <textarea
                      id="reject-teacher-reason"
                      rows={3}
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      placeholder="Contoh: Dokumen kualifikasi belum sesuai kebutuhan kelas."
                      className="w-full px-3 py-2 rounded-xl border border-border text-xs sm:text-sm text-ink outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </>
              ) : (
                <>
                  <h3 id="delete-teacher-title" className="text-base font-bold text-ink">
                    Hapus Akun Pengajar?
                  </h3>
                  <p className="text-sm text-text-muted">
                    Akun <strong>{deleteTarget.nama_lengkap}</strong> ({deleteTarget.email}) akan dihapus dari daftar akun pengajar.
                  </p>
                </>
              )}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDeleteTarget(null);
                    setRejectReason("");
                  }}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={actionLoading === deleteTarget.user_id}
                  onClick={
                    !deleteTarget.aktif && !deleteTarget.deactivated && !deleteTarget.rejected
                      ? handleRejectRequest
                      : handleDeleteTeacher
                  }
                  className="min-h-10 px-4 rounded-xl bg-danger hover:bg-danger-hover text-white text-xs font-bold transition disabled:opacity-50 cursor-pointer"
                >
                  {!deleteTarget.aktif && !deleteTarget.deactivated && !deleteTarget.rejected
                    ? "Ya, Tolak Permintaan"
                    : "Ya, Hapus Akun"}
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
              className="fixed z-50 w-52 rounded-xl border border-border bg-white shadow-lg py-1.5"
            >
              {openMenu.teacher.aktif ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const target = openMenu.teacher;
                    setOpenMenu(null);
                    void handleTeacherAction(target, "reject");
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-ink hover:bg-bg-muted flex items-center gap-2.5 transition cursor-pointer"
                >
                  <Ban className="w-3.5 h-3.5 text-ink" />
                  Nonaktifkan Akun
                </button>
              ) : openMenu.teacher.deactivated ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const target = openMenu.teacher;
                    setOpenMenu(null);
                    void handleTeacherAction(target, "approve");
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-ink hover:bg-bg-muted flex items-center gap-2.5 transition cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-ink" />
                  Aktifkan Akun
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const target = openMenu.teacher;
                    setOpenMenu(null);
                    void handleTeacherAction(target, "approve");
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-ink hover:bg-bg-muted flex items-center gap-2.5 transition cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5 text-ink" />
                  Setujui Permintaan
                </button>
              )}

              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  const target = openMenu.teacher;
                  setOpenMenu(null);
                  openSpecModal(target);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-ink hover:bg-bg-muted flex items-center gap-2.5 transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 text-ink" />
                Edit Spesialisasi
              </button>

              <div className="my-1 border-t border-border" />

              {!openMenu.teacher.aktif && !openMenu.teacher.deactivated && !openMenu.teacher.rejected ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const target = openMenu.teacher;
                    setOpenMenu(null);
                    setRejectReason("");
                    setDeleteTarget(target);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-danger hover:bg-danger-soft flex items-center gap-2.5 transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Tolak Permintaan
                </button>
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    const target = openMenu.teacher;
                    setOpenMenu(null);
                    setDeleteTarget(target);
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs font-semibold text-danger hover:bg-danger-soft flex items-center gap-2.5 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus Akun
                </button>
              )}
            </div>
          </>,
          document.body
        )}
    </div>
  );
}
