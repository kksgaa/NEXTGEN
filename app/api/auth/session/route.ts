import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isDatabaseConfigured } from "@/lib/db";
import { dbFindUserForLogin } from "@/lib/db-repository";

const SESSION_COOKIE_NAME = "nextgen_auth_session";
const BUILTIN_DEMO_EMAILS = new Set([
  "admin@nextgen.com",
  "teacher@nextgen.com",
  "parent@nextgen.com",
]);

type SessionCookiePayload = {
  email: string;
  name: string;
  role: "parent" | "teacher" | "admin";
  aktif?: boolean;
  approvalStatus?: "pending" | "approved" | "rejected" | "deactivated";
  rejectionReason?: string;
};

export async function GET() {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!raw) {
      return NextResponse.json({ user: null });
    }
    const parsed = JSON.parse(raw) as Partial<SessionCookiePayload>;
    if (!parsed || !parsed.email || !parsed.role) {
      return NextResponse.json({ user: null });
    }

    const emailLower = parsed.email.trim().toLowerCase();
    let verifiedUser: SessionCookiePayload = {
      email: parsed.email,
      name: parsed.name || parsed.email,
      role: parsed.role,
      aktif: parsed.aktif ?? true,
      approvalStatus: parsed.approvalStatus,
      rejectionReason: parsed.rejectionReason,
    };

    if (isDatabaseConfigured() && !BUILTIN_DEMO_EMAILS.has(emailLower)) {
      try {
        const dbUser = await dbFindUserForLogin(emailLower, parsed.role);
        if (!dbUser) {
          const clearedRes = NextResponse.json({ user: null });
          clearedRes.cookies.set(SESSION_COOKIE_NAME, "", {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 0,
          });
          return clearedRes;
        }
        verifiedUser = {
          email: dbUser.email,
          name: dbUser.nama_lengkap,
          role: dbUser.role,
          aktif: dbUser.aktif,
          approvalStatus: dbUser.aktif
            ? "approved"
            : dbUser.status_verifikasi === "ditolak"
              ? "rejected"
              : dbUser.status_verifikasi === "nonaktif"
                ? "deactivated"
                : "pending",
          rejectionReason: dbUser.catatan_penolakan ?? undefined,
        };
      } catch (err) {
        console.error("[/api/auth/session GET] DB check error:", err);
      }
    }

    return NextResponse.json({ user: verifiedUser });
  } catch {
    return NextResponse.json({ user: null });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { user?: Partial<SessionCookiePayload> };
    const user = body?.user;
    if (!user?.email || !user?.role) {
      return NextResponse.json({ error: "Data sesi tidak valid" }, { status: 400 });
    }
    const payload: SessionCookiePayload = {
      email: user.email,
      name: user.name || user.email,
      role: user.role,
      aktif: user.aktif ?? true,
      approvalStatus: user.approvalStatus,
      rejectionReason: user.rejectionReason,
    };
    const res = NextResponse.json({ ok: true, user: payload });
    res.cookies.set(SESSION_COOKIE_NAME, JSON.stringify(payload), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    console.error("Error persisting session cookie:", error);
    return NextResponse.json({ error: "Gagal menyimpan sesi" }, { status: 500 });
  }
}
