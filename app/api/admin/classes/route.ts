import { NextResponse } from "next/server";
import {
  dbCreateClass,
  dbDeleteClass,
  dbUpdateClass,
  type DbCreateClassScheduleInput,
} from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";

const VALID_DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;

export async function POST(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      program?: string;
      tipe_layanan?: string;
      jenjang_target?: string;
      tutor?: string;
      mapels?: string[];
      schedules?: { hari?: string; jam_mulai?: string; jam_selesai?: string }[];
    };

    const program = (body.program ?? "").trim();
    const tipeLayanan = (body.tipe_layanan ?? "Reguler").trim();
    const jenjangTarget = (body.jenjang_target ?? "").trim();
    const tutor = (body.tutor ?? "").trim();
    const mapels = Array.isArray(body.mapels)
      ? body.mapels.map((m) => m.trim()).filter(Boolean)
      : [];

    if (!program) {
      return NextResponse.json({ error: "Nama program wajib diisi." }, { status: 400 });
    }
    if (!jenjangTarget) {
      return NextResponse.json({ error: "Jenjang wajib dipilih." }, { status: 400 });
    }
    if (!tutor) {
      return NextResponse.json({ error: "Pengajar wajib dipilih." }, { status: 400 });
    }
    if (mapels.length === 0) {
      return NextResponse.json(
        { error: "Minimal pilih atau tambahkan satu mata pelajaran." },
        { status: 400 }
      );
    }

    const rawSchedules = Array.isArray(body.schedules) ? body.schedules : [];
    const schedules: DbCreateClassScheduleInput[] = [];
    for (const s of rawSchedules) {
      const hari = (s.hari ?? "").trim();
      const jamMulai = (s.jam_mulai ?? "").trim();
      const jamSelesai = (s.jam_selesai ?? "").trim();
      if (!hari && !jamMulai && !jamSelesai) continue;
      if (!VALID_DAYS.includes(hari as (typeof VALID_DAYS)[number])) {
        return NextResponse.json(
          { error: `Hari jadwal tidak valid: ${hari || "kosong"}.` },
          { status: 400 }
        );
      }
      if (!jamMulai || !jamSelesai) {
        return NextResponse.json(
          { error: `Jam mulai dan jam selesai wajib diisi untuk hari ${hari}.` },
          { status: 400 }
        );
      }
      schedules.push({
        hari: hari as DbCreateClassScheduleInput["hari"],
        jam_mulai: jamMulai,
        jam_selesai: jamSelesai,
      });
    }

    if (schedules.length === 0) {
      return NextResponse.json(
        { error: "Minimal isi Jadwal Sesi 1." },
        { status: 400 }
      );
    }

    const result = await dbCreateClass({
      program,
      tipe_layanan: tipeLayanan,
      jenjang_target: jenjangTarget,
      tutor_name_or_id: tutor,
      mapels,
      schedules,
    });

    return NextResponse.json({ ok: true, kode_kelas: result.kode_kelas }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/admin/classes] error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan kelas baru ke database." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      kode_kelas?: string;
      program?: string;
      tipe_layanan?: string;
      jenjang_target?: string;
      tutor?: string;
      mapels?: string[];
      schedules?: { hari?: string; jam_mulai?: string; jam_selesai?: string }[];
    };

    const kodeKelas = (body.kode_kelas ?? "").trim();
    const program = (body.program ?? "").trim();
    const tipeLayanan = (body.tipe_layanan ?? "Reguler").trim();
    const jenjangTarget = (body.jenjang_target ?? "").trim();
    const tutor = (body.tutor ?? "").trim();
    const mapels = Array.isArray(body.mapels)
      ? body.mapels.map((m) => m.trim()).filter(Boolean)
      : [];

    if (!kodeKelas || !program || !jenjangTarget || !tutor || mapels.length === 0) {
      return NextResponse.json(
        { error: "Data kelas, jenjang, mapel, dan pengajar wajib lengkap." },
        { status: 400 }
      );
    }

    const rawSchedules = Array.isArray(body.schedules) ? body.schedules : [];
    const schedules: DbCreateClassScheduleInput[] = [];
    for (const s of rawSchedules) {
      const hari = (s.hari ?? "").trim();
      const jamMulai = (s.jam_mulai ?? "").trim();
      const jamSelesai = (s.jam_selesai ?? "").trim();
      if (!hari && !jamMulai && !jamSelesai) continue;
      if (!VALID_DAYS.includes(hari as (typeof VALID_DAYS)[number])) {
        return NextResponse.json(
          { error: `Hari jadwal tidak valid: ${hari || "kosong"}.` },
          { status: 400 }
        );
      }
      if (!jamMulai || !jamSelesai) {
        return NextResponse.json(
          { error: `Jam mulai dan jam selesai wajib diisi untuk hari ${hari}.` },
          { status: 400 }
        );
      }
      schedules.push({
        hari: hari as DbCreateClassScheduleInput["hari"],
        jam_mulai: jamMulai,
        jam_selesai: jamSelesai,
      });
    }

    if (schedules.length === 0) {
      return NextResponse.json(
        { error: "Minimal isi Jadwal Sesi 1." },
        { status: 400 }
      );
    }

    const updated = await dbUpdateClass({
      kode_kelas: kodeKelas,
      program,
      tipe_layanan: tipeLayanan,
      jenjang_target: jenjangTarget,
      tutor_name_or_id: tutor,
      mapels,
      schedules,
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Kelas tidak ditemukan di database." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, kode_kelas: kodeKelas });
  } catch (err) {
    console.error("[PATCH /api/admin/classes] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui kelas di database." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const kodeKelas = (searchParams.get("kode_kelas") ?? "").trim();
    if (!kodeKelas) {
      return NextResponse.json(
        { error: "Kode kelas wajib diisi." },
        { status: 400 }
      );
    }

    const deleted = await dbDeleteClass(kodeKelas);
    if (!deleted) {
      return NextResponse.json(
        { error: "Kelas tidak ditemukan di database." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, kode_kelas: kodeKelas });
  } catch (err) {
    console.error("[DELETE /api/admin/classes] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus kelas dari database." },
      { status: 500 }
    );
  }
}
