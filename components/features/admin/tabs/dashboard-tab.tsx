"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  Filter,
  LayoutDashboard,
  RefreshCw,
  RotateCcw,
  TrendingUp,
  Users,
} from "lucide-react";

type AdminTab =
  | "dashboard"
  | "students"
  | "verifications"
  | "classes"
  | "calendar"
  | "accounts";

type PeriodPreset = "all" | "30d" | "3m" | "6m" | "12m" | "custom";

interface DbAnalytics {
  availablePrograms: string[];
  summary: {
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
    pendingVerifications: number;
  };
  attendanceByProgram: {
    program: string;
    total: number;
    hadir: number;
    rate: number;
  }[];
  statusDistribution: {
    hadir: number;
    izin: number;
    sakit: number;
    alpha: number;
    total: number;
  };
  studentsByJenjang: {
    jenjang: string;
    count: number;
  }[];
  monthlyTrend: {
    month: string;
    total: number;
    hadir: number;
    rate: number;
  }[];
  enrollmentByProgramStatus: {
    program: string;
    aktif: number;
    pending: number;
    selesai_modul: number;
    berhenti: number;
    total: number;
  }[];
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

const MONTH_SHORT_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatMonthLabel(ym: string): string {
  const [year, month] = ym.split("-");
  const mIdx = Number(month) - 1;
  if (!year || Number.isNaN(mIdx) || mIdx < 0 || mIdx > 11) return ym;
  return `${MONTH_SHORT_ID[mIdx]} ${year.slice(-2)}`;
}

function toIsoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function computePresetRange(preset: PeriodPreset): {
  startDate: string;
  endDate: string;
} {
  if (preset === "all" || preset === "custom") {
    return { startDate: "", endDate: "" };
  }
  const end = new Date();
  const start = new Date(end);
  if (preset === "30d") start.setDate(start.getDate() - 30);
  if (preset === "3m") start.setMonth(start.getMonth() - 3);
  if (preset === "6m") start.setMonth(start.getMonth() - 6);
  if (preset === "12m") start.setFullYear(start.getFullYear() - 1);
  return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
}

function EmptyChartState({ message }: { message: string }) {
  return (
    <div className="h-56 sm:h-64 flex items-center justify-center rounded-xl bg-bg-muted/50 border border-dashed border-border px-4 text-center">
      <p className="text-xs sm:text-sm text-text-muted">{message}</p>
    </div>
  );
}

export function DashboardTab({ onNavigate }: DashboardTabProps) {
  const [analytics, setAnalytics] = useState<DbAnalytics | null>(null);
  const [monthlyRecap, setMonthlyRecap] = useState<DbMonthlyRecap[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [periodPreset, setPeriodPreset] = useState<PeriodPreset>("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("all");

  const activeRange = useMemo(() => {
    if (periodPreset === "custom") {
      return { startDate: customStart, endDate: customEnd };
    }
    return computePresetRange(periodPreset);
  }, [periodPreset, customStart, customEnd]);

  const loadOverview = useCallback(
    async (opts?: { showLoading?: boolean }) => {
      if (opts?.showLoading) {
        setLoading(true);
        setError(null);
      }
      const params = new URLSearchParams();
      if (activeRange.startDate) params.set("startDate", activeRange.startDate);
      if (activeRange.endDate) params.set("endDate", activeRange.endDate);
      if (selectedProgram !== "all") params.set("program", selectedProgram);
      const qs = params.toString();

      try {
        const res = await fetch(`/api/admin/overview${qs ? `?${qs}` : ""}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as {
          source?: string;
          error?: string;
          analytics?: DbAnalytics | null;
          classMonthlyRecap?: DbMonthlyRecap[];
        };

        if (!res.ok || data.source !== "supabase" || !data.analytics) {
          setError(data.error || "Gagal memuat data analitik dari database.");
          setAnalytics(null);
          return;
        }

        setError(null);
        setAnalytics(data.analytics);
        setMonthlyRecap(
          Array.isArray(data.classMonthlyRecap) ? data.classMonthlyRecap : []
        );
      } catch {
        setError("Koneksi ke server gagal. Periksa jaringan lalu coba muat ulang.");
        setAnalytics(null);
      } finally {
        setLoading(false);
      }
    },
    [activeRange.startDate, activeRange.endDate, selectedProgram]
  );

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (activeRange.startDate) params.set("startDate", activeRange.startDate);
    if (activeRange.endDate) params.set("endDate", activeRange.endDate);
    if (selectedProgram !== "all") params.set("program", selectedProgram);
    const qs = params.toString();

    fetch(`/api/admin/overview${qs ? `?${qs}` : ""}`, { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          source?: string;
          error?: string;
          analytics?: DbAnalytics | null;
          classMonthlyRecap?: DbMonthlyRecap[];
        };
        if (!active) return;
        if (!res.ok || data.source !== "supabase" || !data.analytics) {
          setError(data.error || "Gagal memuat data analitik dari database.");
          setAnalytics(null);
          return;
        }
        setError(null);
        setAnalytics(data.analytics);
        setMonthlyRecap(
          Array.isArray(data.classMonthlyRecap) ? data.classMonthlyRecap : []
        );
      })
      .catch(() => {
        if (!active) return;
        setError("Koneksi ke server gagal. Periksa jaringan lalu coba muat ulang.");
        setAnalytics(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeRange.startDate, activeRange.endDate, selectedProgram]);

  const hasActiveFilter =
    periodPreset !== "all" || selectedProgram !== "all";

  const handleResetFilters = () => {
    setLoading(true);
    setPeriodPreset("all");
    setCustomStart("");
    setCustomEnd("");
    setSelectedProgram("all");
  };

  const summary = analytics?.summary;

  const cards = [
    {
      label: "Siswa Aktif / Total",
      value: summary ? `${summary.activeStudents} / ${summary.totalStudents}` : "-",
      icon: Users,
      iconBg: "bg-primary-soft text-primary",
      onClick: () => onNavigate("students"),
    },
    {
      label: "Kelas Aktif",
      value: summary ? String(summary.totalClasses) : "-",
      icon: BookOpen,
      iconBg: "bg-purple-soft text-purple",
      onClick: () => onNavigate("classes"),
    },
    {
      label: "Rata-rata Kehadiran",
      value: summary ? `${summary.avgAttendance}%` : "-",
      icon: TrendingUp,
      iconBg: "bg-success-soft text-success",
      onClick: () => onNavigate("dashboard"),
    },
    {
      label: "Menunggu Verifikasi",
      value: summary ? String(summary.pendingVerifications) : "-",
      icon: LayoutDashboard,
      iconBg: "bg-warning-soft text-warning",
      onClick: () => onNavigate("verifications"),
    },
  ];

  // A. Tingkat Kehadiran Siswa per Program (%)
  const attendanceByProgram = useMemo(() => {
    return analytics?.attendanceByProgram ?? [];
  }, [analytics]);

  const { highestProgram, lowestProgram } = useMemo(() => {
    if (attendanceByProgram.length === 0) {
      return { highestProgram: null, lowestProgram: null };
    }
    let high = attendanceByProgram[0];
    let low = attendanceByProgram[0];
    for (const item of attendanceByProgram) {
      if (item.rate > high.rate) high = item;
      if (item.rate < low.rate) low = item;
    }
    return {
      highestProgram: high,
      lowestProgram: attendanceByProgram.length > 1 ? low : null,
    };
  }, [attendanceByProgram]);

  // B. Donut Chart — Persentase Status Kehadiran
  const statusData = useMemo(() => {
    const dist = analytics?.statusDistribution;
    if (!dist || dist.total === 0) return [];
    return [
      { name: "Hadir", value: dist.hadir, color: "#4A7A1C" },
      { name: "Izin", value: dist.izin, color: "#8A5A00" },
      { name: "Sakit", value: dist.sakit, color: "#1F7A75" },
      { name: "Alpa", value: dist.alpha, color: "#C62828" },
    ];
  }, [analytics]);
  const totalStatus = analytics?.statusDistribution.total ?? 0;

  // C. Bar Chart — Jumlah Siswa Aktif per Jenjang Pendidikan
  const jenjangData = useMemo(() => {
    return analytics?.studentsByJenjang ?? [];
  }, [analytics]);
  const totalActiveJenjang = jenjangData.reduce((acc, d) => acc + d.count, 0);

  // D. Line Chart — Tren Kehadiran per Bulan (maks 12 bulan terakhir)
  const monthlyTrendData = useMemo(() => {
    return (analytics?.monthlyTrend ?? []).map((item) => ({
      ...item,
      label: formatMonthLabel(item.month),
    }));
  }, [analytics]);

  // E. Stacked Bar Chart — Distribusi Status Pendaftaran per Program
  const enrollmentStatusData = useMemo(() => {
    return analytics?.enrollmentByProgramStatus ?? [];
  }, [analytics]);

  const filteredMonthlyRecap = useMemo(() => {
    if (selectedProgram === "all") return monthlyRecap;
    return monthlyRecap.filter((r) => r.program === selectedProgram);
  }, [monthlyRecap, selectedProgram]);

  if (loading && !analytics) {
    return (
      <div className="space-y-4 sm:space-y-6 animate-pulse">
        <div className="h-14 bg-white rounded-2xl border border-border" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          <div className="h-24 sm:h-32 bg-white rounded-2xl border border-border" />
          <div className="h-24 sm:h-32 bg-white rounded-2xl border border-border" />
          <div className="h-24 sm:h-32 bg-white rounded-2xl border border-border" />
          <div className="h-24 sm:h-32 bg-white rounded-2xl border border-border" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          <div className="h-72 bg-white rounded-2xl border border-border" />
          <div className="h-72 bg-white rounded-2xl border border-border" />
          <div className="h-72 bg-white rounded-2xl border border-border" />
          <div className="h-72 bg-white rounded-2xl border border-border" />
        </div>
        <div className="h-72 bg-white rounded-2xl border border-border" />
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div className="bg-white rounded-2xl border border-danger/30 p-6 sm:p-8 text-center space-y-3">
        <div className="w-12 h-12 mx-auto rounded-2xl bg-danger-soft text-danger flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-ink">Gagal Memuat Analitik Dashboard</h2>
        <p className="text-xs sm:text-sm text-text-muted max-w-md mx-auto">{error}</p>
        <button
          type="button"
          onClick={() => void loadOverview({ showLoading: true })}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Filter Bar */}
      <section
        aria-label="Filter analitik dashboard"
        className="bg-white rounded-2xl border border-border p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-ink">
          <Filter className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span>Filter Analitik</span>
          {loading && (
            <span className="text-[11px] font-medium text-primary ml-1">
              Memperbarui...
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-text-muted hidden sm:block" aria-hidden="true" />
            <select
              aria-label="Filter periode"
              value={periodPreset}
              onChange={(e) => {
                setLoading(true);
                setPeriodPreset(e.target.value as PeriodPreset);
              }}
              className="h-9 px-3 rounded-xl border border-border bg-white text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Semua Periode</option>
              <option value="30d">30 Hari Terakhir</option>
              <option value="3m">3 Bulan Terakhir</option>
              <option value="6m">6 Bulan Terakhir</option>
              <option value="12m">12 Bulan Terakhir</option>
              <option value="custom">Rentang Tanggal Kustom</option>
            </select>
          </div>

          {periodPreset === "custom" && (
            <div className="flex flex-wrap items-center gap-1.5">
              <input
                type="date"
                aria-label="Tanggal mulai"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="h-9 px-2.5 rounded-xl border border-border bg-white text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <span className="text-xs text-text-muted">s/d</span>
              <input
                type="date"
                aria-label="Tanggal selesai"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="h-9 px-2.5 rounded-xl border border-border bg-white text-xs text-ink focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          )}

          <select
            aria-label="Filter program"
            value={selectedProgram}
            onChange={(e) => {
              setLoading(true);
              setSelectedProgram(e.target.value);
            }}
            className="h-9 px-3 rounded-xl border border-border bg-white text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Semua Program</option>
            {(analytics?.availablePrograms ?? []).map((prog) => (
              <option key={prog} value={prog}>
                {prog}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="h-9 px-3 rounded-xl border border-border bg-bg-muted hover:bg-slate-200/70 text-xs font-semibold text-ink inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
        </div>
      </section>

      {/* 4 Kartu KPI Ringkas */}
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
              <p className="mt-2.5 sm:mt-4 text-xl sm:text-3xl font-poppins font-bold text-ink tabular-nums">
                {card.value}
              </p>
              <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-text-muted font-medium leading-snug">
                {card.label}
              </p>
            </button>
          );
        })}
      </div>

      {/* Baris 1: Grafik A & Grafik B */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        {/* A. Bar Chart — Tingkat Kehadiran Siswa per Program */}
        <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 min-w-0 flex flex-col">
          <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-ink">
                Tingkat Kehadiran Siswa per Program
              </h2>
              <p className="text-xs text-text-muted">
                Persentase hadir aktual terhadap total sesi presensi tercatat.
              </p>
            </div>
            {highestProgram && (
              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
                <span className="px-2 py-0.5 rounded-full bg-success-soft text-success">
                  Tertinggi: {highestProgram.program} ({highestProgram.rate}%)
                </span>
                {lowestProgram && lowestProgram.program !== highestProgram.program && (
                  <span className="px-2 py-0.5 rounded-full bg-warning-soft text-warning">
                    Terendah: {lowestProgram.program} ({lowestProgram.rate}%)
                  </span>
                )}
              </div>
            )}
          </div>

          {attendanceByProgram.length === 0 ? (
            <EmptyChartState message="Data kehadiran per program belum tersedia untuk filter ini." />
          ) : (
            <div className="w-full h-60 sm:h-68 min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
                <BarChart
                  data={attendanceByProgram}
                  margin={{ top: 20, right: 12, left: -12, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="program"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tickFormatter={(v: string) =>
                      v.length > 12 ? `${v.slice(0, 11)}…` : v
                    }
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: "#475569" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F6F8FA" }}
                    formatter={(value, _name, item) => {
                      const p = item?.payload as { hadir?: number; total?: number } | undefined;
                      return [
                        `${value}% (${p?.hadir ?? 0}/${p?.total ?? 0} sesi)`,
                        "Kehadiran",
                      ];
                    }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E2E8F0",
                      background: "#fff",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="rate" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {attendanceByProgram.map((entry) => {
                      const isHigh =
                        highestProgram && entry.program === highestProgram.program;
                      const isLow =
                        lowestProgram &&
                        entry.program === lowestProgram.program &&
                        lowestProgram.program !== highestProgram?.program;
                      const fill = isHigh
                        ? "#4A7A1C"
                        : isLow
                          ? "#E97828"
                          : "#1E6EA3";
                      return <Cell key={entry.program} fill={fill} />;
                    })}
                    <LabelList
                      dataKey="rate"
                      position="top"
                      formatter={(v) => `${v}%`}
                      style={{ fontSize: 11, fontWeight: 700, fill: "#0F172A" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* B. Donut Chart — Persentase Status Kehadiran Siswa */}
        <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 min-w-0 flex flex-col">
          <h2 className="text-sm sm:text-base font-bold text-ink mb-1">
            Persentase Status Kehadiran Siswa
          </h2>
          <p className="text-xs text-text-muted mb-3 sm:mb-4">
            Distribusi catatan kehadiran (Hadir, Izin, Sakit, Alpa).
          </p>

          {totalStatus === 0 ? (
            <EmptyChartState message="Riwayat status kehadiran belum tersedia untuk filter ini." />
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-5 my-auto">
              <div className="relative w-44 h-44 sm:w-48 sm:h-48 shrink-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={176}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={54}
                      outerRadius={78}
                      paddingAngle={2}
                      stroke="none"
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => {
                        const num = Number(value) || 0;
                        const pct = totalStatus > 0 ? Math.round((num / totalStatus) * 1000) / 10 : 0;
                        return [`${num.toLocaleString("id-ID")} (${pct}%)`, String(name)];
                      }}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #E2E8F0",
                        background: "#fff",
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-lg sm:text-xl font-poppins font-bold text-ink tabular-nums">
                    {totalStatus.toLocaleString("id-ID")}
                  </span>
                  <span className="text-[11px] font-medium text-text-muted">
                    Total Catatan
                  </span>
                </div>
              </div>

              <ul className="w-full space-y-2.5">
                {statusData.map((d) => {
                  const pct =
                    totalStatus > 0 ? Math.round((d.value / totalStatus) * 1000) / 10 : 0;
                  return (
                    <li
                      key={d.name}
                      className="flex items-center justify-between gap-3 text-xs sm:text-sm p-2 rounded-xl bg-bg-muted/60"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: d.color }}
                          aria-hidden="true"
                        />
                        <span className="text-ink font-semibold">{d.name}</span>
                      </span>
                      <span className="text-ink font-medium tabular-nums">
                        {d.value.toLocaleString("id-ID")}{" "}
                        <span className="text-text-muted">({pct}%)</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Baris 2: Grafik C & Grafik D */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
        {/* C. Bar Chart — Jumlah Siswa Aktif per Jenjang Pendidikan */}
        <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 min-w-0 flex flex-col">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-ink">
                Jumlah Siswa Aktif per Jenjang
              </h2>
              <p className="text-xs text-text-muted">
                Hanya menghitung siswa dengan status aktif ({totalActiveJenjang} siswa).
              </p>
            </div>
          </div>

          {totalActiveJenjang === 0 ? (
            <EmptyChartState message="Belum ada siswa aktif untuk kategori yang dipilih." />
          ) : (
            <div className="w-full h-56 sm:h-64 min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={210}>
                <BarChart
                  data={jenjangData}
                  margin={{ top: 20, right: 12, left: -16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="jenjang"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#475569" }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#F6F8FA" }}
                    formatter={(value) => [`${value} siswa aktif`, "Jumlah"]}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E2E8F0",
                      background: "#fff",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" fill="#1E6EA3" radius={[6, 6, 0, 0]} maxBarSize={52}>
                    <LabelList
                      dataKey="count"
                      position="top"
                      style={{ fontSize: 11, fontWeight: 700, fill: "#0F172A" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* D. Line Chart — Tren Kehadiran Siswa per Bulan */}
        <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 min-w-0 flex flex-col">
          <h2 className="text-sm sm:text-base font-bold text-ink mb-1">
            Tren Kehadiran Siswa per Bulan
          </h2>
          <p className="text-xs text-text-muted mb-3">
            Perkembangan persentase kehadiran aktual (maksimal 12 bulan terakhir).
          </p>

          {monthlyTrendData.length === 0 ? (
            <EmptyChartState message="Data tren kehadiran bulanan belum tersedia untuk filter ini." />
          ) : (
            <div className="w-full h-56 sm:h-64 min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={210}>
                <LineChart
                  data={monthlyTrendData}
                  margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: "#475569" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: "#475569" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value, _name, item) => {
                      const p = item?.payload as { hadir?: number; total?: number } | undefined;
                      return [
                        `${value}% (${p?.hadir ?? 0}/${p?.total ?? 0} hadir)`,
                        "Tingkat Kehadiran",
                      ];
                    }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #E2E8F0",
                      background: "#fff",
                      fontSize: 12,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#1E6EA3"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#1E6EA3", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6, fill: "#E97828" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Baris 3: E. Stacked Bar Chart — Distribusi Status Pendaftaran per Program */}
      <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 min-w-0">
        <h2 className="text-sm sm:text-base font-bold text-ink mb-1">
          Distribusi Status Pendaftaran per Program
        </h2>
        <p className="text-xs text-text-muted mb-3 sm:mb-4">
          Jumlah pendaftaran berdasarkan program dan status aktual di sistem.
        </p>

        {enrollmentStatusData.length === 0 ? (
          <EmptyChartState message="Data pendaftaran per program belum tersedia untuk filter ini." />
        ) : (
          <div className="w-full h-64 sm:h-72 min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={230}>
              <BarChart
                data={enrollmentStatusData}
                margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="program"
                  tick={{ fontSize: 11, fill: "#475569" }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  tickFormatter={(v: string) =>
                    v.length > 14 ? `${v.slice(0, 13)}…` : v
                  }
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#475569" }}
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
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar
                  dataKey="aktif"
                  name="Aktif (Disetujui)"
                  stackId="status"
                  fill="#1E6EA3"
                />
                <Bar
                  dataKey="pending"
                  name="Menunggu Verifikasi"
                  stackId="status"
                  fill="#E97828"
                />
                <Bar
                  dataKey="selesai_modul"
                  name="Selesai Modul"
                  stackId="status"
                  fill="#4A7A1C"
                />
                <Bar
                  dataKey="berhenti"
                  name="Berhenti"
                  stackId="status"
                  fill="#C62828"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Tabel Rekap Kehadiran Kelas per Bulan */}
      {filteredMonthlyRecap.length > 0 && (
        <section className="bg-white rounded-2xl border border-border p-3.5 sm:p-5 space-y-3 sm:space-y-4 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-ink">
                Rekap Kehadiran Kelas per Bulan
              </h2>
              <p className="text-xs text-text-muted mt-0.5">
                Data langsung dari Supabase view{" "}
                <span className="font-mono">vw_rekap_kehadiran_kelas_bulan</span>
              </p>
            </div>
            <span className="text-xs font-semibold text-primary bg-primary-soft px-3 py-1 rounded-full w-fit">
              {filteredMonthlyRecap.length} Baris Rekap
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
                {filteredMonthlyRecap.slice(0, 15).map((row) => (
                  <tr
                    key={`${row.kode_kelas}-${row.bulan}`}
                    className="hover:bg-slate-50/70"
                  >
                    <td className="py-2.5 px-3 font-bold text-primary">
                      {row.kode_kelas}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-ink">
                      {row.program}{" "}
                      <span className="text-text-muted">({row.tipe_layanan})</span>
                    </td>
                    <td className="py-2.5 px-3 text-text-muted tabular-nums">
                      {row.bulan.slice(0, 7)}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      {row.total_presensi}
                    </td>
                    <td className="py-2.5 px-3 text-right text-success font-semibold tabular-nums">
                      {row.hadir}
                    </td>
                    <td className="py-2.5 px-3 text-right text-info tabular-nums">
                      {row.sakit}
                    </td>
                    <td className="py-2.5 px-3 text-right text-warning tabular-nums">
                      {row.izin}
                    </td>
                    <td className="py-2.5 px-3 text-right text-danger tabular-nums">
                      {row.alpha}
                    </td>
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
