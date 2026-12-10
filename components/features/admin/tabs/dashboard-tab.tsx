"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BookOpen,
  LayoutDashboard,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  BIMBEL_PROGRAMS,
  getAllAttendanceRecords,
  getAllEnrollments,
} from "@/lib/parent-store";

type AdminTab = "dashboard" | "students" | "verifications" | "classes" | "users";

interface DashboardTabProps {
  onNavigate: (tab: AdminTab) => void;
}

export function DashboardTab({ onNavigate }: DashboardTabProps) {
  const enrollments = useMemo(() => getAllEnrollments(), []);
  const attendance = useMemo(() => getAllAttendanceRecords(), []);

  const stats = useMemo(() => {
    const students = new Set(
      enrollments.map((e) =>
        `${e.parentEmail}::${e.student.fullName}`.toLowerCase()
      )
    );
    const activeClasses = new Set(
      enrollments
        .filter((e) => e.status === "approved")
        .map((e) => `${e.programId}__${e.selectedSchedule}`)
    );

    const hadir = attendance.filter((r) => r.status === "hadir").length;
    const total = attendance.length;
    const avgAttendance = total > 0 ? Math.round((hadir / total) * 100) : 0;

    const pending = enrollments.filter((e) => e.status === "pending_approval").length;

    return {
      totalStudents: students.size,
      totalClasses: activeClasses.size,
      avgAttendance,
      pending,
    };
  }, [enrollments, attendance]);

  const statusData = useMemo(() => {
    const counts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
    for (const r of attendance) counts[r.status] += 1;
    return [
      { name: "Hadir", value: counts.hadir, color: "#4A7A1C" },
      { name: "Izin", value: counts.izin, color: "#8A5A00" },
      { name: "Sakit", value: counts.sakit, color: "#1F7A75" },
      { name: "Alpa", value: counts.alpa, color: "#C62828" },
    ].filter((d) => d.value > 0);
  }, [attendance]);

  const programData = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of enrollments) {
      if (e.status !== "approved") continue;
      map.set(e.programTitle, (map.get(e.programTitle) || 0) + 1);
    }
    const order = BIMBEL_PROGRAMS.map((p) => p.title);
    return order
      .filter((t) => map.has(t))
      .map((t) => ({ name: t, value: map.get(t)! }));
  }, [enrollments]);

  const cards = [
    {
      label: "Siswa Terdaftar",
      value: String(stats.totalStudents),
      icon: Users,
      iconBg: "bg-primary-soft text-primary",
      onClick: () => onNavigate("students"),
    },
    {
      label: "Kelas Aktif",
      value: String(stats.totalClasses),
      icon: BookOpen,
      iconBg: "bg-purple-soft text-purple",
      onClick: () => onNavigate("classes"),
    },
    {
      label: "Rata-rata Kehadiran",
      value: `${stats.avgAttendance}%`,
      icon: TrendingUp,
      iconBg: "bg-success-soft text-success",
      onClick: () => onNavigate("dashboard"),
    },
    {
      label: "Menunggu Verifikasi",
      value: String(stats.pending),
      icon: LayoutDashboard,
      iconBg: "bg-warning-soft text-warning",
      onClick: () => onNavigate("verifications"),
    },
  ];

  const totalStatus = statusData.reduce((a, d) => a + d.value, 0);

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-ink">
        <p>
          Ringkasan operasional NextGen Loa Bakung. Semua angka dihitung real-time dari data pendaftaran dan presensi yang tercatat.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="text-left bg-white rounded-2xl border border-border p-5 transition hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.iconBg}`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-3xl font-poppins font-bold text-ink tabular-nums">
                {card.value}
              </p>
              <p className="mt-1 text-sm text-text-muted font-medium">{card.label}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Kehadiran per program */}
        <section className="bg-white rounded-2xl border border-border p-5">
          <h2 className="text-base font-bold text-ink mb-1">
            Jumlah Pendaftaran per Program
          </h2>
          <p className="text-xs text-text-muted mb-4">
            Pendaftaran disetujui berdasarkan program bimbel.
          </p>
          {programData.length === 0 ? (
            <div className="py-10 text-center text-sm text-text-muted">
              Belum ada data pendaftaran disetujui.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={programData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F6F8FA" }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E2E8F0",
                      background: "#fff",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="value" fill="#1E6EA3" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Distribusi status */}
        <section className="bg-white rounded-2xl border border-border p-5">
          <h2 className="text-base font-bold text-ink mb-1">
            Distribusi Status Kehadiran
          </h2>
          <p className="text-xs text-text-muted mb-4">
            Rekap seluruh sesi presensi yang tercatat.
          </p>
          {totalStatus === 0 ? (
            <div className="py-10 text-center text-sm text-text-muted">
              Riwayat kehadiran belum tersedia.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-44 h-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #E2E8F0",
                        background: "#fff",
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="w-full space-y-2">
                {statusData.map((d) => (
                  <li key={d.name} className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: d.color }}
                        aria-hidden="true"
                      />
                      <span className="text-ink font-medium">{d.name}</span>
                    </span>
                    <span className="text-text-muted tabular-nums">
                      {d.value} · {Math.round((d.value / totalStatus) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
