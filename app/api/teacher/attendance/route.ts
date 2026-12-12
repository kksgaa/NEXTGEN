import { NextResponse } from "next/server";
import { getServerStore, upsertServerTeacherAttendance } from "@/lib/server-store";
import type { TeacherAttendanceRecord } from "@/lib/parent-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const teacherEmail = searchParams.get("teacherEmail")?.trim().toLowerCase();
  const store = getServerStore();

  const records = teacherEmail
    ? store.teacherAttendance.filter((r) => r.teacherEmail.toLowerCase() === teacherEmail)
    : store.teacherAttendance;

  return NextResponse.json({ records });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { record?: TeacherAttendanceRecord };
    if (!body.record?.id || !body.record?.teacherEmail) {
      return NextResponse.json({ error: "Data presensi pengajar tidak lengkap." }, { status: 400 });
    }
    const records = upsertServerTeacherAttendance(body.record);
    return NextResponse.json({ records });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan presensi pengajar." }, { status: 400 });
  }
}
