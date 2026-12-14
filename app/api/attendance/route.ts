import { NextResponse } from "next/server";
import { getServerStore, upsertServerAttendance } from "@/lib/server-store";
import { dbGetAttendance, dbUpsertAttendance } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { AttendanceRecord } from "@/lib/parent-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const enrollmentId = searchParams.get("enrollmentId") ?? undefined;

  if (isDatabaseConfigured()) {
    try {
      const records = await dbGetAttendance(enrollmentId);
      if (records.length > 0) {
        return NextResponse.json({ records, source: "supabase" });
      }
    } catch (err) {
      console.error("[/api/attendance GET] DB fallback:", err);
    }
  }

  const store = getServerStore();
  const records = enrollmentId
    ? store.attendance.filter((r) => r.enrollmentId === enrollmentId)
    : store.attendance;

  return NextResponse.json({ records, source: "fallback" });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { records?: AttendanceRecord[] };
    if (!Array.isArray(body.records)) {
      return NextResponse.json({ error: "Format data presensi tidak valid." }, { status: 400 });
    }

    if (isDatabaseConfigured()) {
      try {
        await dbUpsertAttendance(body.records);
      } catch (err) {
        console.error("[/api/attendance POST] DB fallback:", err);
      }
    }

    const records = upsertServerAttendance(body.records);
    return NextResponse.json({ records });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan presensi siswa." }, { status: 400 });
  }
}
