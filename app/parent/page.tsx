"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearSession,
  getParentEnrollments,
  getSession,
  restoreSessionFromCookie,
  syncSessionCookie,
  syncStoreFromBackend,
  type ParentEnrollment,
  type SessionUser,
} from "@/lib/parent-store";
import { ParentOnboarding } from "@/components/features/parent/parent-onboarding";
import { PendingApprovalView } from "@/components/features/parent/pending-approval-view";
import { ParentPanel } from "@/components/features/parent/parent-panel";
import { LogoutConfirmModal } from "@/components/ui/logout-confirm-modal";
import ChatbotWidget from "@/components/features/chatbot-widget";

export default function ParentPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [enrollments, setEnrollments] = useState<ParentEnrollment[]>([]);
  const [selectedEnrollmentId, setSelectedEnrollmentId] = useState<string>("");
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [addingClassForChild, setAddingClassForChild] =
    useState<ParentEnrollment | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [prefillProgramId] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("program") ?? "";
  });
  const [prefillLevel] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    const params = new URLSearchParams(window.location.search);
    return params.get("level") ?? "";
  });

  const loadData = useCallback(async () => {
    let currentSession = getSession();
    if (!currentSession || currentSession.role !== "parent") {
      currentSession = await restoreSessionFromCookie("parent");
    } else {
      syncSessionCookie(currentSession);
    }
    if (!currentSession || currentSession.role !== "parent") {
      router.replace("/login");
      return;
    }
    setSession(currentSession);
    const items = getParentEnrollments(currentSession.email);
    setEnrollments(items);

    setSelectedEnrollmentId((prev) => {
      if (prev && items.some((i) => i.id === prev)) return prev;
      const firstApproved = items.find((i) => i.status === "approved");
      return firstApproved?.id || items[0]?.id || "";
    });
    setLoading(false);
  }, [router]);

  const handleRefreshStatus = useCallback(async () => {
    await syncStoreFromBackend();
    await loadData();
  }, [loadData]);

  useEffect(() => {
    void loadData();
    void syncStoreFromBackend().then(() => void loadData());
  }, [loadData]);

  const handleRequestLogout = () => {
    setShowLogoutConfirm(true);
  };

  const handleConfirmLogout = async () => {
    setShowLogoutConfirm(false);
    setSession(null);
    await clearSession();
    window.location.assign("/login");
  };

  if (loading || !session) {
    return (
      <div className="min-h-screen bg-bg-muted flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-2xl border border-border p-6 space-y-4 animate-pulse">
          <div className="h-6 bg-bg-muted rounded-lg w-1/2" />
          <div className="h-24 bg-bg-muted rounded-xl" />
          <div className="h-10 bg-bg-muted rounded-xl w-1/3" />
        </div>
      </div>
    );
  }

  const hasApprovedChild = enrollments.some((e) => e.status === "approved");
  const existingGuardian =
    enrollments.find(
      (e) =>
        Boolean(e.guardian.fullName) &&
        (Boolean(e.guardian.phone) || Boolean(e.guardian.address))
    )?.guardian ?? enrollments[0]?.guardian;

  // 1. Jika belum ada pendaftaran, sedang tambah anak baru, atau tambah kelas untuk anak yang sudah ada
  if (enrollments.length === 0 || isAddingChild || addingClassForChild) {
    return (
      <>
        <ParentOnboarding
          session={session}
          isAddingChild={enrollments.length > 0 && !addingClassForChild}
          prefillProgramId={prefillProgramId}
          prefillLevel={prefillLevel}
          prefillStudent={addingClassForChild?.student}
          prefillGuardian={addingClassForChild?.guardian ?? existingGuardian}
          onCancel={
            enrollments.length > 0
              ? () => {
                  setIsAddingChild(false);
                  setAddingClassForChild(null);
                }
              : undefined
          }
          onComplete={(newEnrollment) => {
            const updated = getParentEnrollments(session.email);
            setEnrollments(updated);
            setSelectedEnrollmentId(newEnrollment.id);
            setIsAddingChild(false);
            setAddingClassForChild(null);
          }}
          onLogout={handleRequestLogout}
        />
        <LogoutConfirmModal
          open={showLogoutConfirm}
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={handleConfirmLogout}
        />
        <ChatbotWidget />
      </>
    );
  }

  // 2. Jika sudah submit tapi belum ada satupun yang di-ACC Admin -> tampilkan halaman Menunggu ACC
  if (!hasApprovedChild) {
    return (
      <>
        <PendingApprovalView
          session={session}
          enrollments={enrollments}
          onRefresh={handleRefreshStatus}
          onAddAnotherChild={() => setIsAddingChild(true)}
          onLogout={handleRequestLogout}
        />
        <LogoutConfirmModal
          open={showLogoutConfirm}
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={handleConfirmLogout}
        />
        <ChatbotWidget />
      </>
    );
  }

  // 3. Minimal 1 anak sudah di-ACC -> tampilkan Panel Orang Tua lengkap
  return (
    <>
      <ParentPanel
        key={`${session.role}:${session.email}`}
        session={session}
        enrollments={enrollments}
        selectedEnrollmentId={selectedEnrollmentId}
        onSelectEnrollment={setSelectedEnrollmentId}
        onAddChild={() => setIsAddingChild(true)}
        onAddClassForChild={(childSample) => setAddingClassForChild(childSample)}
        onRefresh={handleRefreshStatus}
        onLogout={handleRequestLogout}
      />
      <LogoutConfirmModal
        open={showLogoutConfirm}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={handleConfirmLogout}
      />
      <ChatbotWidget />
    </>
  );
}
