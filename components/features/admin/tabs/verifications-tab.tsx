"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Plus, Trash2, X } from "lucide-react";
import {
  BIMBEL_PROGRAMS,
  addParentEnrollment,
  deleteEnrollment,
  formatRupiah,
  getAllEnrollments,
  updateEnrollmentStatus,
  type ApprovalStatus,
  type EducationLevel,
  type ParentEnrollment,
  type PaymentMethod,
} from "@/lib/parent-store";

const METHOD_LABELS: Record<ParentEnrollment["payment"]["method"], string> = {
  transfer: "Transfer Bank",
  qris: "QRIS",
  cash: "Cash (Bayar di Tempat)",
};

interface VerificationsTabProps {
  onRefresh: () => void;
}

export function VerificationsTab({ onRefresh }: VerificationsTabProps) {
  const [enrollments, setEnrollments] = useState<ParentEnrollment[]>(() =>
    getAllEnrollments()
  );
  const [filter, setFilter] = useState<"all" | ApprovalStatus>("all");
  const [previewItem, setPreviewItem] = useState<ParentEnrollment | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ParentEnrollment | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ParentEnrollment | null>(null);
  const [manualOpen, setManualOpen] = useState(false);

  const [mProgramId, setMProgramId] = useState(BIMBEL_PROGRAMS[0].id);
  const [mSchedule, setMSchedule] = useState(BIMBEL_PROGRAMS[0].scheduleOptions[0]);
  const [mStudentName, setMStudentName] = useState("");
  const [mStudentLevel, setMStudentLevel] = useState<EducationLevel>("SD");
  const [mStudentGrade, setMStudentGrade] = useState("");
  const [mStudentBirth, setMStudentBirth] = useState("");
  const [mStudentSchool, setMStudentSchool] = useState("");
  const [mGuardianName, setMGuardianName] = useState("");
  const [mGuardianPhone, setMGuardianPhone] = useState("");
  const [mParentEmail, setMParentEmail] = useState("");
  const [mPaymentMethod, setMPaymentMethod] = useState<PaymentMethod>("cash");
  const [mErrors, setMErrors] = useState<Record<string, string>>({});
  const [mSuccess, setMSuccess] = useState(false);

  const mProgram = BIMBEL_PROGRAMS.find((p) => p.id === mProgramId) ?? BIMBEL_PROGRAMS[0];

  const handleApprove = (id: string) => {
    setEnrollments(updateEnrollmentStatus(id, "approved", ""));
    onRefresh();
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    setEnrollments(deleteEnrollment(deleteTarget.id));
    setDeleteTarget(null);
    onRefresh();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!mStudentName.trim()) errs.studentName = "Nama siswa wajib diisi.";
    if (!mStudentGrade.trim()) errs.studentGrade = "Kelas/usia wajib diisi.";
    if (!mGuardianName.trim()) errs.guardianName = "Nama wali wajib diisi.";
    if (!mGuardianPhone.trim()) errs.guardianPhone = "Nomor WhatsApp wali wajib diisi.";
    if (!mParentEmail.trim()) errs.parentEmail = "Email wali wajib diisi.";
    if (Object.keys(errs).length > 0) {
      setMErrors(errs);
      return;
    }

    const ts = new Date().toISOString().replace(/[:.]/g, "").replace("T", "-");
    const now = new Date().toISOString();
    const newEnrollment: ParentEnrollment = {
      id: `enr-${ts}`,
      parentEmail: mParentEmail.trim(),
      programId: mProgram.id,
      programTitle: mProgram.title,
      programTag: mProgram.tag,
      selectedSchedule: mSchedule,
      student: {
        fullName: mStudentName.trim(),
        level: mStudentLevel,
        schoolGrade: mStudentGrade.trim(),
        birthDate: mStudentBirth,
        schoolName: mStudentSchool.trim(),
      },
      guardian: {
        fullName: mGuardianName.trim(),
        relationship: "Wali",
        phone: mGuardianPhone.trim(),
        email: mParentEmail.trim(),
        address: "",
      },
      payment: {
        id: `PAY-${ts.slice(-6)}`,
        method: mPaymentMethod,
        amount: mProgram.price,
        proofDataUrl: "",
        proofFileName: "manual-admin",
        submittedAt: now,
      },
      status: "approved",
      approvedAt: now,
      createdAt: now,
    };

    setEnrollments(addParentEnrollment(newEnrollment));
    setManualOpen(false);
    setMSuccess(true);
    setMStudentName("");
    setMStudentGrade("");
    setMStudentBirth("");
    setMStudentSchool("");
    setMGuardianName("");
    setMGuardianPhone("");
    setMParentEmail("");
    setMErrors({});
    onRefresh();
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setEnrollments(
      updateEnrollmentStatus(
        rejectTarget.id,
        "rejected",
        rejectReason.trim() || "Bukti pembayaran tidak valid atau tidak terbaca."
      )
    );
    setRejectTarget(null);
    setRejectReason("");
    onRefresh();
  };

  const filtered =
    filter === "all" ? enrollments : enrollments.filter((e) => e.status === filter);

  const pendingCount = enrollments.filter(
    (e) => e.status === "pending_approval"
  ).length;
  const approvedCount = enrollments.filter((e) => e.status === "approved").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 text-xs sm:text-sm text-ink">
          Periksa bukti pembayaran orang tua sebelum menyetujui akses kelas.
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <p className="text-xs font-semibold text-text-muted tabular-nums">
            Menunggu ACC: <strong className="text-warning">{pendingCount}</strong>
            {" · "}Disetujui: <strong className="text-success">{approvedCount}</strong>
          </p>
          <button
            type="button"
            onClick={() => {
              setManualOpen(true);
              setMSuccess(false);
            }}
            className="inline-flex items-center gap-1.5 min-h-9.5 px-3.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs font-bold transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Tambah Manual
          </button>
        </div>
      </div>

      {mSuccess && (
        <div className="rounded-xl bg-success-soft border border-success/30 px-4 py-3 text-xs font-semibold text-success">
          Pendaftaran manual berhasil ditambahkan dan langsung disetujui.
        </div>
      )}

      <div className="flex items-center gap-6 border-b border-border overflow-x-auto">
        {[
          { id: "all" as const, label: "Semua" },
          { id: "pending_approval" as const, label: "Menunggu ACC" },
          { id: "approved" as const, label: "Disetujui" },
          { id: "rejected" as const, label: "Ditolak" },
        ].map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              aria-pressed={isActive}
              className={`pb-3 text-sm font-semibold whitespace-nowrap border-b-2 transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                isActive
                  ? "border-primary text-primary"
                  : "border-transparent text-text-muted hover:text-ink"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-10 text-center text-sm text-text-muted">
          Belum ada data pendaftaran pada kategori ini.
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-border overflow-hidden">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-bg-muted/70 border-b border-border text-xs font-bold uppercase tracking-wider text-text-muted">
                  <th className="py-3.5 px-4">Siswa</th>
                  <th className="py-3.5 px-4">Program & Jadwal</th>
                  <th className="py-3.5 px-4">Wali & Kontak</th>
                  <th className="py-3.5 px-4">Pembayaran</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm">
                {filtered.map((item, idx) => (
                  <tr
                    key={item.id}
                    className={idx % 2 === 1 ? "bg-bg-muted/30" : "bg-white"}
                  >
                    <td className="py-4 px-4 align-top">
                      <p className="font-bold text-ink">{item.student.fullName}</p>
                      <p className="text-xs text-text-muted">
                        {item.student.level} · {item.student.schoolGrade}
                      </p>
                    </td>
                    <td className="py-4 px-4 align-top">
                      <p className="font-semibold text-ink">{item.programTitle}</p>
                      <p className="text-xs text-text-muted">{item.selectedSchedule}</p>
                    </td>
                    <td className="py-4 px-4 align-top">
                      <p className="font-medium text-ink">{item.guardian.fullName}</p>
                      <p className="text-xs text-text-muted">{item.guardian.phone}</p>
                    </td>
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <p className="font-bold text-ink tabular-nums">
                        {formatRupiah(item.payment.amount)}
                      </p>
                      <p className="text-xs text-text-muted">
                        {METHOD_LABELS[item.payment.method]}{" "}
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="text-primary font-semibold hover:underline focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded"
                        >
                          · Lihat bukti
                        </button>
                      </p>
                    </td>
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <span
                        className={`text-xs font-bold ${
                          item.status === "approved"
                            ? "text-success"
                            : item.status === "rejected"
                              ? "text-danger"
                              : "text-warning"
                        }`}
                      >
                        {item.status === "approved"
                          ? "• Disetujui"
                          : item.status === "rejected"
                            ? "• Ditolak"
                            : "• Menunggu ACC"}
                      </span>
                      {item.adminNote && (
                        <p className="text-xs text-text-muted mt-1 max-w-45">
                          {item.adminNote}
                        </p>
                      )}
                    </td>
                    <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {item.status !== "approved" && (
                          <button
                            type="button"
                            onClick={() => handleApprove(item.id)}
                            className="min-h-8.5 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold transition focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                          >
                            ACC
                          </button>
                        )}
                        {item.status !== "rejected" && (
                          <button
                            type="button"
                            onClick={() => setRejectTarget(item)}
                            className="min-h-8.5 px-3 rounded-lg border border-border hover:border-danger hover:text-danger text-xs font-semibold text-text-muted transition focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none"
                          >
                            Tolak
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="min-h-8.5 px-2.5 rounded-lg border border-border text-text-muted hover:border-danger hover:text-danger text-xs transition focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none"
                          aria-label={`Hapus pendaftaran ${item.student.fullName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-border">
            {filtered.map((item) => (
              <div key={item.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {item.student.fullName} ({item.student.level})
                    </p>
                    <p className="text-xs text-text-muted">{item.programTitle}</p>
                  </div>
                  <span
                    className={`text-xs font-bold shrink-0 ${
                      item.status === "approved"
                        ? "text-success"
                        : item.status === "rejected"
                          ? "text-danger"
                          : "text-warning"
                    }`}
                  >
                    {item.status === "approved"
                      ? "Disetujui"
                      : item.status === "rejected"
                        ? "Ditolak"
                        : "Menunggu ACC"}
                  </span>
                </div>
                <p className="text-xs text-text-muted">
                  Wali: {item.guardian.fullName} ({item.guardian.phone}) ·{" "}
                  <strong className="text-ink tabular-nums">
                    {formatRupiah(item.payment.amount)}
                  </strong>{" "}
                  ({METHOD_LABELS[item.payment.method]})
                </p>
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="text-xs font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded"
                  >
                    Lihat bukti pembayaran
                  </button>
                  <div className="flex items-center gap-2">
                    {item.status !== "approved" && (
                      <button
                        type="button"
                        onClick={() => handleApprove(item.id)}
                        className="min-h-8.5 px-3 rounded-lg bg-primary text-white text-xs font-bold focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                      >
                        ACC
                      </button>
                    )}
                    {item.status !== "rejected" && (
                      <button
                        type="button"
                        onClick={() => setRejectTarget(item)}
                        className="min-h-8.5 px-3 rounded-lg border border-border text-xs font-semibold text-text-muted focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none"
                      >
                        Tolak
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="min-h-8.5 px-2.5 rounded-lg border border-border text-text-muted hover:border-danger hover:text-danger text-xs transition focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none"
                      aria-label={`Hapus pendaftaran ${item.student.fullName}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal bukti pembayaran */}
      {previewItem &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setPreviewItem(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="proof-modal-title"
              className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 id="proof-modal-title" className="text-base font-bold text-ink">
                  Bukti Pembayaran - {previewItem.student.fullName}
                </h3>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {previewItem.payment.proofDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewItem.payment.proofDataUrl}
                  alt={`Bukti pembayaran ${previewItem.student.fullName}`}
                  className="w-full max-h-80 object-contain rounded-xl border border-border bg-bg-muted"
                />
              ) : (
                <div className="p-8 rounded-xl border border-border bg-bg-muted text-center text-sm text-text-muted">
                  File demo: <strong>{previewItem.payment.proofFileName}</strong>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}

      {/* Modal alasan penolakan */}
      {rejectTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setRejectTarget(null)}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="reject-modal-title"
              onSubmit={handleRejectSubmit}
              className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 id="reject-modal-title" className="text-base font-bold text-ink">
                Tolak Pendaftaran {rejectTarget.student.fullName}?
              </h3>
              <div>
                <label
                  htmlFor="reject-reason"
                  className="block text-xs font-semibold text-ink mb-1.5"
                >
                  Alasan Penolakan
                </label>
                <textarea
                  id="reject-reason"
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Contoh: Bukti transfer buram atau nominal belum sesuai."
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-10 px-4 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger-hover focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none"
                >
                  Konfirmasi Tolak
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}

      {/* Modal konfirmasi hapus */}
      {deleteTarget &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setDeleteTarget(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-modal-title"
              className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 id="delete-modal-title" className="text-base font-bold text-ink">
                  Hapus Pendaftaran?
                </h3>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                  aria-label="Tutup"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="text-xs text-text-muted">
                Pendaftaran <strong className="text-ink">{deleteTarget.student.fullName}</strong>{" "}
                ({deleteTarget.programTitle}) akan dihapus permanen. Aksi ini tidak dapat dibatalkan.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="min-h-10 px-4 rounded-xl bg-danger text-white text-xs font-bold hover:bg-danger-hover focus-visible:ring-2 focus-visible:ring-danger focus-visible:outline-none"
                >
                  Hapus
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Modal pendaftaran manual */}
      {manualOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
            onClick={() => setManualOpen(false)}
          >
            <form
              role="dialog"
              aria-modal="true"
              aria-labelledby="manual-modal-title"
              onSubmit={handleManualSubmit}
              className="bg-white rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
            <div className="flex items-center justify-between">
              <h3 id="manual-modal-title" className="text-base font-bold text-ink">
                Tambah Pendaftaran Manual
              </h3>
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label htmlFor="m-program" className="block text-xs font-semibold text-ink mb-1">
                  Program <span className="text-danger">*</span>
                </label>
                <select
                  id="m-program"
                  value={mProgramId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    const nextProg = BIMBEL_PROGRAMS.find((p) => p.id === nextId) ?? BIMBEL_PROGRAMS[0];
                    setMProgramId(nextId);
                    setMSchedule(nextProg.scheduleOptions[0]);
                  }}
                  className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  {BIMBEL_PROGRAMS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} - {formatRupiah(p.price)}/bln
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="m-schedule" className="block text-xs font-semibold text-ink mb-1">
                  Jadwal Kelas <span className="text-danger">*</span>
                </label>
                <select
                  id="m-schedule"
                  value={mSchedule}
                  onChange={(e) => setMSchedule(e.target.value)}
                  className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  {mProgram.scheduleOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="m-stu-name" className="block text-xs font-semibold text-ink mb-1">
                  Nama Siswa <span className="text-danger">*</span>
                </label>
                <input
                  id="m-stu-name"
                  type="text"
                  value={mStudentName}
                  onChange={(e) => setMStudentName(e.target.value)}
                  placeholder="Nama lengkap siswa"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.studentName && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.studentName}</p>
                )}
              </div>
              <div>
                <label htmlFor="m-stu-level" className="block text-xs font-semibold text-ink mb-1">
                  Jenjang
                </label>
                <select
                  id="m-stu-level"
                  value={mStudentLevel}
                  onChange={(e) => setMStudentLevel(e.target.value as EducationLevel)}
                  className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  {(["Preschool", "TK", "SD", "SMP", "SMA"] as EducationLevel[]).map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="m-stu-grade" className="block text-xs font-semibold text-ink mb-1">
                  Kelas / Usia <span className="text-danger">*</span>
                </label>
                <input
                  id="m-stu-grade"
                  type="text"
                  value={mStudentGrade}
                  onChange={(e) => setMStudentGrade(e.target.value)}
                  placeholder="Kelas 4 SD / 6 Tahun"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.studentGrade && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.studentGrade}</p>
                )}
              </div>
              <div>
                <label htmlFor="m-stu-birth" className="block text-xs font-semibold text-ink mb-1">
                  Tanggal Lahir
                </label>
                <input
                  id="m-stu-birth"
                  type="date"
                  value={mStudentBirth}
                  onChange={(e) => setMStudentBirth(e.target.value)}
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                />
              </div>
              <div>
                <label htmlFor="m-stu-school" className="block text-xs font-semibold text-ink mb-1">
                  Asal Sekolah
                </label>
                <input
                  id="m-stu-school"
                  type="text"
                  value={mStudentSchool}
                  onChange={(e) => setMStudentSchool(e.target.value)}
                  placeholder="SDN 004 Loa Bakung"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="m-grd-name" className="block text-xs font-semibold text-ink mb-1">
                  Nama Wali <span className="text-danger">*</span>
                </label>
                <input
                  id="m-grd-name"
                  type="text"
                  value={mGuardianName}
                  onChange={(e) => setMGuardianName(e.target.value)}
                  placeholder="Nama lengkap wali/orang tua"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.guardianName && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.guardianName}</p>
                )}
              </div>
              <div>
                <label htmlFor="m-grd-phone" className="block text-xs font-semibold text-ink mb-1">
                  No. WhatsApp <span className="text-danger">*</span>
                </label>
                <input
                  id="m-grd-phone"
                  type="tel"
                  value={mGuardianPhone}
                  onChange={(e) => setMGuardianPhone(e.target.value)}
                  placeholder="0812-0000-1122"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.guardianPhone && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.guardianPhone}</p>
                )}
              </div>
              <div>
                <label htmlFor="m-parent-email" className="block text-xs font-semibold text-ink mb-1">
                  Email Wali <span className="text-danger">*</span>
                </label>
                <input
                  id="m-parent-email"
                  type="email"
                  value={mParentEmail}
                  onChange={(e) => setMParentEmail(e.target.value)}
                  placeholder="wali@email.com"
                  className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
                {mErrors.parentEmail && (
                  <p className="mt-1 text-xs font-medium text-danger">{mErrors.parentEmail}</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="m-pay-method" className="block text-xs font-semibold text-ink mb-1">
                  Metode Pembayaran
                </label>
                <select
                  id="m-pay-method"
                  value={mPaymentMethod}
                  onChange={(e) => setMPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full p-3 rounded-xl border border-border text-sm bg-white outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  <option value="cash">Cash (Bayar di Tempat)</option>
                  <option value="transfer">Transfer Bank</option>
                  <option value="qris">QRIS</option>
                </select>
                <p className="mt-1 text-[11px] text-text-muted">
                  Pendaftaran manual langsung berstatus <strong className="text-success">Disetujui</strong>.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setManualOpen(false)}
                className="min-h-10 px-4 rounded-xl border border-border text-xs font-semibold text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-10 px-4 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                Tambah & Setujui
              </button>
            </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
