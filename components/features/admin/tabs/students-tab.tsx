"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Pencil, Search, UserCircle, X } from "lucide-react";
import {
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

export function StudentsTab() {
  const enrollments = useMemo(() => getAllEnrollments(), []);
  const [query, setQuery] = useState("");
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [editStudent, setEditStudent] = useState<StudentProfile | null>(null);
  const [editGuardian, setEditGuardian] = useState<GuardianProfile | null>(null);
  const [saveMsg, setSaveMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const students = useMemo(() => {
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
      }
    >();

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
          statuses: [e.status],
        });
      }
    }
    return Array.from(map.values());
  }, [enrollments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.guardian.toLowerCase().includes(q) ||
        s.level.toLowerCase().includes(q) ||
        s.schoolGrade.toLowerCase().includes(q)
    );
  }, [students, query]);

  const hasPending = (statuses: string[]) => statuses.includes("pending_approval");
  const hasApproved = (statuses: string[]) => statuses.includes("approved");

  const openEdit = (studentKey: string) => {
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
    setSaveMsg(null);
  };

  const handleSaveEdit = (ev: React.FormEvent) => {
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

    updateChildAndGuardianProfile(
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

    setSaveMsg({ ok: true, text: "Data siswa berhasil disimpan." });
    setEditTarget(null);
    setEditStudent(null);
    setEditGuardian(null);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 text-xs sm:text-sm text-ink">
        Daftar siswa berdasarkan pendaftaran orang tua. Edit data siswa dan wali di sini.
      </div>

      <div className="relative max-w-md">
        <Search
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama siswa, wali, atau jenjang..."
          aria-label="Cari siswa"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
      </div>

      {filtered.length === 0 ? (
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
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filtered.map((s, idx) => (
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
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      {hasApproved(s.statuses) ? (
                        <span className="text-xs font-bold text-success">Disetujui</span>
                      ) : hasPending(s.statuses) ? (
                        <span className="text-xs font-bold text-warning">Menunggu ACC</span>
                      ) : (
                        <span className="text-xs font-bold text-danger">Ditolak</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEdit(s.key)}
                        className="inline-flex items-center gap-1.5 min-h-8.5 px-3 rounded-lg border border-border text-xs font-semibold text-text-muted hover:border-primary hover:text-primary transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                      >
                        <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-border">
            {filtered.map((s) => (
              <div key={s.key} className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {s.name} ({s.level})
                    </p>
                    <p className="text-xs text-text-muted">
                      {s.schoolGrade} · {s.school}
                    </p>
                  </div>
                  {hasApproved(s.statuses) ? (
                    <span className="text-xs font-bold text-success shrink-0">Disetujui</span>
                  ) : hasPending(s.statuses) ? (
                    <span className="text-xs font-bold text-warning shrink-0">Menunggu</span>
                  ) : (
                    <span className="text-xs font-bold text-danger shrink-0">Ditolak</span>
                  )}
                </div>
                <p className="text-xs text-text-muted">Wali: {s.guardian} ({s.phone})</p>
                <p className="text-xs text-text-muted">Program: {s.programs.join(", ")}</p>
                <button
                  type="button"
                  onClick={() => openEdit(s.key)}
                  className="inline-flex items-center gap-1.5 min-h-8.5 px-3 rounded-lg border border-border text-xs font-semibold text-text-muted hover:border-primary hover:text-primary transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  Edit Data Siswa
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Edit Siswa */}
      {editTarget && editStudent && editGuardian &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setEditTarget(null)}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="edit-student-title"
              onSubmit={handleSaveEdit}
              className="bg-white rounded-2xl max-w-2xl w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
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
    </div>
  );
}
