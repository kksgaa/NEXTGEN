import { NextResponse } from "next/server";
import { findServerUser } from "@/lib/server-store";
import { dbFindUserForLogin } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import type { UserRole } from "@/lib/parent-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      role?: UserRole;
    };

    const email = body.email?.trim() ?? "";
    const password = body.password ?? "";
    const role = body.role;

    if (!email || !password || (role !== "parent" && role !== "teacher" && role !== "admin")) {
      return NextResponse.json(
        { error: "Email, kata sandi, dan peran akun wajib diisi." },
        { status: 400 }
      );
    }

    let resolvedUser: {
      email: string;
      name: string;
      role: UserRole;
      aktif: boolean;
      approvalStatus?: "pending" | "approved" | "rejected" | "deactivated";
      rejectionReason?: string;
    } | null = null;

    let dbSucceeded = false;
    if (isDatabaseConfigured()) {
      try {
        const dbUser = await dbFindUserForLogin(email, role);
        dbSucceeded = true;
        if (dbUser) {
          const passwordValid = verifyPassword(password, dbUser.password_hash);
          if (!passwordValid) {
            return NextResponse.json(
              { error: "Email, kata sandi, atau pilihan peran akun tidak sesuai." },
              { status: 401 }
            );
          }
          const approvalStatus = dbUser.aktif
            ? "approved"
            : dbUser.status_verifikasi === "ditolak"
              ? "rejected"
              : dbUser.status_verifikasi === "nonaktif"
                ? "deactivated"
                : "pending";
          resolvedUser = {
            email: dbUser.email,
            name: dbUser.nama_lengkap,
            role: dbUser.role,
            aktif: dbUser.aktif,
            approvalStatus,
            rejectionReason: dbUser.catatan_penolakan ?? undefined,
          };
        }
      } catch (err) {
        console.error("[/api/auth/login] DB fallback:", err);
      }
    }

    if (!resolvedUser && !dbSucceeded) {
      const memUser = findServerUser(email, password, role);
      if (memUser) {
        resolvedUser = {
          email: memUser.email,
          name: memUser.name,
          role: memUser.role,
          aktif: memUser.aktif ?? true,
          approvalStatus: memUser.approvalStatus,
          rejectionReason: memUser.rejectionReason,
        };
      }
    }

    if (!resolvedUser) {
      return NextResponse.json(
        { error: "Email, kata sandi, atau pilihan peran akun tidak sesuai." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({ user: resolvedUser });

    response.cookies.set("nextgen_auth_session", JSON.stringify(resolvedUser), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Permintaan login tidak valid." }, { status: 400 });
  }
}
