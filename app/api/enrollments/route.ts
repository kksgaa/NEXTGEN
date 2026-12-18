import { NextResponse } from "next/server";
import { dbCreateEnrollment, dbGetEnrollments } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { ParentEnrollment } from "@/lib/parent-store";

const DB_NOT_CONFIGURED = "Database belum dikonfigurasi. Data tidak dapat dimuat atau disimpan.";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const parentEmail = searchParams.get("parentEmail")?.trim().toLowerCase();

  try {
    const enrollments = await dbGetEnrollments(parentEmail || undefined);
    return NextResponse.json({ enrollments, source: "supabase" });
  } catch (err) {
    console.error("[/api/enrollments GET] DB error:", err);
    return NextResponse.json(
      { error: "Gagal memuat data pendaftaran dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }

  let body: { enrollment?: ParentEnrollment };
  try {
    body = (await request.json()) as { enrollment?: ParentEnrollment };
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  if (!body.enrollment?.id || !body.enrollment?.parentEmail) {
    return NextResponse.json({ error: "Data pendaftaran tidak lengkap." }, { status: 400 });
  }

  try {
    await dbCreateEnrollment(body.enrollment);
    return NextResponse.json({ enrollment: body.enrollment }, { status: 201 });
  } catch (err) {
    console.error("[/api/enrollments POST] DB error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan pendaftaran ke database." },
      { status: 500 }
    );
  }
}
