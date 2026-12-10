"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearSession,
  getSession,
  type SessionUser,
} from "@/lib/parent-store";
import { AdminPanel } from "@/components/features/admin/admin-panel";
import { LogoutConfirmModal } from "@/components/ui/logout-confirm-modal";

export default function AdminPage() {
  const router = useRouter();
  const [session] = useState<SessionUser | null>(() => {
    if (typeof window === "undefined") return null;
    const s = getSession();
    return s && s.role === "admin" ? s : null;
  });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!session) {
      router.replace("/login");
    }
  }, [session, router]);

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    clearSession();
    router.push("/login");
  };

  if (!session) return null;

  return (
    <>
      <AdminPanel
        key={refreshKey}
        session={session}
        onRefresh={handleRefresh}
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
