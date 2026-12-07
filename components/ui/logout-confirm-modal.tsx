"use client";

interface LogoutConfirmModalProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LogoutConfirmModal({
  open,
  onCancel,
  onConfirm,
}: LogoutConfirmModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-confirm-title"
    >
      <div
        className="bg-white rounded-2xl max-w-sm w-full px-7 py-8 shadow-2xl text-center space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto w-16 h-16 rounded-full bg-[#FDE4E6] flex items-center justify-center">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="w-8 h-8 text-[#E13B48]"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
        </div>

        <div className="space-y-2">
          <h3
            id="logout-confirm-title"
            className="text-lg font-bold text-ink"
          >
            Keluar dari Akun?
          </h3>
          <p className="text-sm text-text-muted leading-relaxed">
            Apakah Anda yakin ingin keluar dari akun ini?
            <br />
            Anda perlu login kembali untuk mengakses halaman ini.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-medium text-ink transition"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[44px] px-4 rounded-xl bg-danger hover:bg-danger-hover text-white text-sm font-semibold transition shadow-sm"
          >
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
}
