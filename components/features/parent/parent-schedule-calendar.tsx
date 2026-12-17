"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  GraduationCap,
  Info,
  User,
  X,
} from "lucide-react";
import { getTeacherByProgramId, type ParentEnrollment } from "@/lib/parent-store";

interface ParentScheduleCalendarProps {
  /** Kelas anak yang sudah disetujui admin (status "approved"). */
  classes: ParentEnrollment[];
  studentName: string;
}

interface ScheduleEvent {
  id: string;
  enrollmentId: string;
  programId: string;
  programTitle: string;
  programTag: string;
  teacherName: string;
  scheduleLabel: string;
  dayOfWeek: number; // 0=Minggu .. 6=Sabtu
  startMinutes: number;
  endMinutes: number;
  startTime: string;
  endTime: string;
}

interface PositionedEvent extends ScheduleEvent {
  col: number;
  totalCols: number;
}

const HOUR_HEIGHT = 80;

const INDO_MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const INDO_DAYS_FULL = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const INDO_DAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function toIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function formatIndoDate(d: Date): string {
  return `${INDO_DAYS_FULL[d.getDay()]}, ${d.getDate()} ${INDO_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

function getScheduleDays(schedule: string): number[] {
  const s = schedule.toLowerCase();
  const days: number[] = [];
  if (s.includes("minggu")) days.push(0);
  if (s.includes("senin")) days.push(1);
  if (s.includes("selasa")) days.push(2);
  if (s.includes("rabu")) days.push(3);
  if (s.includes("kamis")) days.push(4);
  if (s.includes("jumat")) days.push(5);
  if (s.includes("sabtu")) days.push(6);
  return days;
}

function parseTime(schedule: string): { start: number; end: number } | null {
  const m = schedule.match(/(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  if (!m) return null;
  const start = Math.min(23, Number(m[1])) * 60 + Math.min(59, Number(m[2]));
  const rawEnd = Math.min(24, Number(m[3])) * 60 + Math.min(59, Number(m[4]));
  const end = rawEnd > start ? rawEnd : start + 60;
  return { start, end: Math.min(24 * 60, end) };
}

function fmtMinutes(total: number): string {
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/**
 * Mengubah pilihan jadwal pendaftaran menjadi sesi mingguan.
 * - Ada nama hari + jam  -> tampil di kalender pada hari tersebut.
 * - Tanpa nama hari tapi ada jam ("Kelas Sore", "Malam") -> mengikuti aturan
 *   kalender pengajar (Malam = Selasa & Kamis, lainnya Senin/Rabu/Jumat).
 * - Tanpa jam (mis. "Kelas VIP (Jadwal Fleksibel)") -> tidak masuk kalender,
 *   ditampilkan di daftar "Jadwal Fleksibel".
 */
function buildEvents(classes: ParentEnrollment[]): {
  events: ScheduleEvent[];
  flexible: ParentEnrollment[];
} {
  const events: ScheduleEvent[] = [];
  const flexible: ParentEnrollment[] = [];

  for (const cls of classes) {
    const label = cls.selectedSchedule || "";
    const time = parseTime(label);
    if (!time) {
      flexible.push(cls);
      continue;
    }
    let days = getScheduleDays(label);
    if (days.length === 0) {
      days = label.toLowerCase().includes("malam") ? [2, 4] : [1, 3, 5];
    }
    for (const dow of days) {
      events.push({
        id: `${cls.id}-${dow}`,
        enrollmentId: cls.id,
        programId: cls.programId,
        programTitle: cls.programTitle,
        programTag: cls.programTag,
        teacherName: getTeacherByProgramId(cls.programId),
        scheduleLabel: label,
        dayOfWeek: dow,
        startMinutes: time.start,
        endMinutes: time.end,
        startTime: fmtMinutes(time.start),
        endTime: fmtMinutes(time.end),
      });
    }
  }
  return { events, flexible };
}

function getProgramStyle(programId: string): { pill: string; badge: string } {
  switch (programId) {
    case "kelas-coding":
      return {
        pill: "bg-purple-soft border-l-[3px] border-l-purple",
        badge: "bg-purple",
      };
    case "kelas-calistung":
      return {
        pill: "bg-accent-soft border-l-[3px] border-l-accent-strong",
        badge: "bg-accent-strong",
      };
    case "kelas-inggris":
      return {
        pill: "bg-success-soft border-l-[3px] border-l-success",
        badge: "bg-success",
      };
    case "pengembangan-karir":
      return {
        pill: "bg-info-soft border-l-[3px] border-l-info",
        badge: "bg-info",
      };
    default:
      return {
        pill: "bg-primary-soft border-l-[3px] border-l-primary",
        badge: "bg-primary",
      };
  }
}

function layoutDay(events: ScheduleEvent[]): PositionedEvent[] {
  const sorted = [...events].sort(
    (a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes
  );
  const result: PositionedEvent[] = [];
  let cluster: ScheduleEvent[] = [];
  let clusterEnd = -1;

  const flush = () => {
    if (cluster.length === 0) return;
    const colEnds: number[] = [];
    const assigned: { ev: ScheduleEvent; col: number }[] = [];
    for (const ev of cluster) {
      let idx = colEnds.findIndex((end) => end <= ev.startMinutes);
      if (idx === -1) {
        idx = colEnds.length;
        colEnds.push(ev.endMinutes);
      } else {
        colEnds[idx] = ev.endMinutes;
      }
      assigned.push({ ev, col: idx });
    }
    for (const a of assigned) {
      result.push({ ...a.ev, col: a.col, totalCols: colEnds.length });
    }
    cluster = [];
    clusterEnd = -1;
  };

  for (const ev of sorted) {
    if (cluster.length > 0 && ev.startMinutes >= clusterEnd) flush();
    cluster.push(ev);
    clusterEnd = Math.max(clusterEnd, ev.endMinutes);
  }
  flush();
  return result;
}

export function ParentScheduleCalendar({
  classes,
  studentName,
}: ParentScheduleCalendarProps) {
  const [view, setView] = useState<"day" | "week" | "month">("month");
  const [date, setDate] = useState<Date>(() => new Date());
  const [filterClass, setFilterClass] = useState<string>("all");
  const [selected, setSelected] = useState<{ ev: ScheduleEvent; date: Date } | null>(null);
  const [dayModal, setDayModal] = useState<{ date: Date; events: ScheduleEvent[] } | null>(
    null
  );
  const hourScrollRef = useRef<HTMLDivElement>(null);

  const { events: allEvents, flexible } = useMemo(() => buildEvents(classes), [classes]);

  const events = useMemo(
    () =>
      filterClass === "all"
        ? allEvents
        : allEvents.filter((e) => e.enrollmentId === filterClass),
    [allEvents, filterClass]
  );

  const legend = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of classes) map.set(c.programId, c.programTitle);
    return Array.from(map.entries());
  }, [classes]);

  // Saat tampilan Hari/Pekan dibuka, langsung gulir ke jam kelas paling awal.
  useEffect(() => {
    if (!hourScrollRef.current) return;
    const first = events.length ? Math.min(...events.map((e) => e.startMinutes)) : 8 * 60;
    hourScrollRef.current.scrollTop = Math.max(0, (first / 60 - 0.5) * HOUR_HEIGHT);
  }, [view, date, events]);

  const today = new Date();
  const todayIso = toIso(today);
  const year = date.getFullYear();
  const month = date.getMonth();

  const monthCells = useMemo(() => {
    const first = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const total = Math.ceil((first + daysInMonth) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(year, month, i - first + 1);
      return {
        date: d,
        iso: toIso(d),
        inMonth: d.getMonth() === month,
        events: events
          .filter((e) => e.dayOfWeek === d.getDay())
          .sort((a, b) => a.startMinutes - b.startMinutes),
      };
    });
  }, [year, month, events]);

  const step = (dir: -1 | 1) => {
    const d = new Date(date);
    if (view === "day") d.setDate(d.getDate() + dir);
    else if (view === "week") d.setDate(d.getDate() + dir * 7);
    else d.setMonth(d.getMonth() + dir, 1);
    setDate(d);
  };

  const rangeLabel = (() => {
    const fmt = (d: Date, withYear = true) =>
      d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        ...(withYear ? { year: "numeric" } : {}),
      });
    if (view === "day") return fmt(date);
    if (view === "week") {
      const start = new Date(year, month, date.getDate() - date.getDay());
      const end = new Date(year, month, date.getDate() - date.getDay() + 6);
      return `${fmt(start, false)} - ${fmt(end)}`;
    }
    return `${fmt(new Date(year, month, 1), false)} - ${fmt(new Date(year, month + 1, 0))}`;
  })();

  const openDay = (d: Date) => {
    setDate(d);
    setView("day");
  };

  const renderTimeline = () => {
    const isWeek = view === "week";
    const days: Date[] = isWeek
      ? Array.from(
          { length: 7 },
          (_, i) => new Date(year, month, date.getDate() - date.getDay() + i)
        )
      : [new Date(year, month, date.getDate())];

    const columns = days.map((d) => ({
      date: d,
      iso: toIso(d),
      isToday: toIso(d) === todayIso,
      events: layoutDay(events.filter((e) => e.dayOfWeek === d.getDay())),
    }));
    const total = columns.reduce((acc, c) => acc + c.events.length, 0);

    return (
      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div className="px-4 py-2.5 bg-bg-muted/60 border-b border-border flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink">
            {isWeek
              ? `Jadwal Pekan Ini (${total} sesi)`
              : `${formatIndoDate(days[0])} • ${total} sesi`}
          </span>
          <span className="text-[11px] text-text-muted">Waktu dalam WITA</span>
        </div>

        <div className="overflow-x-auto">
          <div className={isWeek ? "min-w-[720px]" : "w-full"}>
            <div className="flex border-b border-border bg-white">
              <div className="w-14 shrink-0 border-r border-border" />
              <div
                className={`flex-1 grid ${isWeek ? "grid-cols-7" : "grid-cols-1"} divide-x divide-border`}
              >
                {columns.map((col) => (
                  <button
                    key={`hdr-${col.iso}`}
                    type="button"
                    onClick={() => isWeek && openDay(col.date)}
                    className={`py-2.5 px-2 flex flex-col items-center gap-1 ${
                      isWeek ? "hover:bg-slate-50 cursor-pointer" : "cursor-default"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-semibold uppercase ${
                        col.isToday ? "text-primary" : "text-text-muted"
                      }`}
                    >
                      {INDO_DAYS_SHORT[col.date.getDay()]}
                    </span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold tabular-nums ${
                        col.isToday ? "bg-primary text-white" : "text-ink"
                      }`}
                    >
                      {col.date.getDate()}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div
              ref={hourScrollRef}
              data-lenis-prevent
              className="max-h-[min(520px,60vh)] overflow-y-auto"
            >
              <div className="flex relative">
                <div className="w-14 shrink-0 border-r border-border bg-slate-50/40">
                  {Array.from({ length: 24 }, (_, h) => (
                    <div
                      key={h}
                      style={{ height: HOUR_HEIGHT }}
                      className="pr-2 pt-1 text-right text-[10px] font-semibold text-slate-400 tabular-nums border-b border-border/50"
                    >
                      {String(h).padStart(2, "0")}:00
                    </div>
                  ))}
                </div>

                <div
                  className={`flex-1 grid ${isWeek ? "grid-cols-7" : "grid-cols-1"} divide-x divide-border`}
                >
                  {columns.map((col) => (
                    <div
                      key={`body-${col.iso}`}
                      className="relative"
                      style={{ height: 24 * HOUR_HEIGHT }}
                    >
                      {Array.from({ length: 24 }, (_, i) => (
                        <div
                          key={i}
                          style={{ height: HOUR_HEIGHT }}
                          className="border-b border-border/50"
                        />
                      ))}

                      {col.isToday && (
                        <div
                          className="absolute inset-x-0 z-20 h-[2px] bg-red-500 pointer-events-none"
                          style={{
                            top:
                              ((today.getHours() * 60 + today.getMinutes()) / 60) * HOUR_HEIGHT,
                          }}
                        />
                      )}

                      {col.events.map((ev) => {
                        const w = 100 / ev.totalCols;
                        // Sesi pendek tetap harus terbaca: tinggi minimum agar teks tidak terpotong.
                        const minH = isWeek ? 48 : 68;
                        const height = Math.max(
                          minH,
                          ((ev.endMinutes - ev.startMinutes) / 60) * HOUR_HEIGHT
                        );
                        return (
                          <button
                            key={`${col.iso}-${ev.id}`}
                            type="button"
                            onClick={() => setSelected({ ev, date: col.date })}
                            style={{
                              top: (ev.startMinutes / 60) * HOUR_HEIGHT,
                              height,
                              left: `calc(${ev.col * w}% + 2px)`,
                              width: `calc(${w}% - 4px)`,
                            }}
                            className={`absolute z-10 rounded-md px-2 py-1.5 text-left flex flex-col justify-start gap-0.5 overflow-hidden shadow-xs cursor-pointer transition hover:brightness-95 ${
                              getProgramStyle(ev.programId).pill
                            }`}
                          >
                            <span
                              className={`font-bold text-ink leading-tight ${
                                isWeek ? "text-[10px] line-clamp-2" : "text-xs sm:text-[13px] line-clamp-2"
                              }`}
                            >
                              {ev.programTitle}
                            </span>
                            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-700 tabular-nums leading-tight">
                              {ev.startTime} - {ev.endTime}
                              {isWeek ? "" : " WITA"}
                            </span>
                            {!isWeek && (
                              <span className="text-[10px] sm:text-[11px] text-slate-600 leading-tight truncate">
                                Pengajar: {ev.teacherName}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-ink">Jadwal Bimbel</h1>
        <p className="text-sm text-text-muted">
          Pantau jadwal kelas bimbel yang diikuti{" "}
          <strong className="text-ink">{studentName}</strong>.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-5 h-5 text-primary shrink-0" />
          <h2 className="text-lg sm:text-xl font-bold text-primary tracking-tight uppercase">
            Kalender Jadwal Kelas
          </h2>
        </div>

        <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-ink">
          <Info className="w-4 h-4 text-primary shrink-0" />
          <p>
            Jadwal tampil otomatis sesuai hari dan jam kelas yang dipilih saat pendaftaran.
            Klik jadwal untuk melihat detail kelas dan pengajar.
          </p>
        </div>

        {allEvents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-bg-muted/40 p-10 text-center">
            <Calendar className="w-10 h-10 text-text-muted mx-auto mb-3 opacity-60" />
            <p className="text-base font-bold text-ink">Belum ada jadwal terpasang di kalender</p>
            <p className="text-sm text-text-muted mt-1">
              Jadwal akan muncul di sini setelah kelas anak disetujui dan memiliki hari serta jam
              tetap.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex flex-wrap items-center gap-2">
                {legend.map(([programId, title]) => (
                  <span
                    key={programId}
                    className={`px-3 py-1 rounded-lg text-xs font-bold text-white ${
                      getProgramStyle(programId).badge
                    }`}
                  >
                    {title}
                  </span>
                ))}
              </div>
              {classes.length > 1 && (
                <select
                  aria-label="Filter kelas"
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="h-9 px-3 rounded-xl border border-border bg-white text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="all">Semua Kelas</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.programTitle}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 items-center gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center rounded-lg border border-border bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Periode sebelumnya"
                    className="min-h-[34px] px-2.5 hover:bg-bg-muted text-ink border-r border-border cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Periode berikutnya"
                    className="min-h-[34px] px-2.5 hover:bg-bg-muted text-ink cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setDate(new Date())}
                  className="min-h-[34px] px-3.5 rounded-lg border border-border bg-white hover:bg-bg-muted text-xs font-semibold text-ink cursor-pointer"
                >
                  Sekarang
                </button>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-primary lg:text-center">
                {INDO_MONTHS[month]} {year}
              </h3>

              <div className="flex flex-wrap items-center lg:justify-end gap-2.5">
                <div className="min-h-[36px] px-3.5 rounded-xl border border-border bg-white text-xs font-semibold text-ink inline-flex items-center gap-2 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-text-muted shrink-0" />
                  {rangeLabel}
                </div>
                <div className="bg-slate-100 p-1 rounded-xl inline-flex items-center gap-0.5">
                  {(
                    [
                      { id: "day", label: "Hari" },
                      { id: "week", label: "Pekan" },
                      { id: "month", label: "Bulan" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setView(tab.id)}
                      className={`min-h-[30px] px-3.5 rounded-lg text-xs transition cursor-pointer ${
                        view === tab.id
                          ? "bg-white text-ink font-semibold shadow-xs"
                          : "text-text-muted hover:text-ink font-medium"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {view === "month" ? (
              <>
                {/* Tablet & desktop */}
                <div className="hidden sm:block overflow-x-auto pb-1">
                  <div className="min-w-[680px] p-3 sm:p-4 rounded-xl bg-[linear-gradient(180deg,#f6f7f9,#eceef1)]">
                    <div className="grid grid-cols-7 gap-1 text-[11px] font-semibold tracking-wider uppercase text-slate-500 text-right">
                      {INDO_DAYS_SHORT.map((d) => (
                        <div key={d} className="pb-2 pr-2">
                          {d}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                      {monthCells.map((cell) => {
                        const isToday = cell.iso === todayIso;
                        const visible = cell.events.slice(0, 3);
                        const extra = cell.events.length - visible.length;
                        return (
                          <div
                            key={cell.iso}
                            onClick={() => openDay(cell.date)}
                            title={`Lihat jadwal per jam ${formatIndoDate(cell.date)}`}
                            className={`min-h-[120px] p-2 rounded-[6px] flex flex-col gap-1.5 transition-[box-shadow,transform] duration-200 cursor-pointer ${
                              !cell.inMonth
                                ? "bg-[linear-gradient(180deg,#e4e7ec,#d9dde4)]"
                                : isToday
                                  ? "bg-white shadow-[0_4px_12px_rgba(0,0,0,0.09)] ring-1 ring-primary/30 hover:shadow-[0_10px_24px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
                                  : "bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-1">
                              <span className="text-[11px] font-semibold leading-tight pt-0.5 text-accent-strong">
                                {isToday ? "Hari Ini" : ""}
                              </span>
                              <span
                                className={`text-[18px] leading-none tabular-nums ${
                                  cell.inMonth ? "text-slate-700" : "text-slate-500 opacity-40"
                                }`}
                              >
                                {cell.date.getDate()}
                              </span>
                            </div>
                            <div className={`space-y-1 ${!cell.inMonth ? "opacity-55" : ""}`}>
                              {visible.map((ev) => (
                                <button
                                  key={`${cell.iso}-${ev.id}`}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelected({ ev, date: cell.date });
                                  }}
                                  title={`${ev.programTitle} • ${ev.startTime}-${ev.endTime}`}
                                  className={`w-full h-[22px] px-1.5 rounded-[4px] flex items-center justify-between gap-1 cursor-pointer transition hover:brightness-95 ${
                                    getProgramStyle(ev.programId).pill
                                  }`}
                                >
                                  <span className="text-[10px] font-bold text-slate-700 shrink-0 tabular-nums">
                                    {ev.startTime}
                                  </span>
                                  <span className="text-[10px] text-slate-700 font-semibold truncate text-right flex-1">
                                    {ev.programTitle}
                                  </span>
                                </button>
                              ))}
                              {extra > 0 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setDayModal({ date: cell.date, events: cell.events });
                                  }}
                                  className="w-full text-left text-[10px] font-semibold text-primary hover:underline px-1 cursor-pointer"
                                >
                                  +{extra} lainnya
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Mobile */}
                <div className="sm:hidden rounded-xl border border-border bg-white overflow-hidden">
                  <div className="grid grid-cols-7 bg-slate-50/70">
                    {INDO_DAYS_SHORT.map((d, i) => (
                      <div
                        key={d}
                        className={`py-2 text-center text-[11px] font-semibold ${
                          today.getDay() === i ? "text-primary font-bold" : "text-text-muted"
                        }`}
                      >
                        {d}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 border-t border-border divide-x divide-y divide-border">
                    {monthCells.map((cell) => {
                      const isToday = cell.iso === todayIso;
                      return (
                        <div
                          key={`mob-${cell.iso}`}
                          onClick={() => openDay(cell.date)}
                          className={`min-h-[72px] p-1 flex flex-col gap-0.5 cursor-pointer ${
                            !cell.inMonth
                              ? "bg-slate-50/70"
                              : isToday
                                ? "bg-primary-soft/25"
                                : "bg-white"
                          }`}
                        >
                          <div className="flex justify-center pb-0.5">
                            <span
                              className={`text-[11px] leading-none tabular-nums ${
                                isToday
                                  ? "bg-primary text-white font-bold rounded-full px-2 py-0.5"
                                  : cell.inMonth
                                    ? "text-ink font-medium py-0.5"
                                    : "text-text-muted/50 py-0.5"
                              }`}
                            >
                              {cell.date.getDate()}
                            </span>
                          </div>
                          <div
                            className={`flex flex-col gap-0.5 min-w-0 ${
                              !cell.inMonth ? "opacity-50" : ""
                            }`}
                          >
                            {cell.events.slice(0, 2).map((ev) => (
                              <button
                                key={`${cell.iso}-mob-${ev.id}`}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelected({ ev, date: cell.date });
                                }}
                                className={`w-full px-1 py-0.5 rounded-[3px] text-[9px] leading-tight font-semibold text-slate-700 truncate text-left cursor-pointer ${
                                  getProgramStyle(ev.programId).pill
                                }`}
                              >
                                {ev.programTitle}
                              </button>
                            ))}
                            {cell.events.length > 2 && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDayModal({ date: cell.date, events: cell.events });
                                }}
                                className="w-full text-left text-[9px] font-bold text-primary px-0.5 cursor-pointer"
                              >
                                +{cell.events.length - 2}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              renderTimeline()
            )}
          </>
        )}
      </div>

      {/* Ringkasan jadwal mingguan tiap kelas */}
      {classes.length > 0 && (
        <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-ink">Ringkasan Jadwal Kelas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {classes.map((c) => (
              <div
                key={c.id}
                className={`p-4 rounded-xl space-y-1.5 ${getProgramStyle(c.programId).pill}`}
              >
                <p className="text-sm font-bold text-ink">{c.programTitle}</p>
                <p className="text-xs text-slate-700 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  {c.selectedSchedule}
                </p>
                <p className="text-xs text-slate-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  Pengajar: {getTeacherByProgramId(c.programId)}
                </p>
              </div>
            ))}
          </div>
          {flexible.length > 0 && (
            <p className="text-xs text-text-muted">
              Kelas dengan jadwal fleksibel (
              {flexible.map((f) => f.programTitle).join(", ")}) belum memiliki hari dan jam tetap,
              jadi tidak tampil di kalender. Jadwalnya dikonfirmasi oleh admin NextGen.
            </p>
          )}
        </div>
      )}

      {/* Modal detail sesi */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-2xl border border-border max-w-md w-full p-5 sm:p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary-soft text-primary">
                  {selected.ev.programTag}
                </span>
                <h3 className="text-lg font-bold text-ink mt-1.5">{selected.ev.programTitle}</h3>
                <p className="text-xs text-text-muted">{formatIndoDate(selected.date)}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup detail jadwal"
                className="p-1.5 rounded-lg text-text-muted hover:text-ink hover:bg-bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 text-xs sm:text-sm bg-bg-muted/60 rounded-xl p-3.5 border border-border">
              <div className="flex items-center gap-2 text-ink">
                <Clock className="w-4 h-4 text-primary shrink-0" />
                <span className="font-semibold">
                  {INDO_DAYS_FULL[selected.ev.dayOfWeek]}, {selected.ev.startTime} –{" "}
                  {selected.ev.endTime} WITA
                </span>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <User className="w-4 h-4 text-primary shrink-0" />
                <span>
                  Pengajar: <strong>{selected.ev.teacherName}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <GraduationCap className="w-4 h-4 text-primary shrink-0" />
                <span>
                  Siswa: <strong>{studentName}</strong>
                </span>
              </div>
              <div className="pt-1 border-t border-border/70 text-xs text-text-muted">
                Jadwal terdaftar: {selected.ev.scheduleLabel}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal daftar jadwal satu hari */}
      {dayModal && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setDayModal(null)}
        >
          <div
            className="bg-white rounded-2xl border border-border max-w-md w-full p-5 shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-ink">
                Jadwal {formatIndoDate(dayModal.date)}
              </h3>
              <button
                type="button"
                onClick={() => setDayModal(null)}
                aria-label="Tutup daftar jadwal"
                className="p-1.5 rounded-lg text-text-muted hover:text-ink hover:bg-bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {dayModal.events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSelected({ ev, date: dayModal.date });
                    setDayModal(null);
                  }}
                  className={`w-full p-3 rounded-xl text-left flex items-center justify-between gap-3 cursor-pointer transition hover:brightness-95 ${
                    getProgramStyle(ev.programId).pill
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink truncate">{ev.programTitle}</p>
                    <p className="text-[11px] text-slate-600 truncate">{ev.teacherName}</p>
                  </div>
                  <span className="text-xs font-bold text-primary shrink-0 tabular-nums">
                    {ev.startTime}–{ev.endTime}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
