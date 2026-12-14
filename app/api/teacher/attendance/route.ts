import { NextResponse } from "next/server";
import { getServerStore, upsertServerTeacherAttendance } from "@/lib/server-store";
import {
  dbGetTeacherAttendance,
  dbUpsertTeacherAttendance,
} from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { TeacherAttendanceRecord } from "@/lib/parent-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const teacherEmail = searchParams.get("teacherEmail")?.trim().toLowerCase();

  if (isDatabaseConfigured()) {
    try {
      const dbRecords = await dbGetTeacherAttendance();
      if (dbRecords.length > 0) {
        const filtered = teacherEmail
          ? dbRecords.filter((r) => r.teacherEmail.toLowerCase() === teacherEmail)
          : dbRecords;
        return NextResponse.json({ records: filtered, source: "supabase" });
      }
    } catch (err) {
      console.error("[/api/teacher/attendance GET] DB fallback:", err);
    }
  }

  const store = getServerStore();
  const records = teacherEmail
    ? store.teacherAttendance.filter((r) => r.teacherEmail.toLowerCase() === teacherEmail)
    : store.teacherAttendance;

  return NextResponse.json({ records, source: "fallback" });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { record?: TeacherAttendanceRecord };
    if (!body.record?.id || !body.record?.teacherEmail) {
      return NextResponse.json({ error: "Data presensi pengajar tidak lengkap." }, { status: 400 });
    }

    if (isDatabaseConfigured()) {
      try {
        await dbUpsertTeacherAttendance(body.record);
      } catch (err) {
        console.error("[/api/teacher/attendance POST] DB fallback:", err);
      }
    }

    const records = upsertServerTeacherAttendance(body.record);
    return NextResponse.json({ records });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan presensi pengajar." }, { status: 400 });
  }
}
