import { NextResponse } from "next/server";
import { dbQuery, isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        connected: false,
        configured: false,
        message: "DATABASE_URL di .env.local masih menggunakan placeholder password.",
      },
      { status: 200 }
    );
  }

  try {
    const tables = await dbQuery<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public'
       ORDER BY table_name ASC`
    );
    return NextResponse.json({
      connected: true,
      configured: true,
      tables: tables.map((t) => t.table_name),
    });
  } catch (err) {
    return NextResponse.json(
      {
        connected: false,
        configured: true,
        error: err instanceof Error ? err.message : "Koneksi PostgreSQL gagal.",
      },
      { status: 500 }
    );
  }
}
