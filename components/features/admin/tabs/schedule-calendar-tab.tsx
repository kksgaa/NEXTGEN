"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Users,
  X,
} from "lucide-react";

interface DbClassDetail {
  kode_kelas: string;
  program: string;
  tipe_layanan: string;
  kategori_mapel: string;
  jenjang_target: string;
  tutor_utama: string;
  tutor_pendamping: string | null;
  spesialisasi: string | null;
  mapel_list: string[];
  jadwal_list: string[];
  active_students: number;
}

interface CalendarSessionItem {
  id: string;
  kodeKelas: string;
  program: string;
  tipeLayanan: string;
  jenjangTarget: string;
  tutorUtama: string;
  tutorPendamping: string | null;
  mapelList: string[];
  activeStudents: number;
  dayOfWeek: number; // 0=Minggu .. 6=Sabtu
  dayName: string;
  startMinutes: number;
  endMinutes: number;
  startTime: string;
  endTime: string;
  scheduleLabel: string;
}

interface PositionedEvent extends CalendarSessionItem {
  col: number;
  totalCols: number;
  clusterId: number;
}

// Tinggi 1 jam (px); cukup agar 5 kelas 90 menit yang bentrok muat ditumpuk.
const HOUR_HEIGHT = 80;

const DAY_NAME_TO_NUM: Record<string, number> = {
  minggu: 0,
  senin: 1,
  selasa: 2,
  rabu: 3,
  kamis: 4,
  jumat: 5,
  sabtu: 6,
};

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

const INDO_DAYS_SHORT = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function getTodayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function formatIndoDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dateObj = new Date(y, m - 1, d);
  return `${INDO_DAYS_SHORT[dateObj.getDay()]}, ${d} ${INDO_MONTHS[m - 1]} ${y}`;
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 15 * 60 + 30;
  return h * 60 + m;
}

function parseJadwalEntry(
  cls: DbClassDetail,
  jadwalLabel: string,
  idx: number
): CalendarSessionItem | null {
  const lower = jadwalLabel.toLowerCase();
  let dayOfWeek = -1;
  let dayName = "";
  for (const [key, num] of Object.entries(DAY_NAME_TO_NUM)) {
    if (lower.includes(key)) {
      dayOfWeek = num;
      dayName = key.charAt(0).toUpperCase() + key.slice(1);
      break;
    }
  }
  if (dayOfWeek < 0) return null;

  const timeMatch = jadwalLabel.match(/(\d{1,2})[:.](\d{2})\s*[-–]\s*(\d{1,2})[:.](\d{2})/);
  const startTime = timeMatch
    ? `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`
    : "15:30";
  const endTime = timeMatch
    ? `${timeMatch[3].padStart(2, "0")}:${timeMatch[4]}`
    : "16:30";

  return {
    id: `${cls.kode_kelas}-${idx}-${dayOfWeek}-${startTime}`,
    kodeKelas: cls.kode_kelas,
    program: cls.program,
    tipeLayanan: cls.tipe_layanan,
    jenjangTarget: cls.jenjang_target,
    tutorUtama: cls.tutor_utama || "Belum ditentukan",
    tutorPendamping: cls.tutor_pendamping,
    mapelList: cls.mapel_list ?? [],
    activeStudents: cls.active_students ?? 0,
    dayOfWeek,
    dayName,
    startMinutes: parseMinutes(startTime),
    endMinutes: Math.max(parseMinutes(startTime) + 30, parseMinutes(endTime)),
    startTime,
    endTime,
    scheduleLabel: jadwalLabel,
  };
}

// Warna dan legenda disamakan dengan kalender portal pengajar.
const PROGRAM_STYLES = [
  { keys: [], title: "Bimbel Mata Pelajaran", badge: "bg-primary", pill: "bg-primary-soft border-l-[3px] border-l-primary" },
  { keys: ["coding"], title: "Kelas Coding", badge: "bg-purple", pill: "bg-purple-soft border-l-[3px] border-l-purple" },
  { keys: ["calistung"], title: "Kelas Calistung", badge: "bg-accent-strong", pill: "bg-accent-soft border-l-[3px] border-l-accent-strong" },
  { keys: ["inggris", "english"], title: "Kelas Bahasa Inggris", badge: "bg-success", pill: "bg-success-soft border-l-[3px] border-l-success" },
  { keys: ["karir"], title: "Pengembangan Karir", badge: "bg-info", pill: "bg-info-soft border-l-[3px] border-l-info" },
];

