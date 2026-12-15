import { NextResponse } from "next/server";
import { addServerEnrollment, getServerStore } from "@/lib/server-store";
import { dbCreateEnrollment, dbGetEnrollments } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { ParentEnrollment } from "@/lib/parent-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parentEmail = searchParams.get("parentEmail")?.trim().toLowerCase();

  const store = getServerStore();

  if (isDatabaseConfigured()) {
    try {
      const items = await dbGetEnrollments(parentEmail);
      const serverMap = new Map(store.enrollments.map((s) => [s.id, s]));
      const merged = items.map((dbItem) => {
        const localMeta = serverMap.get(dbItem.id);
        if (!localMeta) return dbItem;
        return {
          ...dbItem,
          adminNote: dbItem.adminNote || localMeta.adminNote,
          selectedSchedule: dbItem.selectedSchedule || localMeta.selectedSchedule,
          student: {
            ...dbItem.student,
            birthDate: dbItem.student.birthDate || localMeta.student.birthDate,
            schoolName: dbItem.student.schoolName || localMeta.student.schoolName,
            notes: dbItem.student.notes || localMeta.student.notes,
          },
          guardian: {
            ...dbItem.guardian,
            relationship: dbItem.guardian.relationship || localMeta.guardian.relationship,
            phone: dbItem.guardian.phone || localMeta.guardian.phone,
            address: dbItem.guardian.address || localMeta.guardian.address,
          },
          payment: {
            ...dbItem.payment,
            method: dbItem.payment.method || localMeta.payment.method,
            amount: dbItem.payment.amount || localMeta.payment.amount,
            proofDataUrl: dbItem.payment.proofDataUrl || localMeta.payment.proofDataUrl,
            proofFileName: dbItem.payment.proofFileName || localMeta.payment.proofFileName,
          },
        };
      });
      return NextResponse.json({ enrollments: merged, source: "supabase" });
    } catch (err) {
      console.error("[/api/enrollments GET] DB fallback:", err);
    }
  }

  const items = parentEmail
    ? store.enrollments.filter((e) => e.parentEmail.toLowerCase() === parentEmail)
    : store.enrollments;

  return NextResponse.json({ enrollments: items, source: "fallback" });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { enrollment?: ParentEnrollment };
    if (!body.enrollment?.id || !body.enrollment?.parentEmail) {
      return NextResponse.json({ error: "Data pendaftaran tidak lengkap." }, { status: 400 });
    }

    if (isDatabaseConfigured()) {
      try {
        await dbCreateEnrollment(body.enrollment);
      } catch (err) {
        console.error("[/api/enrollments POST] DB fallback:", err);
      }
    }

    const saved = addServerEnrollment(body.enrollment);
    return NextResponse.json({ enrollment: saved }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan pendaftaran." }, { status: 400 });
  }
}
