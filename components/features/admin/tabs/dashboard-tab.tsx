"use client";

import { useEffect, useMemo, useState } from "react";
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

type AdminTab = "dashboard" | "students" | "verifications" | "classes" | "accounts";

interface DbSummary {
  totalStudents: number;
  activeStudents: number;
  totalClasses: number;
  totalSessions: number;
  totalPresensi: number;
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
  avgAttendance: number;
}

interface DbClassDetail {
  kode_kelas: string;
  program: string;
  tipe_layanan: string;
  active_students: number;
}

interface DbMonthlyRecap {
  kode_kelas: string;
  program: string;
  tipe_layanan: string;
  bulan: string;
  total_presensi: number;
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
  persen_hadir: number;
}

interface DashboardTabProps {
  onNavigate: (tab: AdminTab) => void;
}

export function DashboardTab({ onNavigate }: DashboardTabProps) {
  const enrollments = useMemo(() => getAllEnrollments(), []);
  const attendance = useMemo(() => getAllAttendanceRecords(), []);
  const [dbSummary, setDbSummary] = useState<DbSummary | null>(null);
  const [dbClasses, setDbClasses] = useState<DbClassDetail[]>([]);
  const [monthlyRecap, setMonthlyRecap] = useState<DbMonthlyRecap[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data || data.source !== "supabase") return;
        if (data.summary) setDbSummary(data.summary);
        if (Array.isArray(data.classes)) setDbClasses(data.classes);
        if (Array.isArray(data.classMonthlyRecap)) setMonthlyRecap(data.classMonthlyRecap);
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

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
      totalStudents: dbSummary ? dbSummary.totalStudents : students.size,
      totalClasses: dbSummary ? dbSummary.totalClasses : activeClasses.size,
      avgAttendance: dbSummary ? dbSummary.avgAttendance : avgAttendance,
      pending,
    };
  }, [enrollments, attendance, dbSummary]);

  const statusData = useMemo(() => {
    if (dbSummary && dbSummary.totalPresensi > 0) {
      return [
        { name: "Hadir", value: dbSummary.hadir, color: "#4A7A1C" },
        { name: "Izin", value: dbSummary.izin, color: "#8A5A00" },
        { name: "Sakit", value: dbSummary.sakit, color: "#1F7A75" },
        { name: "Alpa", value: dbSummary.alpha, color: "#C62828" },
      ].filter((d) => d.value > 0);
    }
    const counts = { hadir: 0, izin: 0, sakit: 0, alpa: 0 };
    for (const r of attendance) counts[r.status] += 1;
    return [
      { name: "Hadir", value: counts.hadir, color: "#4A7A1C" },
      { name: "Izin", value: counts.izin, color: "#8A5A00" },
      { name: "Sakit", value: counts.sakit, color: "#1F7A75" },
      { name: "Alpa", value: counts.alpa, color: "#C62828" },
    ].filter((d) => d.value > 0);
  }, [attendance, dbSummary]);

  const programData = useMemo(() => {
    if (dbClasses.length > 0) {
      return dbClasses
        .filter((c) => c.active_students > 0)
        .map((c) => ({
          name: `${c.kode_kelas} · ${c.program}`,
          value: c.active_students,
        }));
    }
    const map = new Map<string, number>();
    for (const e of enrollments) {
      if (e.status !== "approved") continue;
      map.set(e.programTitle, (map.get(e.programTitle) || 0) + 1);
    }
    const order = BIMBEL_PROGRAMS.map((p) => p.title);
    return order
      .filter((t) => map.has(t))
      .map((t) => ({ name: t, value: map.get(t)! }));
  }, [enrollments, dbClasses]);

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

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6 animate-pulse">
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          <div className="h-24 sm:h-32 bg-white rounded-2xl border border-border" />
          <div className="h-24 sm:h-32 bg-white rounded-2xl border border-border" />
          <div className="h-24 sm:h-32 bg-white rounded-2xl border border-border" />
          <div className="h-24 sm:h-32 bg-white rounded-2xl border border-border" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          <div className="h-60 sm:h-72 bg-white rounded-2xl border border-border" />
          <div className="h-60 sm:h-72 bg-white rounded-2xl border border-border" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="text-left bg-white rounded-2xl border border-border p-3.5 sm:p-5 transition hover:shadow-sm focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center ${card.iconBg}`}
                >
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-2.5 sm:mt-4 text-2xl sm:text-3xl font-poppins font-bold text-ink tabular-nums">
                {card.value}
              </p>
              <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-text-muted font-medium leading-snug">{card.label}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        {/* Kehadiran per program */}
        <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-ink mb-1">
            Jumlah Pendaftaran per Program
          </h2>
          <p className="text-xs text-text-muted mb-3 sm:mb-4">
            Pendaftaran disetujui berdasarkan program bimbel.
          </p>
          {programData.length === 0 ? (
            <div className="py-10 text-center text-sm text-text-muted">
              Belum ada data pendaftaran disetujui.
            </div>
          ) : (
            <div className="w-full h-56 sm:h-64 min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={208}>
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
        <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-ink mb-1">
            Distribusi Status Kehadiran
          </h2>
          <p className="text-xs text-text-muted mb-3 sm:mb-4">
            Rekap seluruh sesi presensi yang tercatat.
          </p>
          {totalStatus === 0 ? (
            <div className="py-10 text-center text-sm text-text-muted">
              Riwayat kehadiran belum tersedia.
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="w-36 h-36 sm:w-44 sm:h-44 shrink-0">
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

      {monthlyRecap.length > 0 && (
        <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 space-y-3 sm:space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-ink">
                Rekap Kehadiran Kelas per Bulan
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                Data langsung dari Supabase view <span className="font-mono">vw_rekap_kehadiran_kelas_bulan</span>
              </p>
            </div>
            <span className="text-xs font-semibold text-primary bg-primary-soft px-3 py-1 rounded-full w-fit">
              {monthlyRecap.length} Baris Rekap
            </span>
          </div>
          <div className="overflow-x-auto -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[540px] text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-border text-text-muted">
                  <th className="py-2.5 px-3 font-semibold">Kelas</th>
                  <th className="py-2.5 px-3 font-semibold">Program</th>
                  <th className="py-2.5 px-3 font-semibold">Bulan</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Total</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Hadir</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Sakit</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Izin</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Alpa</th>
                  <th className="py-2.5 px-3 font-semibold text-right">% Hadir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {monthlyRecap.slice(0, 15).map((row) => (
                  <tr key={`${row.kode_kelas}-${row.bulan}`} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-3 font-bold text-primary">{row.kode_kelas}</td>
                    <td className="py-2.5 px-3 font-medium text-ink">
                      {row.program} <span className="text-text-muted">({row.tipe_layanan})</span>
                    </td>
                    <td className="py-2.5 px-3 text-text-muted tabular-nums">
                      {row.bulan.slice(0, 7)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">{row.total_presensi}</td>
                    <td className="py-2.5 px-3 text-right text-success font-semibold tabular-nums">{row.hadir}</td>
                    <td className="py-2.5 px-3 text-right text-info tabular-nums">{row.sakit}</td>
                    <td className="py-2.5 px-3 text-right text-warning tabular-nums">{row.izin}</td>
                    <td className="py-2.5 px-3 text-right text-danger tabular-nums">{row.alpha}</td>
                    <td className="py-2.5 px-3 text-right font-bold text-ink tabular-nums">
                      {row.persen_hadir}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
