"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  BIMBEL_PROGRAMS,
  getAllEnrollments,
  getTeacherByProgramId,
} from "@/lib/parent-store";

type ClassStatus = "Aktif" | "Nonaktif";

interface ClassCard {
  key: string;
  programId: string;
  programTitle: string;
  schedule: string;
  teacher: string;
  studentCount: number;
  status: ClassStatus;
}

export function ClassesTab({ onRefresh }: { onRefresh: () => void }) {
  const [classGroups, setClassGroups] = useState<ClassCard[]>(() => {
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
          schedule: s,
          teacher: getTeacherByProgramId(p.id),
          studentCount: countMap.get(key) || 0,
          status: "Aktif",
        });
      }
    }
    return Array.from(map.values());
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);

  // Form fields
  const [programTitle, setProgramTitle] = useState("");
  const [schedule, setSchedule] = useState("");
  const [teacher, setTeacher] = useState("");
  const [status, setStatus] = useState<ClassStatus>("Aktif");
  const [formError, setFormError] = useState("");

  const teacherNames = useMemo(
    () =>
      BIMBEL_PROGRAMS.map((p) => getTeacherByProgramId(p.id)).filter(
        (v, i, a) => a.indexOf(v) === i
      ),
    []
  );

  const openAdd = () => {
    setIsEditing(false);
    setEditingKey(null);
    setProgramTitle("");
    setSchedule("");
    setTeacher(teacherNames[0] ?? "");
    setStatus("Aktif");
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (c: ClassCard) => {
    setIsEditing(true);
    setEditingKey(c.key);
    setProgramTitle(c.programTitle);
    setSchedule(c.schedule);
    setTeacher(c.teacher);
    setStatus(c.status);
    setFormError("");
    setModalOpen(true);
  };

  const close = () => {
    setModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!programTitle.trim() || !schedule.trim() || !teacher.trim()) {
      setFormError("Nama program, jadwal, dan pengajar wajib diisi.");
      return;
    }

    if (isEditing && editingKey) {
      setClassGroups((prev) =>
        prev.map((c) =>
          c.key === editingKey
            ? {
                ...c,
                programTitle: programTitle.trim(),
                schedule: schedule.trim(),
                teacher: teacher.trim(),
                status,
              }
            : c
        )
      );
    } else {
      const newKey = `custom-${Date.now()}`;
      setClassGroups((prev) => [
        ...prev,
        {
          key: newKey,
          programId: "custom",
          programTitle: programTitle.trim(),
          schedule: schedule.trim(),
          teacher: teacher.trim(),
          studentCount: 0,
          status,
        },
      ]);
    }
    close();
    onRefresh();
  };

  const handleDelete = (c: ClassCard) => {
    setClassGroups((prev) => prev.filter((item) => item.key !== c.key));
    onRefresh();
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
          className="inline-flex items-center gap-1.5 min-h-9.5 px-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Tambah Kelas
        </button>
      </div>

      {classGroups.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-10 text-center">
          <p className="text-sm font-semibold text-ink">Belum ada kelas</p>
          <p className="text-xs text-text-muted mt-1">
            Klik Tambah Kelas untuk membuat kelas baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {classGroups.map((c) => (
            <article
              key={c.key}
              className={`bg-white rounded-2xl border border-border border-l-[3px] p-5 ${
                accentFor[c.programId] ?? "border-l-border"
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <span
                  className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight ${
                    badgeFor[c.programId] ?? "bg-bg-muted text-text-muted"
                  }`}
                >
                  {c.programTitle}
                </span>
                {c.status === "Nonaktif" && (
                  <span className="text-[10px] font-bold text-danger">Nonaktif</span>
                )}
              </div>
              <h2 className="text-sm font-bold text-ink leading-snug">{c.schedule}</h2>
              <dl className="mt-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted font-medium">Pengajar</dt>
                  <dd className="text-ink font-semibold">{c.teacher}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted font-medium">Jumlah Siswa</dt>
                  <dd className="text-ink font-bold tabular-nums">{c.studentCount}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-text-muted font-medium">Status</dt>
                  <dd className={c.status === "Aktif" ? "text-success font-bold" : "text-text-muted font-bold"}>
                    {c.status}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="inline-flex items-center gap-1.5 min-h-8.5 px-3 rounded-lg border border-border text-xs font-semibold text-text-muted hover:border-primary hover:text-primary transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit / Atur Pengajar
                </button>
                {c.studentCount === 0 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
                    className="inline-flex items-center gap-1.5 min-h-8.5 px-3 rounded-lg border border-border text-xs font-semibold text-text-muted hover:border-danger hover:text-danger transition focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Hapus
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={close}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="class-modal-title"
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center justify-between">
              <h3 id="class-modal-title" className="text-base font-bold text-ink">
                {isEditing ? "Edit Kelas" : "Tambah Kelas Baru"}
              </h3>
              <button
                type="button"
                onClick={close}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="class-program" className="block text-xs font-semibold text-ink mb-1.5">
                Nama Program <span className="text-danger">*</span>
              </label>
              <input
                id="class-program"
                type="text"
                value={programTitle}
                onChange={(e) => setProgramTitle(e.target.value)}
                placeholder="Contoh: Kelas Coding"
                list="program-suggestions"
                className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <datalist id="program-suggestions">
                {BIMBEL_PROGRAMS.map((p) => (
                  <option key={p.id} value={p.title} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="class-schedule" className="block text-xs font-semibold text-ink mb-1.5">
                Jadwal Sesi <span className="text-danger">*</span>
              </label>
              <input
                id="class-schedule"
                type="text"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
                placeholder="Sabtu Pagi (09.00 - 10.15 WITA)"
                className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <label htmlFor="class-teacher" className="block text-xs font-semibold text-ink mb-1.5">
                Pengajar yang Bertugas <span className="text-danger">*</span>
              </label>
              <select
                id="class-teacher"
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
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
            </div>

            <div>
              <label htmlFor="class-status" className="block text-xs font-semibold text-ink mb-1.5">
                Status Kelas
              </label>
              <select
                id="class-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ClassStatus)}
                className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>

            {formError && (
              <p className="text-xs font-semibold text-danger">{formError}</p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={close}
                className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                {isEditing ? "Simpan Perubahan" : "Tambah Kelas"}
              </button>
            </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
