import { NextResponse } from "next/server";
import { registerParentUser, registerTeacherUser } from "@/lib/server-store";
import { dbRegisterParentUser, dbRegisterTeacherUser } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: "parent" | "teacher";
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    const role = body.role === "teacher" ? "teacher" : "parent";

    if (!name) {
      return NextResponse.json({ error: "Nama lengkap wajib diisi." }, { status: 400 });
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Format email tidak valid." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Kata sandi minimal 8 karakter." }, { status: 400 });
    }

    if (role === "teacher") {
      if (isDatabaseConfigured()) {
        try {
          const dbTeacher = await dbRegisterTeacherUser(name, email, password);
          registerTeacherUser(name, email, password);
          return NextResponse.json(
            {
              user: {
                name: dbTeacher.nama_lengkap,
                email: dbTeacher.email,
                role: "teacher",
                aktif: false,
              },
            },
            { status: 201 }
          );
        } catch (err: unknown) {
          if (err instanceof Error && err.message === "EMAIL_EXISTS") {
            return NextResponse.json(
              { error: "Email sudah terdaftar. Silakan masuk atau tunggu persetujuan Pengelola." },
              { status: 409 }
            );
          }
          console.error("[/api/auth/register teacher] DB fallback:", err);
        }
      }

      const memRes = registerTeacherUser(name, email, password);
      if (memRes.error || !memRes.user) {
        return NextResponse.json(
          { error: memRes.error ?? "Gagal mendaftarkan akun pengajar." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        {
          user: {
            name: memRes.user.name,
            email: memRes.user.email,
            role: "teacher",
            aktif: false,
          },
        },
        { status: 201 }
      );
    }

    if (isDatabaseConfigured()) {
      try {
        const dbUser = await dbRegisterParentUser(name, email, password);
        registerParentUser(name, email, password);
        return NextResponse.json(
          {
            user: {
              name: dbUser.nama_lengkap,
              email: dbUser.email,
              role: "parent",
              aktif: true,
            },
          },
          { status: 201 }
        );
      } catch (err: unknown) {
        if (err instanceof Error && err.message === "EMAIL_EXISTS") {
          return NextResponse.json(
            { error: "Email sudah terdaftar. Silakan masuk menggunakan akun Anda." },
            { status: 409 }
          );
        }
        console.error("[/api/auth/register parent] DB fallback:", err);
      }
    }

    const result = registerParentUser(name, email, password);
    if (result.error || !result.user) {
      return NextResponse.json(
        { error: result.error ?? "Gagal mendaftarkan akun." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        user: {
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
          aktif: true,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Permintaan pendaftaran tidak valid." }, { status: 400 });
  }
}
