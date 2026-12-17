import { NextResponse } from "next/server";
import {
  dbGetAllMapel,
  dbGetClassMonthlyRecap,
  dbGetClassesWithDetails,
  dbGetDashboardAnalytics,
  dbGetDashboardSummary,
  dbGetStudentAttendanceRecap,
  dbGetTeacherUsersAndTutors,
} from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import { getServerStore, getServerStudentMeta } from "@/lib/server-store";

export async function GET(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        source: "error",
        error: "Database belum dikonfigurasi.",
        classes: [],
        classMonthlyRecap: [],
        studentRecap: [],
        summary: null,
        analytics: null,
      },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  const startDate = searchParams.get("startDate") ?? undefined;
  const endDate = searchParams.get("endDate") ?? undefined;
  const program = searchParams.get("program") ?? undefined;

  try {
    const [classes, classMonthlyRecap, studentRecap, summary, analytics, teacherData, mapelList] =
      await Promise.all([
        dbGetClassesWithDetails(),
        dbGetClassMonthlyRecap(),
        dbGetStudentAttendanceRecap(),
        dbGetDashboardSummary(),
        dbGetDashboardAnalytics({ startDate, endDate, program }),
        dbGetTeacherUsersAndTutors(),
        dbGetAllMapel(),
      ]);

    const store = getServerStore();
    const enrichedStudentRecap = studentRecap.map((row) => {
      const meta = getServerStudentMeta(row.student_code);
      const matchedEnrollment = store.enrollments.find(
        (e) =>
          (row.email_orang_tua &&
            e.parentEmail.toLowerCase() === row.email_orang_tua.toLowerCase() &&
            e.student.fullName.trim().toLowerCase() === row.nama_lengkap.trim().toLowerCase()) ||
          e.student.fullName.trim().toLowerCase() === row.nama_lengkap.trim().toLowerCase()
      );
      return {
        ...row,
        tgl_lahir: row.tgl_lahir || meta?.birthDate || matchedEnrollment?.student.birthDate || "",
        asal_sekolah: row.asal_sekolah || meta?.schoolName || matchedEnrollment?.student.schoolName || "",
        no_wa: row.no_wa || meta?.phone || matchedEnrollment?.guardian.phone || "",
        alamat: row.alamat || meta?.address || matchedEnrollment?.guardian.address || "",
      };
    });

    return NextResponse.json({
      source: "supabase",
      classes,
      classMonthlyRecap,
      studentRecap: enrichedStudentRecap,
      summary,
      analytics,
      tutors: teacherData.tutors,
      mapelList,
    });
  } catch (err) {
    console.error("[/api/admin/overview] DB error:", err);
    return NextResponse.json(
      {
        source: "error",
        error: "Gagal mengambil data analitik dari database.",
        classes: [],
        classMonthlyRecap: [],
        studentRecap: [],
        summary: null,
        analytics: null,
      },
      { status: 500 }
    );
  }
}
