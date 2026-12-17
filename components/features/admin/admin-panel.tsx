"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PanelSmoothScroll } from "@/components/providers/panel-smooth-scroll";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarDays,
  BadgeCheck,
  UserCheck,
  UserCircle2,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { PANEL_TAB_KEYS, type SessionUser } from "@/lib/parent-store";
import { DashboardTab } from "./tabs/dashboard-tab";
import { StudentsTab } from "./tabs/students-tab";
import { VerificationsTab } from "./tabs/verifications-tab";
import { ClassesTab } from "./tabs/classes-tab";
import { ScheduleCalendarTab } from "./tabs/schedule-calendar-tab";
import { AccountsTab } from "./tabs/accounts-tab";

type AdminTab = "dashboard" | "students" | "verifications" | "classes" | "calendar" | "accounts";

interface AdminPanelProps {
  session: SessionUser;
  onRefresh: () => void;
  onLogout: () => void;
}

const VALID_ADMIN_TABS: AdminTab[] = [
  "dashboard",
  "students",
  "verifications",
  "classes",
  "calendar",
  "accounts",
];

export function AdminPanel({ session, onRefresh, onLogout }: AdminPanelProps) {
  const [activeTab, setActiveTabState] = useState<AdminTab>(() => {
    if (typeof window === "undefined") return "dashboard";
    try {
      const saved = sessionStorage.getItem(PANEL_TAB_KEYS.admin) as AdminTab | null;
      if (saved && VALID_ADMIN_TABS.includes(saved)) return saved;
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
    return "dashboard";
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const setActiveTab = useCallback((tab: AdminTab) => {
    setActiveTabState(tab);
    try {
      sessionStorage.setItem(PANEL_TAB_KEYS.admin, tab);
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(PANEL_TAB_KEYS.admin) as AdminTab | null;
      if (!saved || !VALID_ADMIN_TABS.includes(saved)) {
        setActiveTabState("dashboard");
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia
    }
  }, [session.email]);

  const navItems: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Dashboard Rekap", icon: LayoutDashboard },
    { id: "verifications", label: "Verifikasi Pendaftaran", icon: BadgeCheck },
    { id: "students", label: "Data Siswa", icon: Users },
    { id: "classes", label: "Kelas & Program", icon: BookOpen },
    { id: "calendar", label: "Kalender Jadwal", icon: CalendarDays },
    { id: "accounts", label: "Kelola Akun", icon: UserCheck },
  ];

  const activeNavLabel =
    navItems.find((n) => n.id === activeTab)?.label || "Dashboard Rekap";

  const content = useMemo(() => {
    switch (activeTab) {
      case "dashboard":
        return <DashboardTab onNavigate={setActiveTab} />;
      case "students":
        return <StudentsTab />;
      case "verifications":
        return <VerificationsTab onRefresh={onRefresh} />;
      case "classes":
        return <ClassesTab onRefresh={onRefresh} />;
      case "calendar":
        return <ScheduleCalendarTab />;
      case "accounts":
        return <AccountsTab onRefresh={onRefresh} />;
      default:
        return null;
    }
  }, [activeTab, onRefresh, setActiveTab]);

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex flex-col h-full justify-between py-6 pl-5 pr-0 bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] lg:bg-none lg:bg-transparent text-white overflow-y-auto overflow-x-hidden">
      <div className="space-y-6">
        <div className="pr-5 pb-4 border-b border-white/15 flex items-center justify-between">
          <div>
            <img
              src="/assets/logo-full-outline.png"
              alt="NextGen"
              className="h-14 w-auto object-contain block"
            />
            <p className="text-xs text-white/75 mt-0.5">Portal Pengelola</p>
          </div>
          {isMobile && (
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              className="p-2 rounded-xl hover:bg-white/15 text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              aria-label="Tutup menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <nav aria-label="Menu Pengelola" className="space-y-1.5 pr-3 lg:pr-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileDrawerOpen(false);
                }}
                aria-current={isActive ? "page" : undefined}
                className={`relative w-full min-h-12 pl-4 pr-5 text-sm font-semibold flex items-center gap-3 rounded-full lg:rounded-l-full lg:rounded-r-none transition-colors duration-200 ${isActive
                  ? "text-primary z-10"
                  : "text-white/85 hover:bg-white/10 hover:text-white lg:mr-3"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId={isMobile ? "admin-sidebar-mobile-pill" : "admin-sidebar-active-pill"}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-white rounded-full lg:rounded-l-full lg:rounded-r-none pointer-events-none"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="hidden lg:block pointer-events-none absolute right-0 -top-5.75 w-6 h-6 text-white fill-current"
                      aria-hidden="true"
                    >
                      <path d="M24 0 L24 24 L0 24 A24 24 0 0 0 24 0 Z" />
                    </svg>
                    <svg
                      viewBox="0 0 24 24"
                      className="hidden lg:block pointer-events-none absolute right-0 -bottom-5.75 w-6 h-6 text-white fill-current"
                      aria-hidden="true"
                    >
                      <path d="M0 0 L24 0 L24 24 A24 24 0 0 0 0 0 Z" />
                    </svg>
                  </motion.div>
                )}
                <Icon className="w-4 h-4 shrink-0 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-5 mt-6 pr-5 border-t border-white/15">
        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-11 px-4 rounded-xl bg-danger hover:bg-danger-hover text-white text-sm font-bold flex items-center justify-center gap-2 transition shadow-sm focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-dvh overflow-hidden bg-gradient-to-br from-[#0F2C59] via-primary to-[#1E6EA3] flex lg:p-3 lg:pl-0">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 h-full overflow-y-auto">
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-ink/50 backdrop-blur-[2px]"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-72 max-w-[85vw] bg-primary h-full flex flex-col overflow-y-auto shadow-2xl"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Rounded Container */}
      <div className="flex-1 min-w-0 bg-nextgen-panel lg:rounded-[28px] flex flex-col overflow-hidden">
        <PanelSmoothScroll activeKey={activeTab}>
        {/* Top Bar */}
        <header className="relative z-30 h-14 sm:h-16 bg-transparent px-3 sm:px-7 flex items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden min-h-10 min-w-10 rounded-xl bg-white border border-border flex items-center justify-center text-ink hover:bg-bg-muted focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              aria-label="Buka menu sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>

          {/* Profil Admin */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-border bg-white">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-semibold text-ink leading-tight">{session.name}</p>
              <p className="text-xs text-text-muted">Pengelola</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <UserCircle2 className="w-6 h-6" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        {/* Kalender memenuhi lebar panel (sama seperti portal pengajar) */}
        <main className={`flex-1 px-3 sm:px-7 py-4 sm:py-6 w-full mx-auto ${activeTab === "calendar" ? "" : "max-w-7xl"}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="space-y-4 sm:space-y-6"
            >
              {/* Judul Halaman Aktif (kalender punya judul di dalam kartunya) */}
              {activeTab !== "calendar" && (
              <div className="flex items-center gap-3">
                <h1 className="text-lg sm:text-2xl font-bold text-primary tracking-tight uppercase">
                  {activeNavLabel}
                </h1>
              </div>
              )}

              {content}
            </motion.div>
          </AnimatePresence>
        </main>
        </PanelSmoothScroll>
      </div>
    </div>
  );
}
