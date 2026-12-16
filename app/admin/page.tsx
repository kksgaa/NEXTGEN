"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearSession,
  getSession,
  restoreSessionFromCookie,
  syncSessionCookie,
  syncStoreFromBackend,
  type SessionUser,
} from "@/lib/parent-store";
import { AdminPanel } from "@/components/features/admin/admin-panel";
import { LogoutConfirmModal } from "@/components/ui/logout-confirm-modal";
import { PortalPageSkeleton } from "@/components/ui/page-skeletons";

export default function AdminPage() {
  const router = useRouter();
  const [session, setSession] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [, setRefreshCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      let s = getSession();
      if (!s || s.role !== "admin") {
        s = await restoreSessionFromCookie("admin");
      } else {
        syncSessionCookie(s);
      }
      if (cancelled) return;
      if (!s || s.role !== "admin") {
        router.replace("/login");
        return;
      }
      setSession(s);
      setLoading(false);
      void syncStoreFromBackend().then(() => {
        if (!cancelled) setRefreshCount((k) => k + 1);
      });
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const handleRefresh = useCallback(() => {
    setRefreshCount((k) => k + 1);
  }, []);

  const handleConfirmLogout = async () => {
    setShowLogoutConfirm(false);
    setSession(null);
    await clearSession();
    window.location.assign("/login");
  };

  if (loading || !session) return <PortalPageSkeleton />;

  return (
    <>
      <AdminPanel
        key={`${session.role}:${session.email}`}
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
