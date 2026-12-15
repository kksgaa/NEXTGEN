import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { dbFindUserForLogin, dbUpdateUserPassword } from "@/lib/db-repository";
import { verifyPassword } from "@/lib/password";
import type { UserRole } from "@/lib/parent-store";

const SESSION_COOKIE_NAME = "nextgen_auth_session";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    const currentPassword = body.currentPassword ?? "";
    const newPassword = body.newPassword ?? "";

    if (!currentPassword) {
      return NextResponse.json(
        { error: "Kata sandi saat ini wajib diisi." },
        { status: 400 }
      );
    }
    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "Kata sandi baru minimal 8 karakter." },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const rawSession = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawSession) {
      return NextResponse.json(
        { error: "Sesi login tidak ditemukan. Silakan masuk ulang." },
        { status: 401 }
      );
    }

    let session: { email?: string; role?: UserRole };
    try {
      session = JSON.parse(rawSession) as { email?: string; role?: UserRole };
    } catch {
      return NextResponse.json({ error: "Sesi tidak valid." }, { status: 401 });
    }

    const email = session.email?.trim().toLowerCase();
    const role = session.role;
    if (!email || (role !== "parent" && role !== "teacher" && role !== "admin")) {
      return NextResponse.json({ error: "Sesi akun tidak valid." }, { status: 401 });
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const dbUser = await dbFindUserForLogin(email, role);
    if (!dbUser) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan di database." },
        { status: 404 }
      );
    }

    if (!verifyPassword(currentPassword, dbUser.password_hash)) {
      return NextResponse.json(
        { error: "Kata sandi saat ini tidak sesuai." },
        { status: 401 }
      );
    }

    const updated = await dbUpdateUserPassword(email, newPassword);
    if (!updated) {
      return NextResponse.json(
        { error: "Gagal memperbarui kata sandi di database." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui.",
    });
  } catch (err) {
    console.error("[POST /api/auth/change-password] error:", err);
    return NextResponse.json(
      { error: "Gagal memproses perubahan kata sandi." },
      { status: 500 }
    );
  }
}
