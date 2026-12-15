import { NextResponse } from "next/server";
import {
  dbGetAllMapel,
  dbGetClassMonthlyRecap,
  dbGetClassesWithDetails,
  dbGetDashboardSummary,
  dbGetStudentAttendanceRecap,
  dbGetTeacherUsersAndTutors,
} from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import { getServerStore, getServerStudentMeta } from "@/lib/server-store";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({
      source: "fallback",
      classes: [],
      classMonthlyRecap: [],
      studentRecap: [],
      summary: null,
    });
  }

  try {
    const [classes, classMonthlyRecap, studentRecap, summary, teacherData, mapelList] =
      await Promise.all([
        dbGetClassesWithDetails(),
        dbGetClassMonthlyRecap(),
        dbGetStudentAttendanceRecap(),
        dbGetDashboardSummary(),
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
      tutors: teacherData.tutors,
      mapelList,
    });
  } catch (err) {
    console.error("[/api/admin/overview] DB error:", err);
    return NextResponse.json(
      {
        source: "fallback",
        classes: [],
        classMonthlyRecap: [],
        studentRecap: [],
        summary: null,
      },
      { status: 200 }
    );
  }
}