function getProgramSoftPillClass(program: string): string {
  const lower = program.toLowerCase();
  const match = PROGRAM_STYLES.find((st) => st.keys.some((k) => lower.includes(k)));
  return (match ?? PROGRAM_STYLES[0]).pill;
}

function layoutEventsForDay(events: CalendarSessionItem[]): PositionedEvent[] {
  const sorted = [...events].sort(
    (a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes
  );
  const result: PositionedEvent[] = [];
  let cluster: CalendarSessionItem[] = [];
  let clusterEnd = -1;
  let clusterId = 0;

  const flushCluster = () => {
    if (cluster.length === 0) return;
    const colEnds: number[] = [];
    const assigned: { ev: CalendarSessionItem; col: number }[] = [];
    for (const ev of cluster) {
      let colIdx = colEnds.findIndex((end) => end <= ev.startMinutes);
      if (colIdx === -1) {
        colIdx = colEnds.length;
        colEnds.push(ev.endMinutes);
      } else {
        colEnds[colIdx] = ev.endMinutes;
      }
      assigned.push({ ev, col: colIdx });
    }
    const totalCols = colEnds.length;
    for (const item of assigned) {
      result.push({ ...item.ev, col: item.col, totalCols, clusterId });
    }
    clusterId += 1;
    cluster = [];
    clusterEnd = -1;
  };

  for (const ev of sorted) {
    if (cluster.length > 0 && ev.startMinutes >= clusterEnd) {
      flushCluster();
    }
    cluster.push(ev);
    clusterEnd = Math.max(clusterEnd, ev.endMinutes);
  }
  flushCluster();
  return result;
}

export function ScheduleCalendarTab() {
  const [classes, setClasses] = useState<DbClassDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [calendarView, setCalendarView] = useState<"day" | "week" | "month">("month");
  const [calendarDate, setCalendarDate] = useState<Date>(() => new Date());
  const [filterProgram, setFilterProgram] = useState<string>("all");
  const [filterTutor, setFilterTutor] = useState<string>("all");
  const [selectedEvent, setSelectedEvent] = useState<{
    ev: CalendarSessionItem;
    dateIso: string;
  } | null>(null);
  const [dayEventsModal, setDayEventsModal] = useState<{
    dateIso: string;
    events: CalendarSessionItem[];
  } | null>(null);

  const hourScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (Array.isArray(data.classes)) {
          setClasses(data.classes as DbClassDetail[]);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const programOptions = useMemo(() => {
    return Array.from(new Set(classes.map((c) => c.program))).sort();
  }, [classes]);

  const tutorOptions = useMemo(() => {
    const names = new Set<string>();
    for (const c of classes) {
      if (c.tutor_utama) names.add(c.tutor_utama);
      if (c.tutor_pendamping) names.add(c.tutor_pendamping);
    }
    return Array.from(names).sort();
  }, [classes]);

  const allSessions = useMemo<CalendarSessionItem[]>(() => {
    const list: CalendarSessionItem[] = [];
    for (const cls of classes) {
      if (filterProgram !== "all" && cls.program !== filterProgram) continue;
      if (
        filterTutor !== "all" &&
        cls.tutor_utama !== filterTutor &&
        cls.tutor_pendamping !== filterTutor
      ) {
        continue;
      }
      for (let i = 0; i < (cls.jadwal_list?.length ?? 0); i++) {
        const parsed = parseJadwalEntry(cls, cls.jadwal_list[i], i);
        if (parsed) list.push(parsed);
      }
    }
    return list.sort((a, b) => a.startMinutes - b.startMinutes);
  }, [classes, filterProgram, filterTutor]);

  // Grid berisi 24 jam; saat dibuka, langsung tampilkan jam kelas paling awal.
  useEffect(() => {
    const firstHour = allSessions.length
      ? Math.floor(allSessions[0].startMinutes / 60)
      : 7;
    if (hourScrollRef.current) {
      hourScrollRef.current.scrollTop = firstHour * HOUR_HEIGHT;
    }
  }, [calendarView, calendarDate, allSessions]);

  const todayIso = getTodayIso();
  const calYear = calendarDate.getFullYear();
  const calMonth = calendarDate.getMonth();
  const firstDayOfMonth = new Date(calYear, calMonth, 1).getDay();
  const daysInCurrMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(calYear, calMonth, 0).getDate();

  const calendarCells = useMemo(() => {
    const totalCells = Math.ceil((firstDayOfMonth + daysInCurrMonth) / 7) * 7;
    const cells: {
      dateIso: string;
      dayNumber: number;
      inCurrentMonth: boolean;
      dayOfWeek: number;
      events: CalendarSessionItem[];
    }[] = [];

    for (let i = 0; i < totalCells; i++) {
      let y = calYear;
      let m = calMonth;
      let d = 1;
      let inCurrentMonth = true;

      if (i < firstDayOfMonth) {
        inCurrentMonth = false;
        d = daysInPrevMonth - (firstDayOfMonth - 1 - i);
        m = calMonth - 1;
        if (m < 0) {
          m = 11;
          y -= 1;
        }
      } else if (i >= firstDayOfMonth + daysInCurrMonth) {
        inCurrentMonth = false;
        d = i - (firstDayOfMonth + daysInCurrMonth) + 1;
        m = calMonth + 1;
        if (m > 11) {
          m = 0;
          y += 1;
        }
      } else {
        d = i - firstDayOfMonth + 1;
      }

      const dayOfWeek = new Date(y, m, d).getDay();
      const dateIso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const matched = allSessions.filter((ev) => ev.dayOfWeek === dayOfWeek);

      cells.push({
        dateIso,
        dayNumber: d,
        inCurrentMonth,
        dayOfWeek,
        events: matched,
      });
    }
    return cells;
  }, [calYear, calMonth, firstDayOfMonth, daysInCurrMonth, daysInPrevMonth, allSessions]);

  const navigateCalendar = (dir: -1 | 1) => {
    const d = new Date(calendarDate);
    if (calendarView === "day") {
      d.setDate(d.getDate() + dir);
    } else if (calendarView === "week") {
      d.setDate(d.getDate() + dir * 7);
    } else {
      d.setMonth(d.getMonth() + dir, 1);
    }
    setCalendarDate(d);
  };

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-14 bg-white rounded-2xl border border-border" />
        <div className="h-96 bg-white rounded-2xl border border-border" />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Kartu Kalender: tata letak mengikuti portal pengajar */}
      <div className="bg-white rounded-2xl border border-border p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5">
          <Calendar className="w-5 h-5 text-primary shrink-0" />
          <h1 className="text-lg sm:text-xl font-bold text-primary tracking-tight uppercase">
            Kalender Jadwal
          </h1>
        </div>

        <div className="rounded-xl bg-primary-soft/70 border border-primary/20 px-4 py-3 flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-ink">
          <Info className="w-4 h-4 text-primary shrink-0" />
          <p>
            Jadwal kelas bimbel aktif ditampilkan otomatis sesuai hari dan jam
            kelas. Klik jadwal untuk melihat detail kelas.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {PROGRAM_STYLES.map((st) => (
              <span
                key={st.title}
                className={`px-3 py-1 rounded-lg text-xs font-bold text-white ${st.badge}`}
              >
                {st.title}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter program"
              value={filterProgram}
              onChange={(e) => setFilterProgram(e.target.value)}
              className="h-9 px-3 rounded-xl border border-border bg-white text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Semua Program</option>
              {programOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter pengajar"
              value={filterTutor}
              onChange={(e) => setFilterTutor(e.target.value)}
              className="h-9 px-3 rounded-xl border border-border bg-white text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Semua Pengajar</option>
              {tutorOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 items-center gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center rounded-lg border border-border bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => navigateCalendar(-1)}
                aria-label="Periode sebelumnya"
                className="min-h-[34px] px-2.5 hover:bg-bg-muted text-ink border-r border-border cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateCalendar(1)}
                aria-label="Periode berikutnya"
                className="min-h-[34px] px-2.5 hover:bg-bg-muted text-ink cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => setCalendarDate(new Date())}
              className="min-h-[34px] px-3.5 rounded-lg border border-border bg-white hover:bg-bg-muted text-xs font-semibold text-ink cursor-pointer"
            >
              Sekarang
            </button>
          </div>

          <h2 className="text-lg sm:text-xl font-bold text-primary lg:text-center">
            {INDO_MONTHS[calMonth]} {calYear}
          </h2>

          <div className="flex flex-wrap items-center lg:justify-end gap-2.5">
            <div className="min-h-[36px] px-3.5 rounded-xl border border-border bg-white text-xs font-semibold text-ink inline-flex items-center gap-2 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-text-muted shrink-0" />
              {(() => {
                const fmt = (d: Date, year = true) =>
                  d.toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    ...(year ? { year: "numeric" } : {}),
                  });
                if (calendarView === "day") return fmt(calendarDate);
                const day = calendarDate.getDate() - calendarDate.getDay();
                const [from, to] =
                  calendarView === "week"
                    ? [new Date(calYear, calMonth, day), new Date(calYear, calMonth, day + 6)]
                    : [new Date(calYear, calMonth, 1), new Date(calYear, calMonth + 1, 0)];
                return `${fmt(from, false)} - ${fmt(to)}`;
              })()}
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
                  onClick={() => setCalendarView(tab.id)}
                  className={`min-h-[30px] px-3.5 rounded-lg text-xs transition cursor-pointer ${
                    calendarView === tab.id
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

        {/* Konten Kalender */}
        {calendarView === "month" ? (
          <>
            {/* Desktop & Tablet (>= 640px): Grid 7 Kolom Kartu Mengambang */}
            <div className="hidden sm:block overflow-x-auto pb-1">
              <div className="min-w-[680px] p-3 sm:p-4 rounded-xl bg-[linear-gradient(180deg,#f6f7f9,#eceef1)]">
                <div className="grid grid-cols-7 gap-1 text-[11px] font-semibold tracking-wider uppercase text-slate-500 text-right">
                  {["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"].map((day) => (
                    <div key={day} className="pb-2 pr-2">
                      {day}
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  {Array.from(
                    { length: Math.ceil(calendarCells.length / 7) },
                    (_, weekIdx) => {
                      const weekCells = calendarCells.slice(
                        weekIdx * 7,
                        weekIdx * 7 + 7
                      );
                      return (
                        <div key={weekIdx} className="grid grid-cols-7 gap-1">
                          {weekCells.map((cell) => {
                            const isToday = cell.dateIso === todayIso;
                            const desktopVisible = cell.events.slice(0, 3);
                            const extraCount = Math.max(0, cell.events.length - 3);
                            return (
                              <div
                                key={cell.dateIso}
                                onClick={() => {
                                  setCalendarDate(new Date(`${cell.dateIso}T00:00:00`));
                                  setCalendarView("day");
                                }}
                                title={`Lihat jadwal per jam tanggal ${formatIndoDate(
                                  cell.dateIso
                                )}`}
                                className={`min-h-[124px] lg:min-h-[144px] p-2 rounded-[6px] flex flex-col gap-1.5 transition-[box-shadow,transform] duration-200 cursor-pointer ${
                                  !cell.inCurrentMonth
                                    ? "bg-[linear-gradient(180deg,#e4e7ec,#d9dde4)] shadow-none"
                                    : isToday
                                      ? "bg-white shadow-[0_4px_12px_rgba(0,0,0,0.09)] ring-1 ring-primary/30 hover:shadow-[0_10px_24px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
                                      : "bg-white shadow-[0_2px_8px_rgba(0,0,0,0.06)] hover:shadow-[0_10px_24px_rgba(0,0,0,0.15)] hover:-translate-y-0.5"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-1">
                                  <span className="text-[11px] font-semibold leading-tight pt-0.5">
                                    {isToday ? (
                                      <span className="text-accent-strong">Hari Ini</span>
                                    ) : null}
                                  </span>
                                  <span
                                    className={`text-[18px] lg:text-[20px] leading-none font-normal tabular-nums ${
                                      cell.inCurrentMonth
                                        ? "text-slate-700"
                                        : "text-slate-500 opacity-40"
                                    }`}
                                  >
                                    {cell.dayNumber}
                                  </span>
                                </div>

                                <div
                                  className={`space-y-1 ${
                                    !cell.inCurrentMonth ? "opacity-55" : ""
                                  }`}
                                >
                                  {desktopVisible.map((ev) => (
                                    <button
                                      key={`${cell.dateIso}-${ev.id}`}
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedEvent({ ev, dateIso: cell.dateIso });
                                      }}
                                      className={`w-full h-[22px] px-1.5 rounded-[4px] flex items-center justify-between gap-1 cursor-pointer transition hover:brightness-95 ${getProgramSoftPillClass(
                                        ev.program
                                      )}`}
                                      title={`${ev.kodeKelas} ${ev.program} • ${ev.tutorUtama} (${ev.startTime})`}
                                    >
                                      <span className="text-[10px] font-bold text-slate-700 shrink-0 tabular-nums">
                                        {ev.startTime}
                                      </span>
                                      <span className="text-[10px] text-slate-700 font-semibold truncate text-right flex-1">
                                        {ev.kodeKelas} · {ev.program}
                                      </span>
                                    </button>
                                  ))}
                                  {extraCount > 0 && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDayEventsModal({
                                          dateIso: cell.dateIso,
                                          events: cell.events,
                                        });
                                      }}
                                      className="w-full text-left text-[10px] font-semibold text-primary hover:underline px-1 pt-0.5 cursor-pointer"
                                    >
                                      +{extraCount} lainnya
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>

            {/* Mobile (< 640px): Gaya Google Calendar (7 kolom) */}
            <div className="sm:hidden rounded-xl border border-border bg-white overflow-hidden">
              <div className="grid grid-cols-7 bg-slate-50/70">
                {INDO_DAYS_SHORT.map((day, dayIdx) => {
                  const isTodayDow = new Date().getDay() === dayIdx;
                  return (
                    <div
                      key={day}
                      className={`py-2 text-center text-[11px] font-semibold ${
                        isTodayDow ? "text-primary font-bold" : "text-text-muted"
                      }`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>

              <div>
                {Array.from(
                  { length: Math.ceil(calendarCells.length / 7) },
                  (_, weekIdx) => {
                    const weekCells = calendarCells.slice(
                      weekIdx * 7,
                      weekIdx * 7 + 7
                    );
                    return (
                      <div
                        key={`mob-week-${weekIdx}`}
                        className="grid grid-cols-7 border-t border-border divide-x divide-border"
                      >
                        {weekCells.map((cell) => {
                          const isToday = cell.dateIso === todayIso;
                          const mobVisible = cell.events.slice(0, 3);
                          const mobExtra = Math.max(0, cell.events.length - 3);
                          return (
                            <div
                              key={`mob-${cell.dateIso}`}
                              onClick={() => {
                                setCalendarDate(new Date(`${cell.dateIso}T00:00:00`));
                                setCalendarView("day");
                              }}
                              className={`min-h-[80px] p-1 flex flex-col gap-0.5 cursor-pointer transition-colors ${
                                !cell.inCurrentMonth
                                  ? "bg-slate-50/70"
                                  : isToday
                                    ? "bg-primary-soft/25"
                                    : "bg-white active:bg-slate-50"
                              }`}
                            >
                              <div className="flex justify-center pb-0.5">
                                <span
                                  className={`inline-flex items-center justify-center text-[11px] leading-none tabular-nums ${
                                    isToday
                                      ? "bg-primary text-white font-bold rounded-full px-2 py-0.5"
                                      : cell.inCurrentMonth
                                        ? "text-ink font-medium py-0.5"
                                        : "text-text-muted/50 py-0.5"
                                  }`}
                                >
                                  {cell.dayNumber}
                                </span>
                              </div>

                              <div
                                className={`flex flex-col gap-0.5 min-w-0 ${
                                  !cell.inCurrentMonth ? "opacity-50" : ""
                                }`}
                              >
                                {mobVisible.map((ev) => (
                                  <button
                                    key={`${cell.dateIso}-mob-${ev.id}`}
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedEvent({ ev, dateIso: cell.dateIso });
                                    }}
                                    className={`w-full px-1 py-0.5 rounded-[3px] text-[9px] leading-tight font-semibold text-slate-700 truncate text-left cursor-pointer ${getProgramSoftPillClass(
                                      ev.program
                                    )}`}
                                    title={`${ev.kodeKelas} ${ev.program} (${ev.startTime})`}
                                  >
                                    {ev.kodeKelas} {ev.program}
                                  </button>
                                ))}
                                {mobExtra > 0 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setDayEventsModal({
                                        dateIso: cell.dateIso,
                                        events: cell.events,
                                      });
                                    }}
                                    className="w-full text-left text-[9px] font-bold text-primary px-0.5 leading-tight cursor-pointer"
                                  >
                                    +{mobExtra}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </>
        ) : (
          (() => {
            const activeYear = calendarDate.getFullYear();
            const activeMonth = calendarDate.getMonth();
            const activeDay = calendarDate.getDate();
            const activeDow = calendarDate.getDay();

            const daysToRender: Date[] =
              calendarView === "week"
                ? Array.from(
                    { length: 7 },
                    (_, i) => new Date(activeYear, activeMonth, activeDay - activeDow + i)
                  )
                : [new Date(activeYear, activeMonth, activeDay)];

            const isWeekMode = calendarView === "week";

            const allDayLayouts = daysToRender.map((dayDate) => {
              const y = dayDate.getFullYear();
              const m = dayDate.getMonth();
              const d = dayDate.getDate();
              const dow = dayDate.getDay();
              const dateIso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(
                2,
                "0"
              )}`;
              const raw = allSessions.filter((ev) => ev.dayOfWeek === dow);
              return {
                dayDate,
                dateIso,
                dow,
                dayNumber: d,
                isToday: dateIso === todayIso,
                events: layoutEventsForDay(raw),
              };
            });

            const totalInRange = allDayLayouts.reduce(
              (acc, item) => acc + item.events.length,
              0
            );

            return (
              <div className="rounded-xl border border-border bg-white overflow-hidden">
                <div className="px-4 py-2.5 bg-bg-muted/60 border-b border-border flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">
                    {isWeekMode
                      ? `Jadwal Seluruh Kelas Pekan Ini (${totalInRange} sesi)`
                      : `${formatIndoDate(allDayLayouts[0].dateIso)} • ${totalInRange} jadwal kelas`}
                  </span>
                  <span className="text-[11px] text-text-muted">
                    Scroll ke bawah/atas untuk melihat seluruh jam (00:00 – 23:00 WITA)
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <div className={isWeekMode ? "min-w-[780px]" : "w-full"}>
                    <div className="flex border-b border-border bg-white">
                      <div className="w-16 shrink-0 flex items-end justify-end pr-2.5 pb-2 border-r border-border">
                        <span className="text-[10px] font-semibold text-slate-400">
                          WITA
                        </span>
                      </div>
                      <div
                        className={`flex-1 grid ${
                          isWeekMode ? "grid-cols-7" : "grid-cols-1"
                        } divide-x divide-border`}
                      >
                        {allDayLayouts.map((col) => (
                          <button
                            key={`hdr-${col.dateIso}`}
                            type="button"
                            onClick={() => {
                              if (isWeekMode) {
                                setCalendarDate(col.dayDate);
                                setCalendarView("day");
                              }
                            }}
                            className={`py-2.5 px-2 flex flex-col items-center justify-center gap-1 transition ${
                              isWeekMode ? "hover:bg-slate-50 cursor-pointer" : ""
                            }`}
                          >
                            <span
                              className={`text-[11px] font-semibold uppercase ${
                                col.isToday ? "text-primary" : "text-text-muted"
                              }`}
                            >
                              {INDO_DAYS_SHORT[col.dow]}
                            </span>
                            <span
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold tabular-nums ${
                                col.isToday ? "bg-primary text-white" : "text-ink"
                              }`}
                            >
                              {col.dayNumber}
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
                        <div className="w-16 shrink-0 border-r border-border bg-slate-50/40">
                          {Array.from({ length: 24 }, (_, hour) => (
                            <div
                              key={hour}
                              style={{ height: HOUR_HEIGHT }}
                              className="pr-2 pt-1 text-right text-[10px] font-semibold text-slate-400 tabular-nums border-b border-border/50"
                            >
                              {String(hour).padStart(2, "0")}:00
                            </div>
                          ))}
                        </div>

                        <div
                          className={`flex-1 grid ${
                            isWeekMode ? "grid-cols-7" : "grid-cols-1"
                          } divide-x divide-border relative`}
                        >
                          {allDayLayouts.map((col) => (
                            <div
                              key={`body-${col.dateIso}`}
                              className="relative"
                              style={{ height: 24 * HOUR_HEIGHT }}
                            >
                              {Array.from({ length: 24 }, (_, idx) => (
                                <div
                                  key={idx}
                                  style={{ height: HOUR_HEIGHT }}
                                  className="border-b border-border/50"
                                />
                              ))}

                              {col.isToday && (
                                <div
                                  className="absolute inset-x-0 z-20 h-[2px] bg-red-500 pointer-events-none"
                                  style={{
                                    top:
                                      ((new Date().getHours() * 60 + new Date().getMinutes()) / 60) *
                                      HOUR_HEIGHT,
                                  }}
                                />
                              )}

                              {/* Minggu: 3+ kelas bentrok ditumpuk dalam satu blok */}
                              {Array.from(
                                new Set(
                                  col.events
                                    .filter((ev) => isWeekMode && ev.totalCols >= 3)
                                    .map((ev) => ev.clusterId)
                                )
                              ).map((clusterId) => {
                                const group = col.events.filter(
                                  (ev) => ev.clusterId === clusterId
                                );
                                const start = Math.min(...group.map((ev) => ev.startMinutes));
                                const end = Math.max(...group.map((ev) => ev.endMinutes));
                                return (
                                  <div
                                    key={`group-${col.dateIso}-${clusterId}`}
                                    style={{
                                      top: (start / 60) * HOUR_HEIGHT,
                                      height: ((end - start) / 60) * HOUR_HEIGHT,
                                    }}
                                    className="absolute inset-x-0.5 z-10 flex flex-col gap-0.5 overflow-y-auto"
                                  >
                                    {group.map((ev) => (
                                      <button
                                        key={ev.id}
                                        type="button"
                                        onClick={() =>
                                          setSelectedEvent({ ev, dateIso: col.dateIso })
                                        }
                                        title={`${ev.kodeKelas} ${ev.program} • ${ev.startTime}–${ev.endTime} • ${ev.tutorUtama}`}
                                        className={`flex-1 min-h-[20px] shrink-0 rounded-md px-1.5 text-left text-[10px] font-bold text-slate-800 truncate cursor-pointer transition hover:brightness-95 ${getProgramSoftPillClass(
                                          ev.program
                                        )}`}
                                      >
                                        {ev.kodeKelas} · {ev.program}
                                      </button>
                                    ))}
                                  </div>
                                );
                              })}

                              {col.events
                                .filter((ev) => !isWeekMode || ev.totalCols < 3)
                                .map((ev) => {
                                const topPx =
                                  (ev.startMinutes / 60) * HOUR_HEIGHT;
                                const heightPx = Math.max(
                                  28,
                                  ((ev.endMinutes - ev.startMinutes) / 60) * HOUR_HEIGHT
                                );
                                const widthPct = 100 / ev.totalCols;
                                const leftPct = ev.col * widthPct;

                                return (
                                  <button
                                    key={`${col.dateIso}-${ev.id}`}
                                    type="button"
                                    onClick={() =>
                                      setSelectedEvent({ ev, dateIso: col.dateIso })
                                    }
                                    style={{
                                      top: topPx,
                                      height: heightPx,
                                      left: `calc(${leftPct}% + 2px)`,
                                      width: `calc(${widthPct}% - 4px)`,
                                    }}
                                    className={`absolute z-10 rounded-md px-2 py-1 text-left flex flex-col justify-start gap-0.5 overflow-hidden shadow-xs cursor-pointer transition hover:brightness-95 ${getProgramSoftPillClass(
                                      ev.program
                                    )}`}
                                  >
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span className="text-[11px] font-bold text-ink truncate">
                                        {ev.kodeKelas} · {ev.program}
                                      </span>
                                      {!isWeekMode && (
                                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/80 text-ink shrink-0">
                                          {ev.jenjangTarget}
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[10px] font-semibold text-slate-700 tabular-nums truncate">
                                      {ev.startTime} - {ev.endTime} WITA
                                    </p>
                                    <p className="text-[10px] text-slate-600 truncate">
                                      Pengajar: {ev.tutorUtama} • {ev.activeStudents} siswa
                                    </p>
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
          })()
        )}
      </div>

      {/* Modal Detail Jadwal Kelas */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="bg-white rounded-2xl border border-border max-w-md w-full p-5 sm:p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary-soft text-primary">
                  {selectedEvent.ev.kodeKelas} • {selectedEvent.ev.tipeLayanan}
                </span>
                <h3 className="text-lg font-poppins font-bold text-ink mt-1.5">
                  {selectedEvent.ev.program}
                </h3>
                <p className="text-xs text-text-muted">
                  {formatIndoDate(selectedEvent.dateIso)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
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
                  {selectedEvent.ev.dayName}, {selectedEvent.ev.startTime} –{" "}
                  {selectedEvent.ev.endTime} WITA
                </span>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <Calendar className="w-4 h-4 text-primary shrink-0" />
                <span>
                  Pengajar: <strong>{selectedEvent.ev.tutorUtama}</strong>
                  {selectedEvent.ev.tutorPendamping
                    ? ` (Pendamping: ${selectedEvent.ev.tutorPendamping})`
                    : ""}
                </span>
              </div>
              <div className="flex items-center gap-2 text-ink">
                <Users className="w-4 h-4 text-primary shrink-0" />
                <span>
                  Jenjang {selectedEvent.ev.jenjangTarget} •{" "}
                  <strong>{selectedEvent.ev.activeStudents}</strong> siswa aktif
                </span>
              </div>
              {selectedEvent.ev.mapelList.length > 0 && (
                <div className="pt-1 border-t border-border/70 text-xs text-text-muted">
                  Mapel: {selectedEvent.ev.mapelList.join(", ")}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Daftar Jadwal Hari Tertentu (+N lainnya) */}
      {dayEventsModal && (
        <div
          className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
          onClick={() => setDayEventsModal(null)}
        >
          <div
            className="bg-white rounded-2xl border border-border max-w-md w-full p-5 shadow-xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-poppins font-bold text-ink">
                Jadwal {formatIndoDate(dayEventsModal.dateIso)}
              </h3>
              <button
                type="button"
                onClick={() => setDayEventsModal(null)}
                aria-label="Tutup daftar jadwal"
                className="p-1.5 rounded-lg text-text-muted hover:text-ink hover:bg-bg-muted cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {dayEventsModal.events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setDayEventsModal(null);
                    setSelectedEvent({ ev, dateIso: dayEventsModal.dateIso });
                  }}
                  className={`w-full p-3 rounded-xl text-left flex items-center justify-between gap-3 cursor-pointer transition hover:brightness-95 ${getProgramSoftPillClass(
                    ev.program
                  )}`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink truncate">
                      {ev.kodeKelas} · {ev.program}
                    </p>
                    <p className="text-[11px] text-slate-600 truncate">
                      {ev.tutorUtama} • {ev.activeStudents} siswa
                    </p>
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
