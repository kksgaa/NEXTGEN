import { NextResponse } from "next/server";
import { dbGetTeacherClasses } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const email = searchParams.get("email")?.trim();
  if (!email) {
    return NextResponse.json({ error: "Email pengajar wajib diisi." }, { status: 400 });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ source: "fallback", classes: [] });
  }

  try {
    const result = await dbGetTeacherClasses(email);
    if (!result) {
      return NextResponse.json({ source: "supabase", classes: [], tutorName: "" });
    }
    return NextResponse.json({
      source: "supabase",
      tutorId: result.tutorId,
      tutorName: result.tutorName,
      spesialisasi: result.spesialisasi,
      classes: result.classes,
    });
  } catch (err) {
    console.error("[GET /api/teacher/classes] DB error:", err);
    return NextResponse.json({ source: "fallback", classes: [] });
  }
}
