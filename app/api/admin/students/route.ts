import { NextResponse } from "next/server";
import { dbDeleteSiswa, dbUpdateSiswa } from "@/lib/db-repository";
import { isDatabaseConfigured } from "@/lib/db";
import { getServerStore, setServerStudentMeta } from "@/lib/server-store";

const VALID_JENJANG = ["TK/PAUD", "SD", "SMP", "SMA"] as const;
const VALID_STATUS = ["aktif", "berhenti", "selesai_modul"] as const;

export async function PATCH(request: Request) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database belum dikonfigurasi." },
        { status: 503 }
      );
    }

    const body = (await request.json()) as {
      student_code?: string;
      nama_lengkap?: string;
      nama_orang_tua?: string;
      kode_kelas?: string;
      jenjang?: string;
      tingkat_kelas?: number | string | null;
      kelas_label?: string;
      tgl_pertama_masuk?: string;
      tgl_lahir?: string;
      status_siswa?: string;
    };

    const studentCode = (body.student_code ?? "").trim();
    const namaLengkap = (body.nama_lengkap ?? "").trim();
    const namaOrangTua = (body.nama_orang_tua ?? "").trim();
    const kodeKelas = (body.kode_kelas ?? "").trim();
    const jenjang = (body.jenjang ?? "").trim();
    const kelasLabel = (body.kelas_label ?? "").trim();
    const tglPertamaMasuk = (body.tgl_pertama_masuk ?? "").trim();
    const tglLahir = (body.tgl_lahir ?? "").trim();
    const statusSiswa = (body.status_siswa ?? "").trim();

    if (!studentCode) {
      return NextResponse.json(
        { error: "Kode siswa (student_code) wajib diisi." },
        { status: 400 }
      );
    }
    if (!namaLengkap) {
      return NextResponse.json(
        { error: "Nama lengkap siswa wajib diisi." },
        { status: 400 }
      );
    }
    if (!VALID_JENJANG.includes(jenjang as (typeof VALID_JENJANG)[number])) {
      return NextResponse.json(
        { error: "Jenjang tidak valid. Pilih TK/PAUD, SD, SMP, atau SMA." },
        { status: 400 }
      );
    }
    if (!kelasLabel) {
      return NextResponse.json(
        { error: "Label kelas wajib diisi." },
        { status: 400 }
      );
    }
    if (!tglPertamaMasuk || !/^\d{4}-\d{2}-\d{2}$/.test(tglPertamaMasuk)) {
      return NextResponse.json(
        { error: "Tanggal pertama masuk harus berformat YYYY-MM-DD." },
        { status: 400 }
      );
    }
    if (!VALID_STATUS.includes(statusSiswa as (typeof VALID_STATUS)[number])) {
      return NextResponse.json(
        { error: "Status siswa tidak valid." },
        { status: 400 }
      );
    }

    let tingkatKelas: number | null = null;
    if (
      jenjang !== "TK/PAUD" &&
      body.tingkat_kelas !== null &&
      body.tingkat_kelas !== undefined &&
      String(body.tingkat_kelas).trim() !== ""
    ) {
      const parsed = Number(body.tingkat_kelas);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 12) {
        return NextResponse.json(
          { error: "Tingkat kelas harus berupa angka 1–12." },
          { status: 400 }
        );
      }
      tingkatKelas = parsed;
    }

    const updated = await dbUpdateSiswa({
      student_code: studentCode,
      nama_lengkap: namaLengkap,
      nama_orang_tua: namaOrangTua || undefined,
      kode_kelas: kodeKelas || undefined,
      jenjang: jenjang as (typeof VALID_JENJANG)[number],
      tingkat_kelas: tingkatKelas,
      kelas_label: kelasLabel,
      tgl_pertama_masuk: tglPertamaMasuk,
      tgl_lahir: tglLahir || undefined,
      status_siswa: statusSiswa as (typeof VALID_STATUS)[number],
    });

    if (!updated) {
      return NextResponse.json(
        { error: "Data siswa tidak ditemukan di database." },
        { status: 404 }
      );
    }

    if (tglLahir) {
      setServerStudentMeta(studentCode, { birthDate: tglLahir });
      const store = getServerStore();
      for (const enr of store.enrollments) {
        if (enr.student.fullName.trim().toLowerCase() === namaLengkap.toLowerCase()) {
          enr.student.birthDate = tglLahir;
        }
      }
    }

    return NextResponse.json({
      ok: true,
      student: {
        student_code: studentCode,
        nama_lengkap: namaLengkap,
        jenjang,
        tingkat_kelas: tingkatKelas,
        kelas_label: kelasLabel,
        tgl_pertama_masuk: tglPertamaMasuk,
        tgl_lahir: tglLahir,
        status_siswa: statusSiswa,
      },
    });
  } catch (err) {
    console.error("[PATCH /api/admin/students] error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan perubahan data siswa." },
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
    const studentCode = (searchParams.get("student_code") ?? "").trim();
    if (!studentCode) {
      return NextResponse.json(
        { error: "Kode siswa (student_code) wajib diisi." },
        { status: 400 }
      );
    }

    const deleted = await dbDeleteSiswa(studentCode);
    if (!deleted) {
      return NextResponse.json(
        { error: "Data siswa tidak ditemukan di database." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, student_code: studentCode });
  } catch (err) {
    console.error("[DELETE /api/admin/students] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus data siswa." },
      { status: 500 }
    );
  }
}
