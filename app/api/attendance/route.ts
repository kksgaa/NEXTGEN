import { NextResponse } from "next/server";
import { dbGetAttendance, dbUpsertAttendance } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { AttendanceRecord } from "@/lib/parent-store";

const DB_NOT_CONFIGURED = "Database belum dikonfigurasi. Data presensi tidak dapat diakses.";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const enrollmentId = searchParams.get("enrollmentId") ?? undefined;

  try {
    const records = await dbGetAttendance(enrollmentId);
    return NextResponse.json({ records, source: "supabase" });
  } catch (err) {
    console.error("[/api/attendance GET] DB error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data presensi dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }

  let body: { records?: AttendanceRecord[] };
  try {
    body = (await request.json()) as { records?: AttendanceRecord[] };
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }
  if (!Array.isArray(body.records)) {
    return NextResponse.json({ error: "Format data presensi tidak valid." }, { status: 400 });
  }

  try {
    await dbUpsertAttendance(body.records);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[/api/attendance POST] DB error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan presensi siswa ke database." },
      { status: 500 }
    );
  }
}
