import { NextResponse } from "next/server";
import {
  deleteServerEnrollment,
  resubmitServerPayment,
  updateServerEnrollmentStatus,
  updateServerProfile,
} from "@/lib/server-store";
import {
  dbDeleteEnrollment,
  dbResubmitPayment,
  dbUpdateEnrollmentStatus,
  dbUpdateProfile,
} from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import type { ApprovalStatus, GuardianProfile, StudentProfile } from "@/lib/parent-store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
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

    if (body.action === "resubmit_payment") {
      if (!body.proofDataUrl || !body.proofFileName) {
        return NextResponse.json({ error: "Bukti pembayaran wajib dilampirkan." }, { status: 400 });
      }
      if (isDatabaseConfigured()) {
        try {
          await dbResubmitPayment(id, body.proofDataUrl, body.proofFileName, body.notes);
        } catch (err) {
          console.error("[/api/enrollments/[id] PATCH] DB fallback:", err);
        }
      }
      const updated = resubmitServerPayment(id, body.proofDataUrl, body.proofFileName, body.notes);
      return NextResponse.json({ enrollment: updated });
    }

    if (body.action === "update_profile") {
      if (!body.parentEmail || !body.previousStudentName || !body.student || !body.guardian) {
        return NextResponse.json({ error: "Data profil tidak lengkap." }, { status: 400 });
      }
      if (isDatabaseConfigured()) {
        try {
          await dbUpdateProfile(
            body.parentEmail,
            body.previousStudentName,
            body.student,
            body.guardian
          );
        } catch (err) {
          console.error("[/api/enrollments/[id] PATCH profile] DB fallback:", err);
        }
      }
      const updatedList = updateServerProfile(
        body.parentEmail,
        body.previousStudentName,
        body.student,
        body.guardian
      );
      return NextResponse.json({ enrollments: updatedList });
    }

    if (body.status) {
      if (isDatabaseConfigured()) {
        try {
          await dbUpdateEnrollmentStatus(id, body.status, body.adminNote);
        } catch (err) {
          console.error("[/api/enrollments/[id] PATCH status] DB fallback:", err);
        }
      }
      const updated = updateServerEnrollmentStatus(id, body.status, body.adminNote);
      return NextResponse.json({ enrollment: updated });
    }

    return NextResponse.json({ error: "Aksi pembaruan tidak dikenali." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui data pendaftaran." }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (isDatabaseConfigured()) {
    try {
      await dbDeleteEnrollment(id);
    } catch (err) {
      console.error("[/api/enrollments/[id] DELETE] DB fallback:", err);
    }
  }
  const deleted = deleteServerEnrollment(id);
  return NextResponse.json({ deleted });
}
