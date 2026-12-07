"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, X } from "lucide-react";
import { LogoutConfirmModal } from "@/components/ui/logout-confirm-modal";
import {
  clearSession,
  formatRupiah,
  getAllEnrollments,
  getSession,
  updateEnrollmentStatus,
  type ApprovalStatus,
  type ParentEnrollment,
  type SessionUser,
} from "@/lib/parent-store";

const METHOD_LABELS: Record<ParentEnrollment["payment"]["method"], string> = {
  transfer: "Transfer Bank",
  qris: "QRIS",
  cash: "Cash (Bayar di Tempat)",
};

export default function AdminVerificationPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [enrollments, setEnrollments] = useState<ParentEnrollment[]>([]);
  const [filter, setFilter] = useState<"all" | ApprovalStatus>("all");
  const [previewItem, setPreviewItem] = useState<ParentEnrollment | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ParentEnrollment | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const loadData = useCallback(() => {
    const s = getSession();
    if (!s || s.role !== "admin") {
      router.replace("/login");
      return;
    }
    setSession(s);
    setEnrollments(getAllEnrollments());
  }, [router]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleApprove = (id: string) => {
    const updated = updateEnrollmentStatus(id, "approved", "");
    setEnrollments(updated);
  };

  const handleRejectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    const updated = updateEnrollmentStatus(
      rejectTarget.id,
      "rejected",
      rejectReason.trim() || "Bukti pembayaran tidak valid atau tidak terbaca."
    );
    setEnrollments(updated);
    setRejectTarget(null);
    setRejectReason("");
  };

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    clearSession();
    router.push("/login");
  };

  if (!session) return null;

  const filtered =
    filter === "all" ? enrollments : enrollments.filter((e) => e.status === filter);

  const pendingCount = enrollments.filter((e) => e.status === "pending_approval").length;
  const approvedCount = enrollments.filter((e) => e.status === "approved").length;

  return (
    <div className="min-h-screen bg-bg-muted">
      {/* Header sederhana tanpa badge & ikon berlebih */}
      <header className="sticky top-0 z-30 bg-white border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-baseline gap-2.5">
            <span className="font-poppins font-bold text-xl text-primary tracking-tight">
              /nextgen
            </span>
            <span className="text-sm font-medium text-text-muted">Admin</span>
          </div>

          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="min-h-[38px] px-4 rounded-xl bg-danger hover:bg-danger-hover text-white text-xs font-bold inline-flex items-center gap-2 transition shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            Keluar
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-ink">
              Verifikasi Pendaftaran & Pembayaran
            </h1>
            <p className="text-sm text-text-muted mt-0.5">
              Periksa bukti pembayaran orang tua sebelum menyetujui akses kelas.
            </p>
          </div>

          <p className="text-xs font-semibold text-text-muted tabular-nums">
            Menunggu ACC: <strong className="text-warning">{pendingCount}</strong>{" "}
            &nbsp;·&nbsp; Disetujui:{" "}
            <strong className="text-success">{approvedCount}</strong>
          </p>
        </div>

        {/* Tab Filter Garis Bawah (tanpa pill badge) */}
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
                className={`pb-3 text-sm font-semibold whitespace-nowrap border-b-2 transition ${isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-text-muted hover:text-ink"
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Satu Wadah Tabel Bersih (menggantikan banyak card) */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-border p-10 text-center text-sm text-text-muted">
            Belum ada data pendaftaran pada kategori ini.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-border overflow-hidden shadow-xs">
            {/* Desktop Table */}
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
                          {METHOD_LABELS[item.payment.method]} ·{" "}
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            className="text-primary font-semibold hover:underline"
                          >
                            Lihat bukti
                          </button>
                        </p>
                      </td>

                      <td className="py-4 px-4 align-top whitespace-nowrap">
                        <span
                          className={`text-xs font-bold ${item.status === "approved"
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
                      </td>

                      <td className="py-4 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {item.status !== "approved" && (
                            <button
                              type="button"
                              onClick={() => handleApprove(item.id)}
                              className="min-h-[34px] px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold transition"
                            >
                              ACC
                            </button>
                          )}
                          {item.status !== "rejected" && (
                            <button
                              type="button"
                              onClick={() => setRejectTarget(item)}
                              className="min-h-[34px] px-3 rounded-lg border border-border hover:border-danger hover:text-danger text-xs font-semibold text-text-muted transition"
                            >
                              Tolak
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile List (tanpa card terpisah, cukup garis pemisah) */}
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
                      className={`text-xs font-bold shrink-0 ${item.status === "approved"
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
                      className="text-xs font-semibold text-primary hover:underline"
                    >
                      Lihat bukti pembayaran
                    </button>
                    <div className="flex items-center gap-2">
                      {item.status !== "approved" && (
                        <button
                          type="button"
                          onClick={() => handleApprove(item.id)}
                          className="min-h-[34px] px-3 rounded-lg bg-primary text-white text-xs font-bold"
                        >
                          ACC
                        </button>
                      )}
                      {item.status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => setRejectTarget(item)}
                          className="min-h-[34px] px-3 rounded-lg border border-border text-xs font-semibold text-text-muted"
                        >
                          Tolak
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Modal Bukti Pembayaran */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-ink">
                Bukti Pembayaran - {previewItem.student.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg hover:bg-bg-muted text-text-muted"
                aria-label="Tutup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {previewItem.payment.proofDataUrl ? (
              <img
                src={previewItem.payment.proofDataUrl}
                alt="Bukti pembayaran"
                className="w-full max-h-80 object-contain rounded-xl border border-border bg-bg-muted"
              />
            ) : (
              <div className="p-8 rounded-xl border border-border bg-bg-muted text-center text-sm text-text-muted">
                File demo: <strong>{previewItem.payment.proofFileName}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal Alasan Penolakan */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setRejectTarget(null)}
        >
          <form
            onSubmit={handleRejectSubmit}
            className="bg-white rounded-2xl max-w-md w-full p-5 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-ink">
              Tolak Pendaftaran {rejectTarget.student.fullName}?
            </h3>
            <div>
              <label className="block text-xs font-semibold text-ink mb-1.5">
                Alasan Penolakan
              </label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Contoh: Bukti transfer buram atau nominal belum sesuai."
                className="w-full p-3 rounded-xl border border-border text-sm outline-none focus:border-primary"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="min-h-[40px] px-4 rounded-xl border border-border text-xs font-semibold text-ink"
              >
                Batal
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-danger text-white text-xs font-bold"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </form>
        </div>
      )}

      <LogoutConfirmModal
        open={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}
