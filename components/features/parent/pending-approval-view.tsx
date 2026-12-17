"use client";

import { useState } from "react";
import { RefreshCw, LogOut, FileImage } from "lucide-react";
import {
  type ParentEnrollment,
  type SessionUser,
  formatRupiah,
} from "@/lib/parent-store";

interface PendingApprovalViewProps {
  session: SessionUser;
  enrollments: ParentEnrollment[];
  onRefresh: () => void | Promise<void>;
  onAddAnotherChild?: () => void;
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
  onLogout,
  embedded = false,
}: PendingApprovalViewProps) {
  const latest = enrollments[0];
  const [checking, setChecking] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string>("");

  const handleCheckStatus = async () => {
    if (checking) return;
    setChecking(true);
    setRefreshMessage("");
    try {
      await onRefresh();
      const timeLabel = new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setRefreshMessage(
        `Status pendaftaran berhasil di-refresh (${timeLabel}).`
      );
    } finally {
      setChecking(false);
    }
  };

  const content = (
    <div className="bg-white rounded-2xl border border-border p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-2 ${
              latest?.status === "rejected"
                ? "bg-danger-soft text-danger"
                : "bg-warning-soft text-warning"
            }`}
          >
            {latest?.status === "rejected"
              ? "Pendaftaran Ditolak"
              : "Menunggu Persetujuan Admin"}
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
              : "Terima kasih telah mengirimkan data diri dan bukti pembayaran. Panel Orang Tua akan aktif otomatis setelah Admin menyetujui pendaftaran siswa."}
          </p>
        </div>

        <button
          type="button"
          disabled={checking}
          onClick={handleCheckStatus}
          className="min-h-[42px] px-4 rounded-xl bg-primary-soft text-primary hover:bg-primary hover:text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition shrink-0 disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? "animate-spin" : ""}`} />
          {checking ? "Memeriksa..." : "Periksa Status ACC"}
        </button>
      </div>

      {refreshMessage && (
        <div
          role="status"
          className="px-4 py-2.5 rounded-xl bg-primary-soft/60 border border-primary/20 text-xs font-medium text-primary"
        >
          {refreshMessage}
        </div>
      )}

      {/* Detail Pendaftaran yang Disubmit */}
      <div className="divide-y divide-border border-t border-border">
        {enrollments.map((item) => (
          <div key={item.id} className="pt-5 pb-2 first:pt-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-primary uppercase tracking-wider">
                  {item.programTag}
                </p>
                <h2 className="text-lg font-bold text-ink mt-0.5">
                  {item.student.fullName} - {item.programTitle}
                </h2>
                <p className="text-xs text-text-muted mt-0.5">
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
              <div className="flex items-center gap-3 pt-2">
                <img
                  src={item.payment.proofDataUrl}
                  alt={`Bukti pembayaran ${item.student.fullName}`}
                  className="w-14 h-14 rounded-xl object-cover border border-border bg-bg-muted"
                />
                <div className="text-xs">
                  <p className="font-semibold text-ink">Bukti Pembayaran Terunggah</p>
                  <p className="text-text-muted">{item.payment.proofFileName}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 pt-2 text-xs text-text-muted">
                <FileImage className="w-4 h-4" />
                <span>{item.payment.proofFileName}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  if (embedded) return content;

  return (
    <div className="min-h-screen bg-bg-muted">
      <header className="sticky top-0 z-30 bg-white border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <img
            src="/assets/logo-full.png"
            alt="NextGen"
            className="h-9 sm:h-12 w-auto object-contain"
          />
          <div className="flex items-center gap-3">
            <span className="hidden sm:block text-sm text-text-muted">
              {session.name}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[40px] px-4 rounded-xl bg-danger hover:bg-danger-hover text-white text-sm font-bold inline-flex items-center gap-2 transition shadow-sm cursor-pointer"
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
