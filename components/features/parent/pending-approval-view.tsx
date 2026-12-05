"use client";

import {
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCw,
  LogOut,
  Plus,
  FileImage,
} from "lucide-react";
import {
  type ParentEnrollment,
  type SessionUser,
  formatRupiah,
} from "@/lib/parent-store";

interface PendingApprovalViewProps {
  session: SessionUser;
  enrollments: ParentEnrollment[];
  onRefresh: () => void;
  onAddAnotherChild: () => void;
  onLogout: () => void;
  embedded?: boolean;
}

const METHOD_LABELS: Record<ParentEnrollment["payment"]["method"], string> = {
  transfer: "Transfer Bank",
  qris: "QRIS",
  cash: "Cash (Bayar di Tempat)",
};

export function PendingApprovalView({
  session,
  enrollments,
  onRefresh,
  onAddAnotherChild,
  onLogout,
  embedded = false,
}: PendingApprovalViewProps) {
  const latest = enrollments[0];

  const content = (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-border p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                latest?.status === "rejected"
                  ? "bg-danger-soft text-danger"
                  : "bg-warning-soft text-warning"
              }`}
            >
              {latest?.status === "rejected" ? (
                <XCircle className="w-6 h-6" />
              ) : (
                <Clock className="w-6 h-6" />
              )}
            </div>
            <div>
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-2 ${
                  latest?.status === "rejected"
                    ? "bg-danger-soft text-danger"
                    : "bg-warning-soft text-warning"
                }`}
              >
                {latest?.status === "rejected"
                  ? "Pendaftaran Ditolak"
                  : "Menunggu ACC Admin"}
              </span>
              <h1 className="text-xl sm:text-2xl font-bold text-ink">
                {latest?.status === "rejected"
                  ? "Bukti Pembayaran Perlu Diperbaiki"
                  : "Pendaftaran Sedang Diverifikasi Admin"}
              </h1>
              <p className="text-sm text-text-muted mt-1">
                {latest?.status === "rejected"
                  ? latest.adminNote ||
                    "Silakan periksa kembali bukti pembayaran dan ajukan pendaftaran ulang."
                  : "Terima kasih telah mengirimkan data diri dan bukti pembayaran. Panel Orang Tua akan aktif otomatis setelah Admin meng-ACC bukti pembayaran Anda."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[44px] px-4 rounded-xl bg-primary-soft text-primary hover:bg-primary hover:text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            Periksa Status ACC
          </button>
        </div>

        {/* Alur Status */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-6">
          {[
            { label: "Akun Orang Tua", done: true },
            { label: "Pilih Bimbel & Data Diri", done: true },
            { label: "Bukti Pembayaran Terkirim", done: true },
            {
              label:
                latest?.status === "rejected" ? "Verifikasi Ditolak" : "Menunggu ACC Admin",
              done: false,
              rejected: latest?.status === "rejected",
            },
          ].map((step) => (
            <div
              key={step.label}
              className={`p-3 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                step.rejected
                  ? "bg-danger-soft/60 border-danger/20 text-danger"
                  : step.done
                  ? "bg-success-soft/60 border-success/20 text-success"
                  : "bg-warning-soft/60 border-warning/20 text-warning"
              }`}
            >
              {step.rejected ? (
                <XCircle className="w-4 h-4 shrink-0" />
              ) : step.done ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <Clock className="w-4 h-4 shrink-0" />
              )}
              <span>{step.label}</span>
            </div>
          ))}
        </div>

        {/* Detail Pendaftaran yang Disubmit */}
        {enrollments.map((item) => (
          <div
            key={item.id}
            className="p-4 sm:p-5 rounded-2xl bg-bg-muted border border-border mt-4 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-primary uppercase tracking-wider">
                  {item.programTag}
                </p>
                <h2 className="text-lg font-bold text-ink">
                  {item.student.fullName} — {item.programTitle}
                </h2>
                <p className="text-xs text-text-muted">
                  Jenjang {item.student.level} ({item.student.schoolGrade}) •{" "}
                  {item.selectedSchedule}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-text-muted">
                  Metode: {METHOD_LABELS[item.payment.method]}
                </p>
                <p className="text-base font-bold text-ink tabular-nums">
                  {formatRupiah(item.payment.amount)}
                </p>
              </div>
            </div>

            {item.payment.proofDataUrl ? (
              <div className="flex items-center gap-3 pt-3 border-t border-border">
                <img
                  src={item.payment.proofDataUrl}
                  alt={`Bukti pembayaran ${item.student.fullName}`}
                  className="w-16 h-16 rounded-xl object-cover border border-border bg-white"
                />
                <div className="text-xs">
                  <p className="font-semibold text-ink">Bukti Pembayaran Terunggah</p>
                  <p className="text-text-muted">{item.payment.proofFileName}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 pt-3 border-t border-border text-xs text-text-muted">
                <FileImage className="w-4 h-4" />
                <span>{item.payment.proofFileName}</span>
              </div>
            )}
          </div>
        ))}

        <div className="mt-6 pt-5 border-t border-border flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onAddAnotherChild}
            className="min-h-[44px] px-4 rounded-xl border border-primary text-primary hover:bg-primary-soft font-semibold text-sm inline-flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            Daftarkan Anak Lain
          </button>

          {!embedded && (
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[44px] px-4 rounded-xl border border-danger/30 text-danger hover:bg-danger-soft font-semibold text-sm inline-flex items-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          )}
        </div>
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-bg-muted">
      <header className="sticky top-0 z-30 bg-white border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-poppins font-bold text-xl text-primary tracking-tight">
              /nextgen
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-warning-soft text-warning">
              Menunggu Verifikasi
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-text-muted">
              {session.name}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[40px] px-3.5 rounded-xl border border-danger/30 text-sm font-semibold text-danger hover:bg-danger-soft transition inline-flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              Keluar
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">{content}</main>
    </div>
  );
}
