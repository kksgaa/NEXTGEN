import { NextResponse } from "next/server";
import { findServerUser } from "@/lib/server-store";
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

    const user = findServerUser(email, password, role);
    if (!user) {
      return NextResponse.json(
        { error: "Email, kata sandi, atau pilihan peran akun tidak sesuai." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      user: {
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    response.cookies.set(
      "nextgen_auth_session",
      JSON.stringify({ email: user.email, name: user.name, role: user.role }),
      {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      }
    );

    return response;
  } catch {
    return NextResponse.json({ error: "Permintaan login tidak valid." }, { status: 400 });
  }
}
