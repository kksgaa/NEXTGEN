import { NextResponse } from "next/server";
import {
  dbApproveTeacherUser,
  dbDeleteTeacherUser,
  dbGetTeacherUsersAndTutors,
  dbRegisterTeacherUser,
  dbRejectTeacherRequest,
  dbRejectTeacherUser,
  dbUpdateTutorSpesialisasi,
} from "@/lib/db-repository";
import {
  deleteServerTeacher,
  getServerTeacherUsers,
  isServerTeacherDeactivated,
  rejectServerTeacherRequest,
  setServerTeacherAktif,
} from "@/lib/server-store";
import { isDatabaseConfigured } from "@/lib/db";

async function buildCombinedResponse() {
  let dbTeachers: Awaited<ReturnType<typeof dbGetTeacherUsersAndTutors>>["teachers"] = [];
  let dbTutors: Awaited<ReturnType<typeof dbGetTeacherUsersAndTutors>>["tutors"] = [];
  let source: "supabase" | "fallback" = "fallback";

  if (isDatabaseConfigured()) {
    try {
      const dbData = await dbGetTeacherUsersAndTutors();
      dbTeachers = dbData.teachers;
      dbTutors = dbData.tutors;
      source = "supabase";
    } catch (err) {
      console.error("[/api/admin/teachers] DB error:", err);
    }
  }

  const merged = dbTeachers.map((t) => {
    const isRejected = !t.aktif && t.status_verifikasi === "ditolak";
    const isDeactivated =
      !t.aktif &&
      !isRejected &&
      (t.status_verifikasi === "nonaktif" ||
        t.sumber_data === "dummy" ||
        isServerTeacherDeactivated(t.email));
    return {
      ...t,
      rejected: isRejected,
      deactivated: isDeactivated,
    };
  });

  if (source === "supabase") {
    return { source, teachers: merged, tutors: dbTutors };
  }

  const memTeachers = getServerTeacherUsers();
  for (const m of memTeachers) {
    const exists = merged.some(
      (t) => t.email.toLowerCase() === m.email.toLowerCase()
    );
    if (!exists) {
      const isAktif = m.aktif ?? false;
      const isRejected = !isAktif && m.approvalStatus === "rejected";
      const isDeactivated =
        !isAktif &&
        !isRejected &&
        (m.approvalStatus === "deactivated" || isServerTeacherDeactivated(m.email));
      merged.unshift({
        user_id: `MEM-${m.email}`,
        email: m.email,
        nama_lengkap: m.name,
        tutor_id: null,
        nama_tutor: null,
        spesialisasi: null,
        aktif: isAktif,
        sumber_data: "asli",
        status_verifikasi: isRejected
          ? "ditolak"
          : isDeactivated
            ? "nonaktif"
            : isAktif
              ? "disetujui"
              : "pending",
        catatan_penolakan: m.rejectionReason ?? null,
        rejected: isRejected,
        deactivated: isDeactivated,
      });
    }
  }

  return { source, teachers: merged, tutors: dbTutors };
}

export async function GET() {
  const data = await buildCombinedResponse();
  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      userId?: string;
      email?: string;
      name?: string;
      action?: "approve" | "reject" | "reject_request" | "update_spesialisasi";
      tutorId?: string;
      spesialisasi?: string;
      reason?: string;
    };

    if (body.action === "update_spesialisasi") {
      if (!body.tutorId) {
        return NextResponse.json({ error: "tutorId wajib diisi." }, { status: 400 });
      }
      if (isDatabaseConfigured()) {
        await dbUpdateTutorSpesialisasi(body.tutorId, body.spesialisasi ?? "");
      }
      const data = await buildCombinedResponse();
      return NextResponse.json({ ok: true, ...data });
    }

    if (
      !body.userId ||
      (body.action !== "approve" && body.action !== "reject" && body.action !== "reject_request")
    ) {
      return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
    }

    if (body.email) {
      if (body.action === "reject_request") {
        rejectServerTeacherRequest(body.email, body.reason);
      } else {
        setServerTeacherAktif(body.email, body.action === "approve");
      }
    }

    if (isDatabaseConfigured()) {
      try {
        let targetUserId = body.userId;
        if ((targetUserId.startsWith("MEM-") || targetUserId.startsWith("LOCAL-")) && body.email && body.name) {
          try {
            const created = await dbRegisterTeacherUser(body.name, body.email);
            targetUserId = created.user_id;
          } catch {
            // Abaikan jika sudah ada di DB
          }
        }

        if (!targetUserId.startsWith("MEM-") && !targetUserId.startsWith("LOCAL-")) {
          if (body.action === "approve") {
            await dbApproveTeacherUser(targetUserId, body.tutorId, body.spesialisasi);
          } else if (body.action === "reject_request") {
            await dbRejectTeacherRequest(targetUserId, body.reason);
          } else {
            await dbRejectTeacherUser(targetUserId);
          }
        }
      } catch (err) {
        console.error("[/api/admin/teachers PATCH] DB error:", err);
      }
    }

    const data = await buildCombinedResponse();
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    console.error("[/api/admin/teachers PATCH] error:", err);
    return NextResponse.json({ error: "Gagal memperbarui status pengajar." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const body = (await request.json()) as {
      userId?: string;
      tutorId?: string | null;
      email?: string;
    };

    if (!body.userId) {
      return NextResponse.json({ error: "userId wajib diisi." }, { status: 400 });
    }

    if (body.email) {
      deleteServerTeacher(body.email);
    }

    if (isDatabaseConfigured() && !body.userId.startsWith("MEM-") && !body.userId.startsWith("LOCAL-")) {
      await dbDeleteTeacherUser(body.userId, body.tutorId);
    }

    const data = await buildCombinedResponse();
    return NextResponse.json({ ok: true, ...data });
  } catch (err) {
    console.error("[/api/admin/teachers DELETE] error:", err);
    return NextResponse.json({ error: "Gagal menghapus akun pengajar." }, { status: 500 });
  }
}
