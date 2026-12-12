"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearSession,
  getAllEnrollments,
  getSession,
  syncStoreFromBackend,
  type ParentEnrollment,
  type SessionUser,
} from "@/lib/parent-store";
import { TeacherPanel } from "@/components/features/teacher/teacher-panel";
import { LogoutConfirmModal } from "@/components/ui/logout-confirm-modal";

export default function TeacherPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [enrollments, setEnrollments] = useState<ParentEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const loadData = useCallback(() => {
    const currentSession = getSession();
    if (!currentSession || currentSession.role !== "teacher") {
      router.replace("/login");
      return;
    }
    setSession(currentSession);
    setEnrollments(getAllEnrollments());
    setLoading(false);
  }, [router]);

  useEffect(() => {
    loadData();
    void syncStoreFromBackend().then(() => loadData());
  }, [loadData]);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    clearSession();
    router.push("/login");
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

  return (
    <>
      <TeacherPanel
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
