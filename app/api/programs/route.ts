import { NextResponse } from "next/server";
import { BIMBEL_PROGRAMS } from "@/lib/parent-store";
import { NEXTGEN_CONTACT } from "@/lib/contact";
import { dbGetPrograms } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  try {
    const programs = isDatabaseConfigured() ? await dbGetPrograms() : BIMBEL_PROGRAMS;
    return NextResponse.json({
      programs,
      contact: NEXTGEN_CONTACT,
      source: isDatabaseConfigured() ? "supabase" : "fallback",
    });
  } catch (err) {
    console.error("[/api/programs] DB fallback:", err);
    return NextResponse.json({
      programs: BIMBEL_PROGRAMS,
      contact: NEXTGEN_CONTACT,
      source: "fallback",
    });
  }
}
