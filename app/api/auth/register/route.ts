import { NextResponse } from "next/server";
import { registerParentUser } from "@/lib/server-store";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";

    if (!name) {
      return NextResponse.json({ error: "Nama lengkap wajib diisi." }, { status: 400 });
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Format email tidak valid." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Kata sandi minimal 8 karakter." }, { status: 400 });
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
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Permintaan pendaftaran tidak valid." }, { status: 400 });
  }
}
