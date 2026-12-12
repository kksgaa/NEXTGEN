import { NextResponse } from "next/server";
import { BIMBEL_PROGRAMS } from "@/lib/parent-store";
import { NEXTGEN_CONTACT } from "@/lib/contact";

export async function GET() {
  return NextResponse.json({
    programs: BIMBEL_PROGRAMS,
    contact: NEXTGEN_CONTACT,
  });
}
