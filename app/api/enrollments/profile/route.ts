import { NextResponse } from "next/server";
import { dbUpdateProfile } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { GuardianProfile, StudentProfile } from "@/lib/parent-store";

const DB_NOT_CONFIGURED = "Database belum dikonfigurasi. Data tidak dapat dimuat atau disimpan.";

export async function PATCH(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }

  let body: {
    action?: string;
    parentEmail?: string;
    previousStudentName?: string;
    student?: StudentProfile;
    guardian?: GuardianProfile;
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const parentEmail = body.parentEmail?.trim() ?? "";
  const previousStudentName = body.previousStudentName?.trim() ?? "";
  const student = body.student;
  const guardian = body.guardian;

  if (!parentEmail || !previousStudentName || !student?.fullName?.trim() || !guardian?.fullName?.trim()) {
    return NextResponse.json(
      { error: "Data siswa dan wali tidak lengkap." },
      { status: 400 }
    );
  }

  try {
    await dbUpdateProfile(parentEmail, previousStudentName, student, guardian);
    return NextResponse.json({
      ok: true,
      parentName: guardian.fullName.trim(),
      studentName: student.fullName.trim(),
    });
  } catch (err) {
    console.error("[/api/enrollments/profile PATCH] DB error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan data siswa dan wali ke database." },
      { status: 500 }
    );
  }
}
