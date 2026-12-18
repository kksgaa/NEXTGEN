import { NextResponse } from "next/server";
import {
  dbDeleteEnrollment,
  dbResubmitPayment,
  dbUpdateEnrollmentStatus,
  dbUpdateProfile,
} from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { ApprovalStatus, GuardianProfile, StudentProfile } from "@/lib/parent-store";

const DB_NOT_CONFIGURED = "Database belum dikonfigurasi. Perubahan tidak dapat disimpan.";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }

  let body: {
    action?: "status" | "resubmit_payment" | "update_profile";
    status?: ApprovalStatus;
    adminNote?: string;
    proofDataUrl?: string;
    proofFileName?: string;
    notes?: string;
    parentEmail?: string;
    previousStudentName?: string;
    student?: StudentProfile;
    guardian?: GuardianProfile;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Format permintaan tidak valid." }, { status: 400 });
  }

  const { id } = await context.params;

  try {
    if (body.action === "resubmit_payment") {
      if (!body.proofDataUrl || !body.proofFileName) {
        return NextResponse.json({ error: "Bukti pembayaran wajib dilampirkan." }, { status: 400 });
      }
      await dbResubmitPayment(id, body.proofDataUrl, body.proofFileName, body.notes);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "update_profile") {
      if (!body.parentEmail || !body.previousStudentName || !body.student || !body.guardian) {
        return NextResponse.json({ error: "Data profil tidak lengkap." }, { status: 400 });
      }
      await dbUpdateProfile(
        body.parentEmail,
        body.previousStudentName,
        body.student,
        body.guardian
      );
      return NextResponse.json({ ok: true });
    }

    if (body.status) {
      await dbUpdateEnrollmentStatus(id, body.status, body.adminNote);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Aksi pembaruan tidak dikenali." }, { status: 400 });
  } catch (err) {
    console.error("[/api/enrollments/[id] PATCH] DB error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data pendaftaran di database." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: DB_NOT_CONFIGURED }, { status: 503 });
  }
  const { id } = await context.params;
  try {
    await dbDeleteEnrollment(id);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("[/api/enrollments/[id] DELETE] DB error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus pendaftaran dari database." },
      { status: 500 }
    );
  }
}
