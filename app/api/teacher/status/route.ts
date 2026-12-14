import { NextResponse } from "next/server";
import { dbFindUserForLogin } from "@/lib/db-repository";
import {
  deleteServerTeacher,
  getServerTeacherUsers,
  isServerTeacherDeactivated,
} from "@/lib/server-store";
import { isDatabaseConfigured } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email")?.trim();
  if (!email) {
    return NextResponse.json({ error: "Email wajib diisi." }, { status: 400 });
  }

  let dbSucceeded = false;
  if (isDatabaseConfigured()) {
    try {
      const dbUser = await dbFindUserForLogin(email, "teacher");
      dbSucceeded = true;
      if (dbUser) {
        const status = dbUser.aktif
          ? "approved"
          : dbUser.status_verifikasi === "ditolak"
            ? "rejected"
            : dbUser.status_verifikasi === "nonaktif" || isServerTeacherDeactivated(email)
              ? "deactivated"
              : "pending";
        return NextResponse.json({
          found: true,
          aktif: dbUser.aktif,
          status,
          name: dbUser.nama_lengkap,
          reason: dbUser.catatan_penolakan ?? undefined,
        });
      }
    } catch (err) {
      console.error("[/api/teacher/status] DB error:", err);
    }
  }

  const isBuiltinDemoTeacher = email.toLowerCase() === "teacher@nextgen.com";

  if (dbSucceeded && !isBuiltinDemoTeacher) {
    deleteServerTeacher(email);
    return NextResponse.json({ found: false, aktif: false, status: "not_found" });
  }

  const memTeacher = getServerTeacherUsers().find(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
  if (memTeacher || isBuiltinDemoTeacher) {
    const isAktif = memTeacher
      ? (memTeacher.aktif ?? isBuiltinDemoTeacher)
      : isBuiltinDemoTeacher;
    const status = isAktif
      ? "approved"
      : memTeacher?.approvalStatus === "rejected"
        ? "rejected"
        : memTeacher?.approvalStatus === "deactivated" || isServerTeacherDeactivated(email)
          ? "deactivated"
          : "pending";
    return NextResponse.json({
      found: true,
      aktif: isAktif,
      status,
      name: memTeacher?.name || "Pengajar NextGen",
      reason: memTeacher?.rejectionReason,
    });
  }

  return NextResponse.json({ found: false, aktif: false, status: "not_found" });
}
