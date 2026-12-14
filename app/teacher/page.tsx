"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, Clock, LogOut, RefreshCw, XCircle } from "lucide-react";
import {
  clearSession,
  getAllEnrollments,
  getSession,
  restoreSessionFromCookie,
  setSession as saveSession,
  syncSessionCookie,
  syncStoreFromBackend,
  type ParentEnrollment,
  type SessionUser,
  type TeacherApprovalStatus,
} from "@/lib/parent-store";
import { TeacherPanel } from "@/components/features/teacher/teacher-panel";
import { LogoutConfirmModal } from "@/components/ui/logout-confirm-modal";

export default function TeacherPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [enrollments, setEnrollments] = useState<ParentEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<string>("");
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const purgeDeletedAccountAndRedirect = useCallback(async (email: string) => {
    try {
      const emailLower = email.trim().toLowerCase();
      const rawLocal = localStorage.getItem("nextgen_users");
      if (rawLocal) {
        const parsed = JSON.parse(rawLocal) as { email?: string; role?: string }[];
        const cleaned = parsed.filter(
          (u) => !(u.email?.toLowerCase() === emailLower && u.role === "teacher")
        );
        localStorage.setItem("nextgen_users", JSON.stringify(cleaned));
      }
      const rawDeactivated = localStorage.getItem("nextgen_deactivated_teachers");
      if (rawDeactivated) {
        const list = JSON.parse(rawDeactivated) as string[];
        localStorage.setItem(
          "nextgen_deactivated_teachers",
          JSON.stringify(list.filter((e) => e !== emailLower))
        );
      }
    } catch {
      // Abaikan jika storage tidak tersedia
    }
    setSession(null);
    await clearSession();
    window.location.assign("/login");
  }, []);

  const checkLiveApproval = useCallback(
    async (currentSession: SessionUser, manual = false): Promise<boolean> => {
      setCheckingStatus(true);
      if (manual) setStatusFeedback("");
      try {
        const res = await fetch(
          `/api/teacher/status?email=${encodeURIComponent(currentSession.email)}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = (await res.json()) as {
            found?: boolean;
            aktif?: boolean;
            status?: TeacherApprovalStatus | "not_found";
            name?: string;
            reason?: string;
          };

          // Jika akun sudah dihapus dari database, langsung hapus semua sesi & jejak tanpa konfirmasi
          if (data.found === false || data.status === "not_found") {
            await purgeDeletedAccountAndRedirect(currentSession.email);
            return false;
          }

          const resolvedStatus: TeacherApprovalStatus =
            data.status === "approved" || data.aktif
              ? "approved"
              : data.status === "rejected"
                ? "rejected"
                : data.status === "deactivated"
                  ? "deactivated"
                  : "pending";

          const resolvedReason =
            resolvedStatus === "rejected"
              ? data.reason || "Permintaan pendaftaran akun pengajar Anda ditolak oleh Pengelola."
              : undefined;

          const updated: SessionUser = {
            ...currentSession,
            name: data.name || currentSession.name,
            aktif: resolvedStatus === "approved",
            approvalStatus: resolvedStatus,
            rejectionReason: resolvedReason,
          };
          saveSession(updated);
          void syncSessionCookie(updated);
          setSession(updated);

          if (manual) {
            const timeLabel = new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            });
            if (resolvedStatus === "pending") {
              setStatusFeedback(
                `Status diperiksa (${timeLabel}). Akun Anda masih menunggu persetujuan Pengelola.`
              );
            } else if (resolvedStatus === "rejected") {
              setStatusFeedback(
                `Status diperbarui (${timeLabel}). Pendaftaran akun Anda ditolak oleh Pengelola.`
              );
            } else if (resolvedStatus === "deactivated") {
              setStatusFeedback(
                `Status diperbarui (${timeLabel}). Akun Anda saat ini dinonaktifkan oleh Pengelola.`
              );
            }
          }
        }
        return true;
      } catch {
        if (manual) {
          setStatusFeedback("Gagal memeriksa status. Pastikan koneksi server aktif.");
        }
        return true;
      } finally {
        setCheckingStatus(false);
      }
    },
    [purgeDeletedAccountAndRedirect]
  );

  const loadData = useCallback(async () => {
    let currentSession = getSession();
    if (!currentSession || currentSession.role !== "teacher") {
      currentSession = await restoreSessionFromCookie("teacher");
    } else {
      void syncSessionCookie(currentSession);
    }
    if (!currentSession || currentSession.role !== "teacher") {
      router.replace("/login");
      return;
    }
    const stillExists = await checkLiveApproval(currentSession, false);
    if (!stillExists) return;
    setEnrollments(getAllEnrollments());
    setLoading(false);
  }, [router, checkLiveApproval]);

  useEffect(() => {
    void loadData();
    void syncStoreFromBackend().then(() => {
      setEnrollments(getAllEnrollments());
    });
  }, [loadData]);

  useEffect(() => {
    if (!session) return;
    const recheck = () => {
      if (document.visibilityState === "visible") {
        void checkLiveApproval(session, false);
      }
    };
    window.addEventListener("focus", recheck);
    document.addEventListener("visibilitychange", recheck);
    return () => {
      window.removeEventListener("focus", recheck);
      document.removeEventListener("visibilitychange", recheck);
    };
  }, [session, checkLiveApproval]);

  const handleConfirmLogout = async () => {
    setShowLogoutConfirm(false);
    setSession(null);
    await clearSession();
    window.location.assign("/login");
  };

  if (loading || !session) {
    return (
      <div className="min-h-screen bg-bg-muted p-6">
        <div className="max-w-5xl mx-auto space-y-4 animate-pulse">
          <div className="h-8 bg-white rounded-xl w-56" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="h-24 bg-white rounded-2xl" />
            <div className="h-24 bg-white rounded-2xl" />
            <div className="h-24 bg-white rounded-2xl" />
            <div className="h-24 bg-white rounded-2xl" />
          </div>
          <div className="h-64 bg-white rounded-2xl" />
        </div>
      </div>
    );
  }

  if (session.aktif === false) {
    const isRejected = session.approvalStatus === "rejected";
    const isDeactivated = session.approvalStatus === "deactivated";

    return (
      <div className="min-h-screen bg-bg-muted flex flex-col">
        <header className="bg-white border-b border-border">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <span className="font-poppins font-bold text-xl text-primary tracking-tight">
              /nextgen
            </span>
            <button
              type="button"
              onClick={() => setShowLogoutConfirm(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-danger hover:bg-danger-hover text-white text-xs font-bold transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Keluar
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-lg w-full bg-white rounded-3xl border border-border p-7 sm:p-9 text-center space-y-5 shadow-xs">
            <div
              className={`mx-auto w-14 h-14 rounded-2xl flex items-center justify-center ${
                isRejected || isDeactivated
                  ? "bg-danger-soft text-danger"
                  : "bg-warning-soft text-warning"
              }`}
            >
              {isRejected ? (
                <XCircle className="w-7 h-7" aria-hidden="true" />
              ) : isDeactivated ? (
                <Ban className="w-7 h-7" aria-hidden="true" />
              ) : (
                <Clock className="w-7 h-7" aria-hidden="true" />
              )}
            </div>

            <div className="space-y-2">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                  isRejected || isDeactivated
                    ? "bg-danger-soft text-danger"
                    : "bg-warning-soft text-warning"
                }`}
              >
                {isRejected
                  ? "Ditolak Admin"
                  : isDeactivated
                    ? "Akun Dinonaktifkan"
                    : "Menunggu Persetujuan Pengelola"}
              </span>
              <h1 className="text-xl sm:text-2xl font-poppins font-bold text-ink">
                {isRejected
                  ? "Permintaan Akun Pengajar Ditolak"
                  : isDeactivated
                    ? "Akun Pengajar Sedang Dinonaktifkan"
                    : `Halo, ${session.name}`}
              </h1>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                {isRejected ? (
                  <>
                    Mohon maaf, permintaan pendaftaran akun pengajar Anda (
                    <strong className="text-ink">{session.email}</strong>) ditolak oleh Admin / Pengelola.
                  </>
                ) : isDeactivated ? (
                  <>
                    Akun pengajar Anda (<strong className="text-ink">{session.email}</strong>) saat ini sedang dinonaktifkan oleh Pengelola di menu <strong>Kelola Akun</strong>.
                  </>
                ) : (
                  <>
                    Akun pengajar Anda (<strong className="text-ink">{session.email}</strong>) sudah terdaftar di sistem, namun saat ini masih menunggu persetujuan dari Pengelola di menu <strong>Kelola Akun</strong>.
                  </>
                )}
              </p>
            </div>

            {isRejected && session.rejectionReason && (
              <div className="rounded-xl bg-danger-soft/60 border border-danger/20 px-4 py-3 text-left text-xs text-danger">
                <p className="font-bold mb-0.5">Keterangan dari Admin:</p>
                <p>{session.rejectionReason}</p>
              </div>
            )}

            {statusFeedback && (
              <div
                role="status"
                className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
                  isRejected || isDeactivated
                    ? "bg-danger-soft/40 border-danger/20 text-danger"
                    : "bg-primary-soft/60 border-primary/20 text-primary"
                }`}
              >
                {statusFeedback}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                disabled={checkingStatus}
                onClick={() => void checkLiveApproval(session, true)}
                className="w-full sm:w-auto min-h-[42px] px-5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw
                  className={`w-4 h-4 ${checkingStatus ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                {checkingStatus ? "Memeriksa Status..." : "Cek Status Persetujuan"}
              </button>

              {isRejected && (
                <button
                  type="button"
                  onClick={() => setShowLogoutConfirm(true)}
                  className="w-full sm:w-auto min-h-[42px] px-5 rounded-xl border border-danger/30 text-danger hover:bg-danger-soft text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  Keluar Akun
                </button>
              )}
            </div>
          </div>
        </main>

        <LogoutConfirmModal
          open={showLogoutConfirm}
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={handleConfirmLogout}
        />
      </div>
    );
  }

  return (
    <>
      <TeacherPanel
        key={`${session.role}:${session.email}`}
        session={session}
        enrollments={enrollments}
        onRefresh={loadData}
        onLogout={() => setShowLogoutConfirm(true)}
      />
      <LogoutConfirmModal
        open={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}
