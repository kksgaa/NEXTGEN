import { NextResponse } from "next/server";
import { addServerEnrollment, getServerStore } from "@/lib/server-store";
import type { ParentEnrollment } from "@/lib/parent-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parentEmail = searchParams.get("parentEmail")?.trim().toLowerCase();
  const store = getServerStore();

  const items = parentEmail
    ? store.enrollments.filter((e) => e.parentEmail.toLowerCase() === parentEmail)
    : store.enrollments;

  return NextResponse.json({ enrollments: items });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { enrollment?: ParentEnrollment };
    if (!body.enrollment?.id || !body.enrollment?.parentEmail) {
      return NextResponse.json({ error: "Data pendaftaran tidak lengkap." }, { status: 400 });
    }
    const saved = addServerEnrollment(body.enrollment);
    return NextResponse.json({ enrollment: saved }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pendaftaran." }, { status: 400 });
  }
}
