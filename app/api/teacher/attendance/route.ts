import { NextResponse } from "next/server";
import {
  dbGetTeacherAttendance,
  dbUpsertTeacherAttendance,
} from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { TeacherAttendanceRecord } from "@/lib/parent-store";

const DB_NOT_CONFIGURED = "Database belum dikonfigurasi. Presensi pengajar tidak dapat diakses.";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const teacherEmail = searchParams.get("teacherEmail")?.trim().toLowerCase();

  try {
    const dbRecords = await dbGetTeacherAttendance();
    const records = teacherEmail
      ? dbRecords.filter((r) => r.teacherEmail.toLowerCase() === teacherEmail)
      : dbRecords;
    return NextResponse.json({ records, source: "supabase" });
  } catch (err) {
    console.error("[/api/teacher/attendance GET] DB error:", err);
    return NextResponse.json(
      { error: "Gagal memuat presensi pengajar dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }

  let body: { record?: TeacherAttendanceRecord };
  try {
    body = (await request.json()) as { record?: TeacherAttendanceRecord };
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }
  if (!body.record?.id || !body.record?.teacherEmail) {
    return NextResponse.json({ error: "Data presensi pengajar tidak lengkap." }, { status: 400 });
  }

  try {
    await dbUpsertTeacherAttendance(body.record);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[/api/teacher/attendance POST] DB error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan presensi pengajar ke database." },
      { status: 500 }
    );
  }
}
