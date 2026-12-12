"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearSession,
  getSession,
  syncStoreFromBackend,
  type SessionUser,
} from "@/lib/parent-store";
import { AdminPanel } from "@/components/features/admin/admin-panel";
import { LogoutConfirmModal } from "@/components/ui/logout-confirm-modal";

export default function AdminPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const s = getSession();
    if (!s || s.role !== "admin") {
      router.replace("/login");
      return;
    }
    setSession(s);
    setLoading(false);
    void syncStoreFromBackend().then(() => setRefreshKey((k) => k + 1));
  }, [router]);

  const handleRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    clearSession();
    router.push("/login");
  };

  if (loading || !session) return null;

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
