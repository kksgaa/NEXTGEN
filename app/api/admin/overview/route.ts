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

    return NextResponse.json({
      source: "supabase",
      classes,
      classMonthlyRecap,
      studentRecap,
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
