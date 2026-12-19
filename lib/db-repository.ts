import { dbQuery, getDbPool, isDatabaseConfigured } from "./db";
import { hashPassword } from "./password";
import {
  BIMBEL_PROGRAMS,
  type ApprovalStatus,
  type AttendanceRecord,
  type AttendanceStatus,
  type BimbelProgram,
  type EducationLevel,
  type GuardianProfile,
  type ParentEnrollment,
  type StudentProfile,
  type TeacherAttendanceRecord,
  type UserRole,
} from "./parent-store";

type DbRole = "admin" | "pengajar" | "orang_tua";
type DbJenjang = "TK/PAUD" | "SD" | "SMP" | "SMA";
type DbAttendanceStatus = "hadir" | "sakit" | "izin" | "alpha";

function mapDbRoleToApp(role: DbRole): UserRole {
  if (role === "pengajar") return "teacher";
  if (role === "orang_tua") return "parent";
  return "admin";
}

function mapAppRoleToDb(role: UserRole): DbRole {
  if (role === "teacher") return "pengajar";
  if (role === "parent") return "orang_tua";
  return "admin";
}

function mapDbJenjangToApp(jenjang: string): EducationLevel {
  if (jenjang === "TK/PAUD") return "TK";
  if (jenjang === "SD" || jenjang === "SMP" || jenjang === "SMA") return jenjang;
  return "SD";
}

function mapAppJenjangToDb(level: EducationLevel): DbJenjang {
  if (level === "Preschool" || level === "TK") return "TK/PAUD";
  return level;
}

function mapDbAttendanceToApp(status: DbAttendanceStatus): AttendanceStatus {
  return status === "alpha" ? "alpa" : status;
}

function mapAppAttendanceToDb(status: AttendanceStatus): DbAttendanceStatus {
  return status === "alpa" ? "alpha" : status;
}

function mapDbEnrollmentStatusToApp(
  status: string,
  statusDiimputasi: boolean
): ApprovalStatus {
  if (status === "berhenti") return "rejected";
  if (statusDiimputasi && status === "aktif") return "pending_approval";
  return "approved";
}

function mapAppEnrollmentStatusToDb(status: ApprovalStatus): {
  status: "aktif" | "berhenti" | "selesai_modul";
  status_diimputasi: boolean;
} {
  if (status === "rejected") {
    return { status: "berhenti", status_diimputasi: false };
  }
  if (status === "pending_approval") {
    return { status: "aktif", status_diimputasi: true };
  }
  return { status: "aktif", status_diimputasi: false };
}

function parseProgramLevels(jenjangTarget: string): EducationLevel[] {
  const upper = jenjangTarget.toUpperCase();
  const levels: EducationLevel[] = [];
  if (upper.includes("PRE") || upper.includes("PAUD")) levels.push("Preschool");
  if (upper.includes("TK") || upper.includes("PAUD")) levels.push("TK");
  if (upper.includes("SD")) levels.push("SD");
  if (upper.includes("SMP")) levels.push("SMP");
  if (upper.includes("SMA") || upper.includes("SMK")) levels.push("SMA");
  return levels.length > 0 ? levels : ["SD", "SMP", "SMA"];
}

function guessAccentColor(programName: string): BimbelProgram["accentColor"] {
  const lower = programName.toLowerCase();
  if (lower.includes("coding")) return "purple";
  if (lower.includes("calistung")) return "accent";
  if (lower.includes("inggris") || lower.includes("english")) return "success";
  if (lower.includes("karir")) return "info";
  return "primary";
}

function inferClassCodeFromProgram(programId: string): string {
  if (/^K\d+/i.test(programId)) return programId.toUpperCase();
  const matched = BIMBEL_PROGRAMS.find((p) => p.id === programId);
  return matched ? programId : "K05";
}

function estimateProgramPrice(programName: string, tipeLayanan: string): number {
  const p = programName.toLowerCase();
  const t = tipeLayanan.toLowerCase();
  if (p.includes("coding")) return 300000;
  if (p.includes("tutor vip") || t.includes("vip") || t.includes("privat")) return 350000;
  if (p.includes("calistung")) return 180000;
  return 200000;
}

let ensuredVerificationColsPromise: Promise<boolean> | null = null;

async function ensureUserVerificationColumns(): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  if (!ensuredVerificationColsPromise) {
    ensuredVerificationColsPromise = dbQuery(
      `ALTER TABLE public.users
         ADD COLUMN IF NOT EXISTS status_verifikasi text,
         ADD COLUMN IF NOT EXISTS catatan_penolakan text`
    )
      .then(() => true)
      .catch((err) => {
        console.error("[ensureUserVerificationColumns] fallback without extra cols:", err);
        return false;
      });
  }
  return ensuredVerificationColsPromise;
}

export async function dbFindUserForLogin(
  email: string,
  role: UserRole
): Promise<{
  user_id: string;
  email: string;
  nama_lengkap: string;
  role: UserRole;
  aktif: boolean;
  password_hash: string | null;
  status_verifikasi: string | null;
  catatan_penolakan: string | null;
} | null> {
  if (!isDatabaseConfigured()) return null;
  const hasCols = await ensureUserVerificationColumns();
  const dbRole = mapAppRoleToDb(role);
  const rows = await dbQuery<{
    user_id: string;
    email: string;
    nama_lengkap: string;
    role: DbRole;
    aktif: boolean;
    password_hash?: string | null;
    status_verifikasi?: string | null;
    catatan_penolakan?: string | null;
  }>(
    hasCols
      ? `SELECT user_id, email, nama_lengkap, role, aktif, password_hash, status_verifikasi, catatan_penolakan
         FROM public.users
         WHERE LOWER(email) = LOWER($1) AND role = $2
         LIMIT 1`
      : `SELECT user_id, email, nama_lengkap, role, aktif, password_hash
         FROM public.users
         WHERE LOWER(email) = LOWER($1) AND role = $2
         LIMIT 1`,
    [email.trim(), dbRole]
  );

  if (rows.length === 0) return null;
  return {
    user_id: rows[0].user_id,
    email: rows[0].email,
    nama_lengkap: rows[0].nama_lengkap,
    role: mapDbRoleToApp(rows[0].role),
    aktif: rows[0].aktif,
    password_hash: rows[0].password_hash ?? null,
    status_verifikasi: rows[0].status_verifikasi ?? null,
    catatan_penolakan: rows[0].catatan_penolakan ?? null,
  };
}

export async function dbUpdateUserPassword(
  email: string,
  newPassword: string
): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  const hashed = hashPassword(newPassword);
  const rows = await dbQuery<{ user_id: string }>(
    `UPDATE public.users
     SET password_hash = $1
     WHERE LOWER(email) = LOWER($2)
     RETURNING user_id`,
    [hashed, email.trim()]
  );
  return rows.length > 0;
}

export async function dbRegisterTeacherUser(
  name: string,
  email: string,
  password?: string
): Promise<{
  user_id: string;
  email: string;
  nama_lengkap: string;
  tutor_id: string;
  aktif: boolean;
}> {
  const hasCols = await ensureUserVerificationColumns();
  const pool = getDbPool();
  const client = await pool.connect();
  const emailLower = email.trim().toLowerCase();
  const nowSuffix = Date.now().toString(36).toUpperCase();
  const userId = `USR-${nowSuffix}`;
  const passwordHash = password ? hashPassword(password) : null;

  try {
    await client.query("BEGIN");
    const existing = await client.query<{ email: string }>(
      `SELECT email FROM public.users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [emailLower]
    );
    if (existing.rows.length > 0) {
      throw new Error("EMAIL_EXISTS");
    }

    const maxRes = await client.query<{ max_num: number | null }>(
      `SELECT MAX(SUBSTRING(tutor_id FROM 2)::int) AS max_num
       FROM public.tutor
       WHERE tutor_id ~ '^T[0-9]+$'`
    );
    const nextNum = (maxRes.rows[0]?.max_num ?? 0) + 1;
    const tutorId = `T${String(nextNum).padStart(2, "0")}`;

    await client.query(
      `INSERT INTO public.tutor (tutor_id, nama_tutor, spesialisasi)
       VALUES ($1, $2, NULL)`,
      [tutorId, name.trim()]
    );

    await client.query(
      hasCols
        ? `INSERT INTO public.users (user_id, email, role, nama_lengkap, tutor_id, aktif, sumber_data, status_verifikasi, password_hash)
           VALUES ($1, $2, 'pengajar', $3, $4, false, 'asli', 'pending', $5)`
        : `INSERT INTO public.users (user_id, email, role, nama_lengkap, tutor_id, aktif, sumber_data, password_hash)
           VALUES ($1, $2, 'pengajar', $3, $4, false, 'asli', $5)`,
      [userId, emailLower, name.trim(), tutorId, passwordHash]
    );
    await client.query("COMMIT");
    return {
      user_id: userId,
      email: emailLower,
      nama_lengkap: name.trim(),
      tutor_id: tutorId,
      aktif: false,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export interface DbTeacherUserRow {
  user_id: string;
  email: string;
  nama_lengkap: string;
  tutor_id: string | null;
  nama_tutor: string | null;
  spesialisasi: string | null;
  aktif: boolean;
  sumber_data: string;
  status_verifikasi?: string | null;
  catatan_penolakan?: string | null;
}

export interface DbTutorOption {
  tutor_id: string;
  nama_tutor: string;
  spesialisasi: string | null;
}

export async function dbGetTeacherUsersAndTutors(): Promise<{
  teachers: DbTeacherUserRow[];
  tutors: DbTutorOption[];
}> {
  if (!isDatabaseConfigured()) return { teachers: [], tutors: [] };

  const hasCols = await ensureUserVerificationColumns();

  // Pastikan pengajar yang sudah terdaftar tapi belum punya tutor_id langsung dibuatkan di public.tutor
  // (kecuali akun yang sudah ditolak)
  const unlinked = await dbQuery<{ user_id: string; nama_lengkap: string }>(
    hasCols
      ? `SELECT user_id, nama_lengkap
         FROM public.users
         WHERE role = 'pengajar'
           AND tutor_id IS NULL
           AND COALESCE(status_verifikasi, 'pending') <> 'ditolak'
         ORDER BY user_id ASC`
      : `SELECT user_id, nama_lengkap
         FROM public.users
         WHERE role = 'pengajar' AND tutor_id IS NULL
         ORDER BY user_id ASC`
  );
  if (unlinked.length > 0) {
    const pool = getDbPool();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const maxRes = await client.query<{ max_num: number | null }>(
        `SELECT MAX(SUBSTRING(tutor_id FROM 2)::int) AS max_num
         FROM public.tutor
         WHERE tutor_id ~ '^T[0-9]+$'`
      );
      let nextNum = (maxRes.rows[0]?.max_num ?? 0) + 1;
      for (const u of unlinked) {
        const tutorId = `T${String(nextNum++).padStart(2, "0")}`;
        await client.query(
          `INSERT INTO public.tutor (tutor_id, nama_tutor, spesialisasi)
           VALUES ($1, $2, NULL)
           ON CONFLICT (tutor_id) DO NOTHING`,
          [tutorId, u.nama_lengkap]
        );
        await client.query(
          `UPDATE public.users SET tutor_id = $1 WHERE user_id = $2`,
          [tutorId, u.user_id]
        );
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      console.error("[dbGetTeacherUsersAndTutors] sync unlinked error:", err);
    } finally {
      client.release();
    }
  }

  const [teachers, tutors] = await Promise.all([
    dbQuery<DbTeacherUserRow>(
      hasCols
        ? `SELECT u.user_id, u.email, u.nama_lengkap, u.tutor_id,
                  t.nama_tutor, t.spesialisasi, u.aktif, u.sumber_data,
                  u.status_verifikasi, u.catatan_penolakan
           FROM public.users u
           LEFT JOIN public.tutor t ON t.tutor_id = u.tutor_id
           WHERE u.role = 'pengajar'
           ORDER BY u.aktif ASC, u.user_id DESC`
        : `SELECT u.user_id, u.email, u.nama_lengkap, u.tutor_id,
                  t.nama_tutor, t.spesialisasi, u.aktif, u.sumber_data
           FROM public.users u
           LEFT JOIN public.tutor t ON t.tutor_id = u.tutor_id
           WHERE u.role = 'pengajar'
           ORDER BY u.aktif ASC, u.user_id DESC`
    ),
    dbQuery<DbTutorOption>(
      `SELECT tutor_id, nama_tutor, spesialisasi
       FROM public.tutor
       ORDER BY tutor_id ASC`
    ),
  ]);

  return { teachers, tutors };
}

export async function dbApproveTeacherUser(
  userId: string,
  tutorId?: string,
  spesialisasi?: string
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const hasCols = await ensureUserVerificationColumns();
  const pool = getDbPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    const userRes = await client.query<{ nama_lengkap: string; tutor_id: string | null }>(
      `SELECT nama_lengkap, tutor_id FROM public.users WHERE user_id = $1 AND role = 'pengajar' LIMIT 1`,
      [userId]
    );
    const userRow = userRes.rows[0];
    if (!userRow) throw new Error("TEACHER_NOT_FOUND");

    let resolvedTutorId = tutorId && tutorId !== "__new__" ? tutorId : userRow.tutor_id;
    if (!resolvedTutorId) {
      const maxRes = await client.query<{ max_num: number | null }>(
        `SELECT MAX(SUBSTRING(tutor_id FROM 2)::int) AS max_num
         FROM public.tutor
         WHERE tutor_id ~ '^T[0-9]+$'`
      );
      const nextNum = (maxRes.rows[0]?.max_num ?? 0) + 1;
      resolvedTutorId = `T${String(nextNum).padStart(2, "0")}`;
      await client.query(
        `INSERT INTO public.tutor (tutor_id, nama_tutor, spesialisasi)
         VALUES ($1, $2, $3)`,
        [resolvedTutorId, userRow.nama_lengkap, spesialisasi?.trim() || "Tutor NextGen"]
      );
    }

    await client.query(
      hasCols
        ? `UPDATE public.users
           SET aktif = true, tutor_id = $1, status_verifikasi = 'disetujui', catatan_penolakan = NULL
           WHERE user_id = $2`
        : `UPDATE public.users
           SET aktif = true, tutor_id = $1
           WHERE user_id = $2`,
      [resolvedTutorId, userId]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbRejectTeacherUser(userId: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const hasCols = await ensureUserVerificationColumns();
  await dbQuery(
    hasCols
      ? `UPDATE public.users
         SET aktif = false, status_verifikasi = 'nonaktif'
         WHERE user_id = $1 AND role = 'pengajar'`
      : `UPDATE public.users
         SET aktif = false
         WHERE user_id = $1 AND role = 'pengajar'`,
    [userId]
  );
}

export async function dbRejectTeacherRequest(
  userId: string,
  reason?: string
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const hasCols = await ensureUserVerificationColumns();
  const pool = getDbPool();
  const client = await pool.connect();
  const resolvedReason =
    reason?.trim() || "Permintaan pendaftaran akun pengajar ditolak oleh Pengelola.";

  try {
    await client.query("BEGIN");
    const rowRes = await client.query<{ tutor_id: string | null }>(
      `SELECT tutor_id FROM public.users WHERE user_id = $1 AND role = 'pengajar' LIMIT 1`,
      [userId]
    );
    const oldTutorId = rowRes.rows[0]?.tutor_id ?? null;

    if (hasCols) {
      await client.query(
        `UPDATE public.users
         SET aktif = false,
             tutor_id = NULL,
             status_verifikasi = 'ditolak',
             catatan_penolakan = $2
         WHERE user_id = $1 AND role = 'pengajar'`,
        [userId, resolvedReason]
      );
    } else {
      await client.query(
        `UPDATE public.users
         SET aktif = false,
             tutor_id = NULL
         WHERE user_id = $1 AND role = 'pengajar'`,
        [userId]
      );
    }

    if (oldTutorId) {
      await client.query(
        `DELETE FROM public.tutor t
         WHERE t.tutor_id = $1
           AND NOT EXISTS (SELECT 1 FROM public.kelas k WHERE k.tutor_utama_id = $1 OR k.tutor_pendamping_id = $1)
           AND NOT EXISTS (SELECT 1 FROM public.sesi s WHERE s.tutor_id = $1)`,
        [oldTutorId]
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbUpdateTutorSpesialisasi(
  tutorId: string,
  spesialisasi: string
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await dbQuery(
    `UPDATE public.tutor
     SET spesialisasi = $1
     WHERE tutor_id = $2`,
    [spesialisasi.trim() || null, tutorId]
  );
}

export async function dbDeleteTeacherUser(
  userId: string,
  tutorId?: string | null
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const pool = getDbPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      `DELETE FROM public.users WHERE user_id = $1 AND role = 'pengajar'`,
      [userId]
    );
    if (tutorId) {
      await client.query(
        `DELETE FROM public.tutor t
         WHERE t.tutor_id = $1
           AND NOT EXISTS (SELECT 1 FROM public.kelas k WHERE k.tutor_utama_id = $1 OR k.tutor_pendamping_id = $1)
           AND NOT EXISTS (SELECT 1 FROM public.sesi s WHERE s.tutor_id = $1)`,
        [tutorId]
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbRegisterParentUser(
  name: string,
  email: string,
  password?: string
): Promise<{ user_id: string; email: string; nama_lengkap: string; orang_tua_id: string }> {
  await ensureUserVerificationColumns();
  const pool = getDbPool();
  const client = await pool.connect();
  const emailLower = email.trim().toLowerCase();
  const nowSuffix = Date.now().toString(36).toUpperCase();
  const orangTuaId = `OT-${nowSuffix}`;
  const userId = `USR-${nowSuffix}`;
  const passwordHash = password ? hashPassword(password) : null;

  try {
    await client.query("BEGIN");

    const existing = await client.query<{ email: string }>(
      `SELECT email FROM public.users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [emailLower]
    );
    if (existing.rows.length > 0) {
      throw new Error("EMAIL_EXISTS");
    }

    await client.query(
      `INSERT INTO public.orang_tua (orang_tua_id, nama_lengkap, email, sumber_data)
       VALUES ($1, $2, $3, 'asli')
       ON CONFLICT (email) DO UPDATE SET nama_lengkap = EXCLUDED.nama_lengkap`,
      [orangTuaId, name.trim(), emailLower]
    );

    const parentRow = await client.query<{ orang_tua_id: string }>(
      `SELECT orang_tua_id FROM public.orang_tua WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [emailLower]
    );
    const resolvedOrangTuaId = parentRow.rows[0]?.orang_tua_id ?? orangTuaId;

    await client.query(
      `INSERT INTO public.users (user_id, email, role, nama_lengkap, orang_tua_id, aktif, sumber_data, password_hash)
       VALUES ($1, $2, 'orang_tua', $3, $4, true, 'asli', $5)`,
      [userId, emailLower, name.trim(), resolvedOrangTuaId, passwordHash]
    );

    await client.query("COMMIT");
    return {
      user_id: userId,
      email: emailLower,
      nama_lengkap: name.trim(),
      orang_tua_id: resolvedOrangTuaId,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbGetPrograms(): Promise<BimbelProgram[]> {
  if (!isDatabaseConfigured()) return BIMBEL_PROGRAMS;

  const [kelasRows, jadwalRows, mapelRows] = await Promise.all([
    dbQuery<{
      kode_kelas: string;
      program: string;
      tipe_layanan: string;
      kategori_mapel: string;
      jenjang_target: string;
      tutor_utama: string | null;
      tutor_pendamping: string | null;
    }>(
      `SELECT k.kode_kelas, k.program, k.tipe_layanan, k.kategori_mapel, k.jenjang_target,
              t1.nama_tutor AS tutor_utama, t2.nama_tutor AS tutor_pendamping
       FROM public.kelas k
       LEFT JOIN public.tutor t1 ON t1.tutor_id = k.tutor_utama_id
       LEFT JOIN public.tutor t2 ON t2.tutor_id = k.tutor_pendamping_id
       ORDER BY k.kode_kelas ASC`
    ),
    dbQuery<{
      kode_kelas: string;
      hari: string;
      jam_mulai: string;
      jam_selesai: string;
      jenis_jadwal: string;
    }>(
      `SELECT kode_kelas, hari, jam_mulai::text, jam_selesai::text, jenis_jadwal
       FROM public.jadwal
       ORDER BY jadwal_id ASC`
    ),
    dbQuery<{
      kode_kelas: string;
      nama_mapel: string;
    }>(
      `SELECT km.kode_kelas, m.nama_mapel
       FROM public.kelas_mapel km
       JOIN public.mapel m ON m.kode_mapel = km.kode_mapel
       ORDER BY km.kode_kelas ASC, m.kode_mapel ASC`
    ),
  ]);

  if (kelasRows.length === 0) return BIMBEL_PROGRAMS;

  const scheduleMap = new Map<string, string[]>();
  for (const j of jadwalRows) {
    if (j.jenis_jadwal === "alternatif") continue;
    const start = j.jam_mulai.slice(0, 5);
    const end = j.jam_selesai.slice(0, 5);
    const label = `${j.hari} (${start} - ${end} WITA)`;
    const existing = scheduleMap.get(j.kode_kelas) ?? [];
    if (!existing.includes(label)) existing.push(label);
    scheduleMap.set(j.kode_kelas, existing);
  }

  const mapelMap = new Map<string, string[]>();
  for (const m of mapelRows) {
    const existing = mapelMap.get(m.kode_kelas) ?? [];
    if (!existing.includes(m.nama_mapel)) existing.push(m.nama_mapel);
    mapelMap.set(m.kode_kelas, existing);
  }

  return kelasRows.map((k) => {
    const fallback = BIMBEL_PROGRAMS.find(
      (p) =>
        p.id === k.kode_kelas ||
        k.program.toLowerCase().includes(p.title.toLowerCase().replace("kelas ", ""))
    );
    const schedules = scheduleMap.get(k.kode_kelas);
    const mapels = mapelMap.get(k.kode_kelas) ?? [];
    const tutorText = k.tutor_pendamping
      ? `${k.tutor_utama || "Tutor"} & ${k.tutor_pendamping}`
      : k.tutor_utama || "Tutor NextGen";
    const price = fallback?.price ?? estimateProgramPrice(k.program, k.tipe_layanan);
    const priceLabel = `Rp ${price.toLocaleString("id-ID")}`;

    return {
      id: k.kode_kelas,
      title: `${k.program} (${k.tipe_layanan})`,
      subtitle: `${k.kategori_mapel} • Tutor: ${tutorText}`,
      tag: `${k.kode_kelas} • ${k.jenjang_target}`,
      desc:
        fallback?.desc ??
        `Kelas ${k.program} (${k.tipe_layanan}) untuk jenjang ${k.jenjang_target} bersama ${tutorText}.`,
      price,
      priceLabel,
      priceSuffix: "/ bulan",
      features: [
        mapels.length > 0 ? `Mapel: ${mapels.join(", ")}` : `Kategori: ${k.kategori_mapel}`,
        `Tutor: ${tutorText}`,
        `Layanan: ${k.tipe_layanan}`,
      ],
      levels: parseProgramLevels(k.jenjang_target),
      scheduleOptions:
        schedules && schedules.length > 0
          ? schedules
          : fallback?.scheduleOptions ?? ["Senin, Rabu & Jumat (15.30 - 16.30 WITA)"],
      accentColor: fallback?.accentColor ?? guessAccentColor(k.program),
      highlight: k.program.toLowerCase().includes("coding") ? "PROGRAM UNGGULAN" : undefined,
    };
  });
}

export async function dbGetEnrollments(parentEmail?: string): Promise<ParentEnrollment[]> {
  if (!isDatabaseConfigured()) return [];

  const rows = await dbQuery<{
    enrollment_id: string;
    student_code: string;
    kode_kelas: string;
    tgl_masuk: string;
    status: string;
    status_diimputasi: boolean;
    jadwal_pilihan: string | null;
    catatan_admin: string | null;
    nama_siswa: string;
    jenjang: string;
    tingkat_kelas: number | null;
    kelas_label: string;
    tgl_lahir: string | null;
    asal_sekolah: string | null;
    catatan_siswa: string | null;
    orang_tua_id: string;
    nama_ortu: string;
    email_ortu: string;
    no_wa: string | null;
    alamat: string | null;
    hubungan_wali: string | null;
    program: string | null;
    tutor_utama: string | null;
    payment_id: string | null;
    pay_metode: string | null;
    pay_nominal: number | null;
    pay_bukti_url: string | null;
    pay_bukti_nama: string | null;
    pay_catatan: string | null;
    pay_waktu_kirim: string | null;
  }>(
    `SELECT p.enrollment_id, p.student_code, p.kode_kelas, p.tgl_masuk::text,
            p.status, p.status_diimputasi, p.jadwal_pilihan, p.catatan_admin,
            s.nama_lengkap AS nama_siswa, s.jenjang, s.tingkat_kelas, s.kelas_label,
            s.tgl_lahir::text AS tgl_lahir, s.asal_sekolah, s.catatan AS catatan_siswa,
            o.orang_tua_id, o.nama_lengkap AS nama_ortu, o.email AS email_ortu,
            o.no_wa, o.alamat, o.hubungan_wali,
            k.program, tu.nama_tutor AS tutor_utama,
            pay.payment_id, pay.metode AS pay_metode, pay.nominal AS pay_nominal,
            pay.bukti_url AS pay_bukti_url, pay.bukti_nama_file AS pay_bukti_nama,
            pay.catatan AS pay_catatan, pay.waktu_kirim::text AS pay_waktu_kirim
     FROM public.pendaftaran p
     JOIN public.siswa s ON s.student_code = p.student_code
     JOIN public.orang_tua o ON o.orang_tua_id = s.orang_tua_id
     LEFT JOIN public.kelas k ON k.kode_kelas = p.kode_kelas
     LEFT JOIN public.tutor tu ON tu.tutor_id = k.tutor_utama_id
     LEFT JOIN public.pembayaran pay ON pay.enrollment_id = p.enrollment_id
     ${parentEmail ? "WHERE LOWER(o.email) = LOWER($1)" : ""}
     ORDER BY p.tgl_masuk DESC, p.enrollment_id DESC`,
    parentEmail ? [parentEmail.trim()] : []
  );

  return rows.map((r) => {
    const matchedProgram = BIMBEL_PROGRAMS.find(
      (p) =>
        p.id === r.kode_kelas ||
        (r.program && p.title.toLowerCase() === r.program.toLowerCase())
    );
    const fee = r.pay_nominal ?? matchedProgram?.price ?? 200000;
    const method =
      r.pay_metode === "qris" || r.pay_metode === "cash" ? r.pay_metode : "transfer";
    return {
      id: r.enrollment_id,
      parentEmail: r.email_ortu,
      programId: matchedProgram?.id ?? r.kode_kelas,
      programTitle: r.program || matchedProgram?.title || r.kode_kelas,
      programTag: matchedProgram?.tag ?? r.jenjang,
      teacherName: r.tutor_utama ?? undefined,
      selectedSchedule:
        r.jadwal_pilihan ||
        matchedProgram?.scheduleOptions[0] ||
        "Senin, Rabu & Jumat (15.30 - 16.30 WITA)",
      adminNote: r.catatan_admin ?? undefined,
      student: {
        fullName: r.nama_siswa,
        level: mapDbJenjangToApp(r.jenjang),
        schoolGrade: r.tingkat_kelas ? `Kelas ${r.tingkat_kelas}` : r.kelas_label,
        birthDate: r.tgl_lahir ?? "",
        schoolName: r.asal_sekolah || r.kelas_label,
        notes: r.catatan_siswa ?? undefined,
      },
      guardian: {
        fullName: r.nama_ortu,
        relationship:
          r.hubungan_wali === "Ayah" || r.hubungan_wali === "Ibu"
            ? r.hubungan_wali
            : "Wali",
        phone: r.no_wa ?? "",
        email: r.email_ortu,
        address: r.alamat ?? "",
      },
      payment: {
        id: r.payment_id || `pay-${r.enrollment_id}`,
        method,
        amount: fee,
        proofDataUrl: r.pay_bukti_url ?? "",
        proofFileName: r.pay_bukti_nama ?? "",
        notes: r.pay_catatan ?? undefined,
        submittedAt: r.pay_waktu_kirim
          ? new Date(r.pay_waktu_kirim).toISOString()
          : new Date(r.tgl_masuk).toISOString(),
      },
      status: mapDbEnrollmentStatusToApp(r.status, r.status_diimputasi),
      createdAt: new Date(r.tgl_masuk).toISOString(),
      approvedAt:
        r.status === "aktif" && !r.status_diimputasi
          ? new Date(r.tgl_masuk).toISOString()
          : undefined,
    };
  });
}

export async function dbCreateEnrollment(enrollment: ParentEnrollment): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const pool = getDbPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const emailLower = enrollment.parentEmail.trim().toLowerCase();
    const otId = `OT-${Date.now().toString(36).toUpperCase()}`;
    await client.query(
      `INSERT INTO public.orang_tua (orang_tua_id, nama_lengkap, email, no_wa, alamat, hubungan_wali, sumber_data)
       VALUES ($1, $2, $3, $4, $5, $6, 'asli')
       ON CONFLICT (email) DO UPDATE SET
         nama_lengkap = EXCLUDED.nama_lengkap,
         no_wa = COALESCE(NULLIF(EXCLUDED.no_wa, ''), public.orang_tua.no_wa),
         alamat = COALESCE(NULLIF(EXCLUDED.alamat, ''), public.orang_tua.alamat),
         hubungan_wali = COALESCE(NULLIF(EXCLUDED.hubungan_wali, ''), public.orang_tua.hubungan_wali)`,
      [
        otId,
        enrollment.guardian.fullName || "Orang Tua",
        emailLower,
        enrollment.guardian.phone || null,
        enrollment.guardian.address || null,
        enrollment.guardian.relationship || "Wali",
      ]
    );

    const otRes = await client.query<{ orang_tua_id: string }>(
      `SELECT orang_tua_id FROM public.orang_tua WHERE LOWER(email) = LOWER($1) LIMIT 1`,
      [emailLower]
    );
    const resolvedOtId = otRes.rows[0]?.orang_tua_id ?? otId;

    const studentCode = `SIS-${Date.now().toString(36).toUpperCase()}`;
    const dbJenjang = mapAppJenjangToDb(enrollment.student.level);
    const gradeNumMatch = enrollment.student.schoolGrade.match(/\d+/);
    const rawGrade = gradeNumMatch ? Number(gradeNumMatch[0]) : null;
    const tingkatKelas = dbJenjang === "TK/PAUD" ? null : rawGrade;
    const tglMasuk = (enrollment.createdAt || new Date().toISOString()).slice(0, 10);
    const birthDateVal = /^\d{4}-\d{2}-\d{2}$/.test(enrollment.student.birthDate ?? "")
      ? enrollment.student.birthDate
      : null;

    await client.query(
      `INSERT INTO public.siswa (
         student_code, nama_lengkap, jenjang, tingkat_kelas, kelas_label,
         orang_tua_id, tgl_pertama_masuk, status_siswa, jenjang_sumber, profil_sumber, sumber_data,
         tgl_lahir, asal_sekolah, catatan
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'aktif', 'web', 'web', 'asli', $8::date, $9, $10)`,
      [
        studentCode,
        enrollment.student.fullName,
        dbJenjang,
        tingkatKelas,
        enrollment.student.schoolGrade || enrollment.student.level,
        resolvedOtId,
        tglMasuk,
        birthDateVal,
        enrollment.student.schoolName || null,
        enrollment.student.notes || null,
      ]
    );

    const kelasRes = await client.query<{ kode_kelas: string }>(
      `SELECT kode_kelas FROM public.kelas
       WHERE kode_kelas = $1 OR LOWER(program) = LOWER($2)
       LIMIT 1`,
      [inferClassCodeFromProgram(enrollment.programId), enrollment.programTitle]
    );

    let kodeKelas = kelasRes.rows[0]?.kode_kelas;
    if (!kodeKelas) {
      const anyKelas = await client.query<{ kode_kelas: string }>(
        `SELECT kode_kelas FROM public.kelas LIMIT 1`
      );
      kodeKelas = anyKelas.rows[0]?.kode_kelas;
    }

    if (kodeKelas) {
      const statusMapped = mapAppEnrollmentStatusToDb(enrollment.status);
      const bulanBerhenti = statusMapped.status === "berhenti" ? tglMasuk : null;
      await client.query(
        `INSERT INTO public.pendaftaran (
           enrollment_id, student_code, kode_kelas, tgl_masuk, tgl_masuk_sumber,
           status, status_diimputasi, bulan_berhenti, sumber_data, jadwal_pilihan, catatan_admin
         ) VALUES ($1, $2, $3, $4, 'web', $5, $6, $7::date, 'asli', $8, $9)
         ON CONFLICT (enrollment_id) DO NOTHING`,
        [
          enrollment.id,
          studentCode,
          kodeKelas,
          tglMasuk,
          statusMapped.status,
          statusMapped.status_diimputasi,
          bulanBerhenti,
          enrollment.selectedSchedule || null,
          enrollment.adminNote || null,
        ]
      );

      const payStatus =
        enrollment.status === "rejected"
          ? "rejected"
          : enrollment.status === "approved"
            ? "verified"
            : "pending";
      const paymentId = enrollment.payment?.id || `pay-${enrollment.id}`;
      await client.query(
        `INSERT INTO public.pembayaran (
           payment_id, enrollment_id, metode, nominal, bukti_url, bukti_nama_file, catatan, status, waktu_kirim
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::timestamptz)
         ON CONFLICT (enrollment_id) DO UPDATE SET
           metode = EXCLUDED.metode,
           nominal = EXCLUDED.nominal,
           bukti_url = EXCLUDED.bukti_url,
           bukti_nama_file = EXCLUDED.bukti_nama_file,
           catatan = EXCLUDED.catatan,
           status = EXCLUDED.status,
           updated_at = now()`,
        [
          paymentId,
          enrollment.id,
          enrollment.payment?.method || "transfer",
          Math.round(enrollment.payment?.amount || 0),
          enrollment.payment?.proofDataUrl || null,
          enrollment.payment?.proofFileName || null,
          enrollment.payment?.notes || null,
          payStatus,
          enrollment.payment?.submittedAt || new Date().toISOString(),
        ]
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbUpdateEnrollmentStatus(
  enrollmentId: string,
  status: ApprovalStatus,
  adminNote?: string
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const mapped = mapAppEnrollmentStatusToDb(status);
  const pool = getDbPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `UPDATE public.pendaftaran
       SET status = $1,
           status_diimputasi = $2,
           bulan_berhenti = CASE WHEN $1 = 'berhenti' THEN CURRENT_DATE ELSE NULL END,
           catatan_admin = CASE WHEN $3::text IS NOT NULL THEN $3::text ELSE catatan_admin END
       WHERE enrollment_id = $4`,
      [mapped.status, mapped.status_diimputasi, adminNote ?? null, enrollmentId]
    );
    const payStatus =
      status === "rejected" ? "rejected" : status === "approved" ? "verified" : "pending";
    await client.query(
      `UPDATE public.pembayaran
       SET status = $1, updated_at = now()
       WHERE enrollment_id = $2`,
      [payStatus, enrollmentId]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbResubmitPayment(
  enrollmentId: string,
  proofDataUrl: string,
  proofFileName: string,
  notes?: string
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const pool = getDbPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `UPDATE public.pendaftaran
       SET status = 'aktif',
           status_diimputasi = true,
           bulan_berhenti = NULL,
           catatan_admin = NULL
       WHERE enrollment_id = $1`,
      [enrollmentId]
    );
    await client.query(
      `INSERT INTO public.pembayaran (
         payment_id, enrollment_id, metode, nominal, bukti_url, bukti_nama_file, catatan, status, waktu_kirim, updated_at
       ) VALUES ($1, $2, 'transfer', 0, $3, $4, $5, 'pending', now(), now())
       ON CONFLICT (enrollment_id) DO UPDATE SET
         bukti_url = EXCLUDED.bukti_url,
         bukti_nama_file = EXCLUDED.bukti_nama_file,
         catatan = COALESCE(NULLIF(EXCLUDED.catatan, ''), public.pembayaran.catatan),
         status = 'pending',
         waktu_kirim = now(),
         updated_at = now()`,
      [`pay-${enrollmentId}`, enrollmentId, proofDataUrl, proofFileName, notes ?? null]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbUpdateProfile(
  parentEmail: string,
  previousStudentName: string,
  student: StudentProfile,
  guardian: GuardianProfile
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const pool = getDbPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      `UPDATE public.orang_tua
       SET nama_lengkap = $1,
           no_wa = COALESCE(NULLIF($2, ''), no_wa),
           alamat = COALESCE(NULLIF($3, ''), alamat),
           hubungan_wali = COALESCE(NULLIF($4, ''), hubungan_wali)
       WHERE LOWER(email) = LOWER($5)`,
      [
        guardian.fullName.trim(),
        guardian.phone || "",
        guardian.address || "",
        guardian.relationship || "",
        parentEmail.trim(),
      ]
    );

    await client.query(
      `UPDATE public.users
       SET nama_lengkap = $1
       WHERE LOWER(email) = LOWER($2) AND role = 'orang_tua'`,
      [guardian.fullName.trim(), parentEmail.trim()]
    );

    const dbJenjang = mapAppJenjangToDb(student.level);
    const gradeNumMatch = student.schoolGrade.match(/\d+/);
    const rawGrade = gradeNumMatch ? Number(gradeNumMatch[0]) : null;
    const tingkatKelas = dbJenjang === "TK/PAUD" ? null : rawGrade;
    const birthDateVal = /^\d{4}-\d{2}-\d{2}$/.test(student.birthDate ?? "")
      ? student.birthDate
      : null;

    await client.query(
      `UPDATE public.siswa s
       SET nama_lengkap = $1,
           jenjang = $2,
           tingkat_kelas = $3,
           kelas_label = $4,
           tgl_lahir = COALESCE($5::date, s.tgl_lahir),
           asal_sekolah = COALESCE(NULLIF($6, ''), s.asal_sekolah),
           catatan = COALESCE(NULLIF($7, ''), s.catatan)
       FROM public.orang_tua o
       WHERE s.orang_tua_id = o.orang_tua_id
         AND LOWER(o.email) = LOWER($8)
         AND LOWER(s.nama_lengkap) = LOWER($9)`,
      [
        student.fullName,
        dbJenjang,
        tingkatKelas,
        student.schoolGrade || student.level,
        birthDateVal,
        student.schoolName || "",
        student.notes || "",
        parentEmail.trim(),
        previousStudentName.trim(),
      ]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbDeleteEnrollment(enrollmentId: string): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await dbQuery(`DELETE FROM public.pendaftaran WHERE enrollment_id = $1`, [enrollmentId]);
}

export async function dbGetAttendance(enrollmentId?: string): Promise<AttendanceRecord[]> {
  if (!isDatabaseConfigured()) return [];

  const rows = await dbQuery<{
    presensi_id: number;
    sesi_id: string;
    enrollment_id: string;
    program: string | null;
    tanggal: string;
    jam_mulai: string;
    jam_selesai: string;
    materi: string;
    status_kehadiran: DbAttendanceStatus;
    catatan_guru: string;
    foto_url: string | null;
    nama_tutor: string | null;
  }>(
    `SELECT pr.presensi_id, pr.sesi_id, pd.enrollment_id, k.program,
            se.tanggal::text, se.jam_mulai::text, se.jam_selesai::text,
            pr.materi, pr.status_kehadiran, pr.catatan_guru, pr.foto_url,
            t.nama_tutor
     FROM public.presensi pr
     JOIN public.sesi se ON se.sesi_id = pr.sesi_id
     JOIN public.pendaftaran pd ON pd.student_code = pr.student_code AND pd.kode_kelas = se.kode_kelas
     LEFT JOIN public.kelas k ON k.kode_kelas = se.kode_kelas
     LEFT JOIN public.tutor t ON t.tutor_id = se.tutor_id
     ${enrollmentId ? "WHERE pd.enrollment_id = $1" : ""}
     ORDER BY se.tanggal DESC, pr.presensi_id DESC
     LIMIT 400`,
    enrollmentId ? [enrollmentId] : []
  );

  // Nomor pertemuan dihitung per pendaftaran, urut dari tanggal sesi paling awal.
  const meetingNumberById = new Map<number, number>();
  const perEnrollment = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = perEnrollment.get(row.enrollment_id) ?? [];
    list.push(row);
    perEnrollment.set(row.enrollment_id, list);
  }
  for (const list of perEnrollment.values()) {
    [...list]
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.presensi_id - b.presensi_id)
      .forEach((row, i) => meetingNumberById.set(row.presensi_id, i + 1));
  }

  return rows.map((r) => ({
    id: `db-att-${r.presensi_id}`,
    enrollmentId: r.enrollment_id,
    meetingNumber: meetingNumberById.get(r.presensi_id) ?? 1,
    className: r.program || "Kelas Bimbel",
    sessionDate: r.tanggal,
    startTime: r.jam_mulai.slice(0, 5),
    endTime: r.jam_selesai.slice(0, 5),
    topic: r.materi,
    status: mapDbAttendanceToApp(r.status_kehadiran),
    note: r.catatan_guru || undefined,
    photoUrl: r.foto_url || undefined,
  }));
}

export async function dbUpsertAttendance(records: AttendanceRecord[]): Promise<void> {
  if (!isDatabaseConfigured() || records.length === 0) return;
  const pool = getDbPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    for (const rec of records) {
      const pRes = await client.query<{ student_code: string; kode_kelas: string }>(
        `SELECT student_code, kode_kelas FROM public.pendaftaran WHERE enrollment_id = $1 LIMIT 1`,
        [rec.enrollmentId]
      );
      const pendaftaran = pRes.rows[0];
      if (!pendaftaran) continue;

      const kelasRes = await client.query<{ tutor_utama_id: string }>(
        `SELECT tutor_utama_id FROM public.kelas WHERE kode_kelas = $1 LIMIT 1`,
        [pendaftaran.kode_kelas]
      );
      const tutorId = kelasRes.rows[0]?.tutor_utama_id;
      if (!tutorId) continue;

      const mapelRes = await client.query<{ kode_mapel: string }>(
        `SELECT kode_mapel FROM public.kelas_mapel WHERE kode_kelas = $1 LIMIT 1`,
        [pendaftaran.kode_kelas]
      );
      const anyMapelRes =
        mapelRes.rows[0] ??
        (await client.query<{ kode_mapel: string }>(`SELECT kode_mapel FROM public.mapel LIMIT 1`))
          .rows[0];
      if (!anyMapelRes) continue;

      const defaultSesiId = `SES-${pendaftaran.kode_kelas}-${rec.sessionDate}-M${rec.meetingNumber}`;
      const sesiRes = await client.query<{ sesi_id: string }>(
        `INSERT INTO public.sesi (
           sesi_id, kode_kelas, tanggal, jam_mulai, jam_selesai, tutor_id, jenis_sesi, sumber_data
         ) VALUES ($1, $2, $3::date, $4, $5, $6, 'reguler', 'asli')
         ON CONFLICT (kode_kelas, tanggal) DO UPDATE SET
           jam_mulai = COALESCE(EXCLUDED.jam_mulai, public.sesi.jam_mulai),
           jam_selesai = COALESCE(EXCLUDED.jam_selesai, public.sesi.jam_selesai)
         RETURNING sesi_id`,
        [
          defaultSesiId,
          pendaftaran.kode_kelas,
          rec.sessionDate,
          rec.startTime || "15:30",
          rec.endTime || "16:30",
          tutorId,
        ]
      );
      const resolvedSesiId = sesiRes.rows[0]?.sesi_id ?? defaultSesiId;
      const dbStatus = mapAppAttendanceToDb(rec.status);
      const nilaiVal = dbStatus === "hadir" ? 5 : null;

      await client.query(
        `INSERT INTO public.presensi (
           sesi_id, student_code, kode_mapel, materi, status_kehadiran, nilai, catatan_guru, foto_url, status_diimputasi, sumber_data
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, false, 'asli')
         ON CONFLICT (sesi_id, student_code) DO UPDATE SET
           kode_mapel = EXCLUDED.kode_mapel,
           materi = EXCLUDED.materi,
           status_kehadiran = EXCLUDED.status_kehadiran,
           nilai = EXCLUDED.nilai,
           catatan_guru = EXCLUDED.catatan_guru,
           foto_url = COALESCE(EXCLUDED.foto_url, public.presensi.foto_url)`,
        [
          resolvedSesiId,
          pendaftaran.student_code,
          anyMapelRes.kode_mapel,
          rec.topic || `Pertemuan ${rec.meetingNumber}`,
          dbStatus,
          nilaiVal,
          rec.note || "",
          rec.photoUrl || null,
        ]
      );
    }
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbGetTeacherAttendance(): Promise<TeacherAttendanceRecord[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await dbQuery<{
    sesi_id: string;
    kode_kelas: string;
    tanggal: string;
    program: string | null;
    email: string | null;
  }>(
    `SELECT s.sesi_id, s.kode_kelas, s.tanggal::text, k.program, u.email
     FROM public.sesi s
     LEFT JOIN public.kelas k ON k.kode_kelas = s.kode_kelas
     LEFT JOIN public.users u ON u.tutor_id = s.tutor_id
     ORDER BY s.tanggal DESC`
  );

  return rows.map((r, idx) => ({
    id: r.sesi_id,
    teacherEmail: r.email || "",
    classKey: r.kode_kelas,
    programTitle: r.program || r.kode_kelas,
    meetingNumber: idx + 1,
    sessionDate: r.tanggal,
    status: "hadir",
  }));
}

export async function dbUpsertTeacherAttendance(record: TeacherAttendanceRecord): Promise<void> {
  if (!isDatabaseConfigured()) return;
  const userRes = await dbQuery<{ tutor_id: string | null }>(
    `SELECT tutor_id FROM public.users WHERE LOWER(email) = LOWER($1) LIMIT 1`,
    [record.teacherEmail]
  );
  const fallbackTutor =
    userRes[0]?.tutor_id ??
    (await dbQuery<{ tutor_id: string }>(`SELECT tutor_id FROM public.tutor LIMIT 1`))[0]?.tutor_id;
  if (!fallbackTutor) return;

  const kelasRes = await dbQuery<{ kode_kelas: string }>(
    `SELECT kode_kelas FROM public.kelas WHERE kode_kelas = $1 OR LOWER(program) = LOWER($2) LIMIT 1`,
    [record.classKey, record.programTitle]
  );
  const kodeKelas =
    kelasRes[0]?.kode_kelas ??
    (await dbQuery<{ kode_kelas: string }>(`SELECT kode_kelas FROM public.kelas LIMIT 1`))[0]
      ?.kode_kelas;
  if (!kodeKelas) return;

  await dbQuery(
    `INSERT INTO public.sesi (
       sesi_id, kode_kelas, tanggal, jam_mulai, jam_selesai, tutor_id, jenis_sesi, sumber_data
     ) VALUES ($1, $2, $3::date, '15:30', '16:30', $4, 'reguler', 'asli')
     ON CONFLICT (kode_kelas, tanggal) DO UPDATE SET
       tutor_id = EXCLUDED.tutor_id`,
    [record.id, kodeKelas, record.sessionDate, fallbackTutor]
  );
}

export interface DbClassDetail {
  kode_kelas: string;
  program: string;
  tipe_layanan: string;
  kategori_mapel: string;
  jenjang_target: string;
  tutor_utama: string;
  tutor_pendamping: string | null;
  spesialisasi: string | null;
  mapel_list: string[];
  jadwal_list: string[];
  active_students: number;
}

export interface DbClassMonthlyRecap {
  kode_kelas: string;
  program: string;
  tipe_layanan: string;
  bulan: string;
  total_presensi: number;
  hadir: number;
  sakit: number;
  izin: number;
  alpha: number;
  persen_hadir: number;
}

export interface DbStudentRecap {
  student_code: string;
  nama_lengkap: string;
  orang_tua_id: string;
  nama_orang_tua: string;
  email_orang_tua: string;
  no_wa?: string;
  alamat?: string;
  jenjang: string;
  tingkat_kelas: number | null;
  kelas_label: string;
  tgl_pertama_masuk: string;
  tgl_lahir?: string;
  asal_sekolah?: string;
  status_siswa: string;
  kode_kelas: string;
  program: string;
  status: string;
  total_presensi: number;
  hadir: number;
  alpha: number;
  persen_hadir: number;
  rata_nilai: number | null;
}

export async function dbGetClassesWithDetails(): Promise<DbClassDetail[]> {
  if (!isDatabaseConfigured()) return [];

  const [kelasRows, jadwalRows, mapelRows, countRows] = await Promise.all([
    dbQuery<{
      kode_kelas: string;
      program: string;
      tipe_layanan: string;
      kategori_mapel: string;
      jenjang_target: string;
      tutor_utama: string | null;
      tutor_pendamping: string | null;
      spesialisasi: string | null;
    }>(
      `SELECT k.kode_kelas, k.program, k.tipe_layanan, k.kategori_mapel, k.jenjang_target,
              t1.nama_tutor AS tutor_utama, t2.nama_tutor AS tutor_pendamping,
              t1.spesialisasi
       FROM public.kelas k
       LEFT JOIN public.tutor t1 ON t1.tutor_id = k.tutor_utama_id
       LEFT JOIN public.tutor t2 ON t2.tutor_id = k.tutor_pendamping_id
       ORDER BY k.kode_kelas ASC`
    ),
    dbQuery<{
      kode_kelas: string;
      hari: string;
      jam_mulai: string;
      jam_selesai: string;
      jenis_jadwal: string;
      status_jadwal: string;
    }>(
      `SELECT kode_kelas, hari, jam_mulai::text, jam_selesai::text, jenis_jadwal, status_jadwal
       FROM public.jadwal
       ORDER BY jadwal_id ASC`
    ),
    dbQuery<{
      kode_kelas: string;
      nama_mapel: string;
    }>(
      `SELECT km.kode_kelas, m.nama_mapel
       FROM public.kelas_mapel km
       JOIN public.mapel m ON m.kode_mapel = km.kode_mapel
       ORDER BY km.kode_kelas ASC, m.kode_mapel ASC`
    ),
    dbQuery<{
      kode_kelas: string;
      cnt: string;
    }>(
      `SELECT kode_kelas, COUNT(*)::text AS cnt
       FROM public.pendaftaran
       WHERE status = 'aktif'
       GROUP BY kode_kelas`
    ),
  ]);

  const jadwalMap = new Map<string, string[]>();
  for (const j of jadwalRows) {
    if (j.jenis_jadwal === "alternatif") continue;
    const label = `${j.hari} (${j.jam_mulai.slice(0, 5)} - ${j.jam_selesai.slice(0, 5)} WITA)`;
    const list = jadwalMap.get(j.kode_kelas) ?? [];
    if (!list.includes(label)) list.push(label);
    jadwalMap.set(j.kode_kelas, list);
  }

  const mapelMap = new Map<string, string[]>();
  for (const m of mapelRows) {
    const list = mapelMap.get(m.kode_kelas) ?? [];
    if (!list.includes(m.nama_mapel)) list.push(m.nama_mapel);
    mapelMap.set(m.kode_kelas, list);
  }

  const countMap = new Map<string, number>();
  for (const c of countRows) {
    countMap.set(c.kode_kelas, Number(c.cnt) || 0);
  }

  return kelasRows.map((k) => ({
    kode_kelas: k.kode_kelas,
    program: k.program,
    tipe_layanan: k.tipe_layanan,
    kategori_mapel: k.kategori_mapel,
    jenjang_target: k.jenjang_target,
    tutor_utama: k.tutor_utama || "Tutor NextGen",
    tutor_pendamping: k.tutor_pendamping,
    spesialisasi: k.spesialisasi,
    mapel_list: mapelMap.get(k.kode_kelas) ?? [],
    jadwal_list: jadwalMap.get(k.kode_kelas) ?? [],
    active_students: countMap.get(k.kode_kelas) ?? 0,
  }));
}

export async function dbGetClassMonthlyRecap(): Promise<DbClassMonthlyRecap[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await dbQuery<{
    kode_kelas: string;
    program: string;
    tipe_layanan: string;
    bulan: string;
    total_presensi: string | number;
    hadir: string | number;
    sakit: string | number;
    izin: string | number;
    alpha: string | number;
    persen_hadir: string | number;
  }>(
    `SELECT kode_kelas, program, tipe_layanan, bulan::text,
            total_presensi, hadir, sakit, izin, alpha, persen_hadir
     FROM public.vw_rekap_kehadiran_kelas_bulan
     ORDER BY bulan DESC, kode_kelas ASC`
  );

  return rows.map((r) => ({
    kode_kelas: r.kode_kelas,
    program: r.program,
    tipe_layanan: r.tipe_layanan,
    bulan: r.bulan,
    total_presensi: Number(r.total_presensi) || 0,
    hadir: Number(r.hadir) || 0,
    sakit: Number(r.sakit) || 0,
    izin: Number(r.izin) || 0,
    alpha: Number(r.alpha) || 0,
    persen_hadir: Number(r.persen_hadir) || 0,
  }));
}

export async function dbGetStudentAttendanceRecap(): Promise<DbStudentRecap[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await dbQuery<{
    student_code: string;
    nama_lengkap: string;
    orang_tua_id: string;
    nama_orang_tua: string | null;
    email_orang_tua: string | null;
    no_wa: string | null;
    alamat: string | null;
    jenjang: string | null;
    tingkat_kelas: number | null;
    kelas_label: string | null;
    tgl_pertama_masuk: string | null;
    tgl_lahir: string | null;
    asal_sekolah: string | null;
    status_siswa: string | null;
    kode_kelas: string;
    program: string | null;
    status: string;
    total_presensi: string | number;
    hadir: string | number;
    alpha: string | number;
    persen_hadir: string | number;
    rata_nilai: string | number | null;
  }>(
    `SELECT s.student_code, s.nama_lengkap, s.orang_tua_id,
            o.nama_lengkap AS nama_orang_tua, o.email AS email_orang_tua,
            o.no_wa, o.alamat,
            s.jenjang, s.tingkat_kelas, s.kelas_label,
            s.tgl_pertama_masuk::text AS tgl_pertama_masuk,
            s.tgl_lahir::text AS tgl_lahir,
            s.asal_sekolah,
            s.status_siswa,
            COALESCE(v.kode_kelas, p.kode_kelas, '') AS kode_kelas,
            k.program,
            COALESCE(v.status, p.status, s.status_siswa) AS status,
            COALESCE(v.total_presensi, 0) AS total_presensi,
            COALESCE(v.hadir, 0) AS hadir,
            COALESCE(v.alpha, 0) AS alpha,
            COALESCE(v.persen_hadir, 0) AS persen_hadir,
            v.rata_nilai
     FROM public.siswa s
     LEFT JOIN public.orang_tua o ON o.orang_tua_id = s.orang_tua_id
     LEFT JOIN public.pendaftaran p ON p.student_code = s.student_code
     LEFT JOIN public.vw_rekap_kehadiran_siswa v
       ON v.student_code = s.student_code AND v.kode_kelas = p.kode_kelas
     LEFT JOIN public.kelas k ON k.kode_kelas = COALESCE(v.kode_kelas, p.kode_kelas)
     ORDER BY s.student_code ASC`
  );

  return rows.map((r) => ({
    student_code: r.student_code,
    nama_lengkap: r.nama_lengkap,
    orang_tua_id: r.orang_tua_id,
    nama_orang_tua: r.nama_orang_tua || "-",
    email_orang_tua: r.email_orang_tua || "",
    no_wa: r.no_wa || "",
    alamat: r.alamat || "",
    jenjang: r.jenjang || "-",
    tingkat_kelas: r.tingkat_kelas !== null && r.tingkat_kelas !== undefined ? Number(r.tingkat_kelas) : null,
    kelas_label: r.kelas_label || "-",
    tgl_pertama_masuk: r.tgl_pertama_masuk || "",
    tgl_lahir: r.tgl_lahir || "",
    asal_sekolah: r.asal_sekolah || "",
    status_siswa: r.status_siswa || "aktif",
    kode_kelas: r.kode_kelas,
    program: r.program || r.kode_kelas,
    status: r.status,
    total_presensi: Number(r.total_presensi) || 0,
    hadir: Number(r.hadir) || 0,
    alpha: Number(r.alpha) || 0,
    persen_hadir: Number(r.persen_hadir) || 0,
    rata_nilai: r.rata_nilai !== null ? Number(r.rata_nilai) : null,
  }));
}

export interface DbUpdateSiswaInput {
  student_code: string;
  nama_lengkap: string;
  nama_orang_tua?: string;
  kode_kelas?: string;
  jenjang: "TK/PAUD" | "SD" | "SMP" | "SMA";
  tingkat_kelas: number | null;
  kelas_label: string;
  tgl_pertama_masuk: string;
  tgl_lahir?: string;
  status_siswa: "aktif" | "berhenti" | "selesai_modul";
}

export async function dbUpdateSiswa(input: DbUpdateSiswaInput): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  const pool = getDbPool();
  const client = await pool.connect();
  const code = input.student_code.trim();
  const birthDateVal = /^\d{4}-\d{2}-\d{2}$/.test(input.tgl_lahir ?? "")
    ? input.tgl_lahir
    : null;

  try {
    await client.query("BEGIN");

    const stuRes = await client.query<{ student_code: string; orang_tua_id: string }>(
      `UPDATE public.siswa
       SET nama_lengkap = $1,
           jenjang = $2,
           tingkat_kelas = $3,
           kelas_label = $4,
           tgl_pertama_masuk = $5::date,
           status_siswa = $6,
           tgl_lahir = COALESCE($7::date, tgl_lahir)
       WHERE student_code = $8
       RETURNING student_code, orang_tua_id`,
      [
        input.nama_lengkap.trim(),
        input.jenjang,
        input.jenjang === "TK/PAUD" ? null : input.tingkat_kelas,
        input.kelas_label.trim(),
        input.tgl_pertama_masuk,
        input.status_siswa,
        birthDateVal,
        code,
      ]
    );

    if (stuRes.rows.length === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    const orangTuaId = stuRes.rows[0].orang_tua_id;
    const waliName = (input.nama_orang_tua ?? "").trim();
    if (waliName && orangTuaId) {
      await client.query(
        `UPDATE public.orang_tua SET nama_lengkap = $1 WHERE orang_tua_id = $2`,
        [waliName, orangTuaId]
      );
      await client.query(
        `UPDATE public.users SET nama_lengkap = $1 WHERE orang_tua_id = $2`,
        [waliName, orangTuaId]
      );
    }

    const nextKodeKelas = (input.kode_kelas ?? "").trim();
    if (nextKodeKelas) {
      const existingEnr = await client.query<{ enrollment_id: string }>(
        `SELECT enrollment_id
         FROM public.pendaftaran
         WHERE student_code = $1
         ORDER BY tgl_masuk DESC
         LIMIT 1`,
        [code]
      );
      if (existingEnr.rows[0]?.enrollment_id) {
        await client.query(
          `UPDATE public.pendaftaran SET kode_kelas = $1 WHERE enrollment_id = $2`,
          [nextKodeKelas, existingEnr.rows[0].enrollment_id]
        );
      } else {
        const newEnrId = `ENR-${code}-${Date.now().toString().slice(-5)}`;
        await client.query(
          `INSERT INTO public.pendaftaran (
             enrollment_id, student_code, kode_kelas, tgl_masuk,
             tgl_masuk_sumber, status, status_diimputasi, sumber_data
           ) VALUES ($1, $2, $3, $4::date, 'admin_edit', $5, false, 'asli')`,
          [newEnrId, code, nextKodeKelas, input.tgl_pertama_masuk, input.status_siswa]
        );
      }
    }

    await client.query("COMMIT");
    return true;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbDeleteSiswa(studentCode: string): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  const pool = getDbPool();
  const client = await pool.connect();
  const code = studentCode.trim();

  try {
    await client.query("BEGIN");
    await client.query(`DELETE FROM public.presensi WHERE student_code = $1`, [code]);
    await client.query(`DELETE FROM public.pendaftaran WHERE student_code = $1`, [code]);
    const res = await client.query<{ student_code: string }>(
      `DELETE FROM public.siswa WHERE student_code = $1 RETURNING student_code`,
      [code]
    );
    await client.query("COMMIT");
    return res.rows.length > 0;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export interface DbDashboardAnalytics {
  availablePrograms: string[];
  summary: {
    totalStudents: number;
    activeStudents: number;
    totalClasses: number;
    totalSessions: number;
    totalPresensi: number;
    hadir: number;
    sakit: number;
    izin: number;
    alpha: number;
    avgAttendance: number;
    pendingVerifications: number;
  };
  attendanceByProgram: {
    program: string;
    total: number;
    hadir: number;
    rate: number;
  }[];
  statusDistribution: {
    hadir: number;
    izin: number;
    sakit: number;
    alpha: number;
    total: number;
  };
  studentsByJenjang: {
    jenjang: string;
    count: number;
  }[];
  monthlyTrend: {
    month: string;
    total: number;
    hadir: number;
    rate: number;
  }[];
  enrollmentByProgramStatus: {
    program: string;
    aktif: number;
    pending: number;
    selesai_modul: number;
    berhenti: number;
    total: number;
  }[];
}

export async function dbGetDashboardAnalytics(filters?: {
  startDate?: string;
  endDate?: string;
  program?: string;
}): Promise<DbDashboardAnalytics | null> {
  if (!isDatabaseConfigured()) return null;

  const startDate = filters?.startDate?.trim() || null;
  const endDate = filters?.endDate?.trim() || null;
  const program =
    filters?.program && filters.program !== "all" ? filters.program.trim() : null;

  const presensiWhere: string[] = [];
  const presensiParams: unknown[] = [];
  if (startDate) {
    presensiParams.push(startDate);
    presensiWhere.push(`s.tanggal >= $${presensiParams.length}::date`);
  }
  if (endDate) {
    presensiParams.push(endDate);
    presensiWhere.push(`s.tanggal <= $${presensiParams.length}::date`);
  }
  if (program) {
    presensiParams.push(program);
    presensiWhere.push(`k.program = $${presensiParams.length}`);
  }
  const presensiWhereSql =
    presensiWhere.length > 0 ? `WHERE ${presensiWhere.join(" AND ")}` : "";

  const pendWhere: string[] = [];
  const pendParams: unknown[] = [];
  if (startDate) {
    pendParams.push(startDate);
    pendWhere.push(`p.tgl_masuk >= $${pendParams.length}::date`);
  }
  if (endDate) {
    pendParams.push(endDate);
    pendWhere.push(`p.tgl_masuk <= $${pendParams.length}::date`);
  }
  if (program) {
    pendParams.push(program);
    pendWhere.push(`k.program = $${pendParams.length}`);
  }
  const pendWhereSql =
    pendWhere.length > 0 ? `WHERE ${pendWhere.join(" AND ")}` : "";

  const [
    programsRes,
    siswaSummaryRes,
    kelasCountRes,
    sesiCountRes,
    presensiAggRes,
    pendingRes,
    attByProgRes,
    jenjangRes,
    monthlyTrendRes,
    enrollStatusRes,
  ] = await Promise.all([
    dbQuery<{ program: string }>(
      `SELECT DISTINCT program FROM public.kelas ORDER BY program ASC`
    ),
    program
      ? dbQuery<{ total: string; aktif: string }>(
          `SELECT COUNT(DISTINCT s.student_code)::text AS total,
                  COUNT(DISTINCT s.student_code) FILTER (WHERE s.status_siswa = 'aktif')::text AS aktif
           FROM public.siswa s
           JOIN public.pendaftaran p ON p.student_code = s.student_code
           JOIN public.kelas k ON k.kode_kelas = p.kode_kelas
           WHERE k.program = $1`,
          [program]
        )
      : dbQuery<{ total: string; aktif: string }>(
          `SELECT COUNT(*)::text AS total,
                  COUNT(*) FILTER (WHERE status_siswa = 'aktif')::text AS aktif
           FROM public.siswa`
        ),
    program
      ? dbQuery<{ total: string }>(
          `SELECT COUNT(*)::text AS total FROM public.kelas WHERE program = $1`,
          [program]
        )
      : dbQuery<{ total: string }>(`SELECT COUNT(*)::text AS total FROM public.kelas`),
    dbQuery<{ total: string }>(
      `SELECT COUNT(*)::text AS total
       FROM public.sesi s
       JOIN public.kelas k ON k.kode_kelas = s.kode_kelas
       ${presensiWhereSql}`,
      presensiParams
    ),
    dbQuery<{
      total: string;
      hadir: string;
      sakit: string;
      izin: string;
      alpha: string;
    }>(
      `SELECT COUNT(*)::text AS total,
              COUNT(*) FILTER (WHERE pr.status_kehadiran = 'hadir')::text AS hadir,
              COUNT(*) FILTER (WHERE pr.status_kehadiran = 'sakit')::text AS sakit,
              COUNT(*) FILTER (WHERE pr.status_kehadiran = 'izin')::text AS izin,
              COUNT(*) FILTER (WHERE pr.status_kehadiran = 'alpha')::text AS alpha
       FROM public.presensi pr
       JOIN public.sesi s ON s.sesi_id = pr.sesi_id
       JOIN public.kelas k ON k.kode_kelas = s.kode_kelas
       ${presensiWhereSql}`,
      presensiParams
    ),
    dbQuery<{ cnt: string }>(
      `SELECT COUNT(*)::text AS cnt
       FROM public.pendaftaran p
       JOIN public.kelas k ON k.kode_kelas = p.kode_kelas
       ${pendWhere.length > 0 ? `${pendWhereSql} AND` : "WHERE"} p.status = 'aktif' AND p.status_diimputasi = true`,
      pendParams
    ),
    dbQuery<{ program: string; total: string; hadir: string }>(
      `SELECT k.program,
              COUNT(pr.presensi_id)::text AS total,
              COUNT(*) FILTER (WHERE pr.status_kehadiran = 'hadir')::text AS hadir
       FROM public.presensi pr
       JOIN public.sesi s ON s.sesi_id = pr.sesi_id
       JOIN public.kelas k ON k.kode_kelas = s.kode_kelas
       ${presensiWhereSql}
       GROUP BY k.program
       ORDER BY k.program ASC`,
      presensiParams
    ),
    program
      ? dbQuery<{ jenjang: string; cnt: string }>(
          `SELECT s.jenjang, COUNT(DISTINCT s.student_code)::text AS cnt
           FROM public.siswa s
           JOIN public.pendaftaran p ON p.student_code = s.student_code
           JOIN public.kelas k ON k.kode_kelas = p.kode_kelas
           WHERE s.status_siswa = 'aktif' AND p.status = 'aktif' AND k.program = $1
           GROUP BY s.jenjang`,
          [program]
        )
      : dbQuery<{ jenjang: string; cnt: string }>(
          `SELECT jenjang, COUNT(*)::text AS cnt
           FROM public.siswa
           WHERE status_siswa = 'aktif'
           GROUP BY jenjang`
        ),
    dbQuery<{ month: string; total: string; hadir: string }>(
      `SELECT TO_CHAR(DATE_TRUNC('month', s.tanggal), 'YYYY-MM') AS month,
              COUNT(pr.presensi_id)::text AS total,
              COUNT(*) FILTER (WHERE pr.status_kehadiran = 'hadir')::text AS hadir
       FROM public.presensi pr
       JOIN public.sesi s ON s.sesi_id = pr.sesi_id
       JOIN public.kelas k ON k.kode_kelas = s.kode_kelas
       ${presensiWhereSql}
       GROUP BY 1
       HAVING COUNT(pr.presensi_id) > 0
       ORDER BY 1 DESC
       LIMIT 12`,
      presensiParams
    ),
    dbQuery<{
      program: string;
      aktif: string;
      pending: string;
      selesai_modul: string;
      berhenti: string;
    }>(
      `SELECT k.program,
              COUNT(*) FILTER (WHERE p.status = 'aktif' AND NOT p.status_diimputasi)::text AS aktif,
              COUNT(*) FILTER (WHERE p.status = 'aktif' AND p.status_diimputasi)::text AS pending,
              COUNT(*) FILTER (WHERE p.status = 'selesai_modul')::text AS selesai_modul,
              COUNT(*) FILTER (WHERE p.status = 'berhenti')::text AS berhenti
       FROM public.pendaftaran p
       JOIN public.kelas k ON k.kode_kelas = p.kode_kelas
       ${pendWhereSql}
       GROUP BY k.program
       ORDER BY k.program ASC`,
      pendParams
    ),
  ]);

  const totalPresensi = Number(presensiAggRes[0]?.total) || 0;
  const hadir = Number(presensiAggRes[0]?.hadir) || 0;
  const sakit = Number(presensiAggRes[0]?.sakit) || 0;
  const izin = Number(presensiAggRes[0]?.izin) || 0;
  const alpha = Number(presensiAggRes[0]?.alpha) || 0;

  const jenjangOrder = ["TK/PAUD", "SD", "SMP", "SMA"];
  const jenjangMap = new Map(jenjangRes.map((r) => [r.jenjang, Number(r.cnt) || 0]));

  return {
    availablePrograms: programsRes.map((r) => r.program),
    summary: {
      totalStudents: Number(siswaSummaryRes[0]?.total) || 0,
      activeStudents: Number(siswaSummaryRes[0]?.aktif) || 0,
      totalClasses: Number(kelasCountRes[0]?.total) || 0,
      totalSessions: Number(sesiCountRes[0]?.total) || 0,
      totalPresensi,
      hadir,
      sakit,
      izin,
      alpha,
      avgAttendance: totalPresensi > 0 ? Math.round((hadir / totalPresensi) * 100) : 0,
      pendingVerifications: Number(pendingRes[0]?.cnt) || 0,
    },
    attendanceByProgram: attByProgRes.map((r) => {
      const total = Number(r.total) || 0;
      const h = Number(r.hadir) || 0;
      return {
        program: r.program,
        total,
        hadir: h,
        rate: total > 0 ? Math.round((h / total) * 1000) / 10 : 0,
      };
    }),
    statusDistribution: {
      hadir,
      izin,
      sakit,
      alpha,
      total: totalPresensi,
    },
    studentsByJenjang: jenjangOrder.map((j) => ({
      jenjang: j,
      count: jenjangMap.get(j) ?? 0,
    })),
    monthlyTrend: [...monthlyTrendRes]
      .reverse()
      .map((r) => {
        const total = Number(r.total) || 0;
        const h = Number(r.hadir) || 0;
        return {
          month: r.month,
          total,
          hadir: h,
          rate: total > 0 ? Math.round((h / total) * 1000) / 10 : 0,
        };
      }),
    enrollmentByProgramStatus: enrollStatusRes.map((r) => {
      const aktif = Number(r.aktif) || 0;
      const pending = Number(r.pending) || 0;
      const selesai_modul = Number(r.selesai_modul) || 0;
      const berhenti = Number(r.berhenti) || 0;
      return {
        program: r.program,
        aktif,
        pending,
        selesai_modul,
        berhenti,
        total: aktif + pending + selesai_modul + berhenti,
      };
    }),
  };
}

export async function dbGetDashboardSummary() {
  if (!isDatabaseConfigured()) return null;
  const [siswaCount, kelasCount, sesiCount, presensiAgg] = await Promise.all([
    dbQuery<{ total: string; aktif: string }>(
      `SELECT COUNT(*)::text AS total,
              COUNT(*) FILTER (WHERE status_siswa = 'aktif')::text AS aktif
       FROM public.siswa`
    ),
    dbQuery<{ total: string }>(`SELECT COUNT(*)::text AS total FROM public.kelas`),
    dbQuery<{ total: string }>(`SELECT COUNT(*)::text AS total FROM public.sesi`),
    dbQuery<{
      total: string;
      hadir: string;
      sakit: string;
      izin: string;
      alpha: string;
    }>(
      `SELECT COUNT(*)::text AS total,
              COUNT(*) FILTER (WHERE status_kehadiran = 'hadir')::text AS hadir,
              COUNT(*) FILTER (WHERE status_kehadiran = 'sakit')::text AS sakit,
              COUNT(*) FILTER (WHERE status_kehadiran = 'izin')::text AS izin,
              COUNT(*) FILTER (WHERE status_kehadiran = 'alpha')::text AS alpha
       FROM public.presensi`
    ),
  ]);

  const totalPresensi = Number(presensiAgg[0]?.total) || 0;
  const hadir = Number(presensiAgg[0]?.hadir) || 0;

  return {
    totalStudents: Number(siswaCount[0]?.total) || 0,
    activeStudents: Number(siswaCount[0]?.aktif) || 0,
    totalClasses: Number(kelasCount[0]?.total) || 0,
    totalSessions: Number(sesiCount[0]?.total) || 0,
    totalPresensi,
    hadir,
    sakit: Number(presensiAgg[0]?.sakit) || 0,
    izin: Number(presensiAgg[0]?.izin) || 0,
    alpha: Number(presensiAgg[0]?.alpha) || 0,
    avgAttendance: totalPresensi > 0 ? Math.round((hadir / totalPresensi) * 100) : 0,
  };
}

export interface DbMapelItem {
  kode_mapel: string;
  nama_mapel: string;
  kategori_mapel: string;
}

export async function dbGetAllMapel(): Promise<DbMapelItem[]> {
  if (!isDatabaseConfigured()) return [];
  return dbQuery<DbMapelItem>(
    `SELECT kode_mapel, nama_mapel, kategori_mapel
     FROM public.mapel
     ORDER BY kode_mapel ASC`
  );
}

export interface DbCreateClassScheduleInput {
  hari: "Senin" | "Selasa" | "Rabu" | "Kamis" | "Jumat" | "Sabtu";
  jam_mulai: string;
  jam_selesai: string;
}

export interface DbCreateClassInput {
  program: string;
  tipe_layanan: string;
  kategori_mapel?: string;
  jenjang_target: string;
  tutor_name_or_id: string;
  mapels: string[];
  schedules: DbCreateClassScheduleInput[];
}

export async function dbCreateClass(
  input: DbCreateClassInput
): Promise<{ kode_kelas: string }> {
  const pool = getDbPool();
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Generate kode_kelas berikutnya (K01..K10 -> K11, dst.)
    const maxKelasRes = await client.query<{ max_num: number | null }>(
      `SELECT MAX(SUBSTRING(kode_kelas FROM 2)::int) AS max_num
       FROM public.kelas
       WHERE kode_kelas ~ '^K[0-9]+$'`
    );
    const nextKelasNum = (maxKelasRes.rows[0]?.max_num ?? 0) + 1;
    const kodeKelas = `K${String(nextKelasNum).padStart(2, "0")}`;

    // 2. Cari tutor_id berdasarkan tutor_id atau nama_tutor
    const tutorRes = await client.query<{ tutor_id: string }>(
      `SELECT tutor_id
       FROM public.tutor
       WHERE tutor_id = $1 OR LOWER(nama_tutor) = LOWER($1)
       LIMIT 1`,
      [input.tutor_name_or_id.trim()]
    );
    let tutorId = tutorRes.rows[0]?.tutor_id;
    if (!tutorId) {
      const anyTutor = await client.query<{ tutor_id: string }>(
        `SELECT tutor_id FROM public.tutor ORDER BY tutor_id ASC LIMIT 1`
      );
      if (!anyTutor.rows[0]?.tutor_id) {
        throw new Error("Belum ada data tutor di database.");
      }
      tutorId = anyTutor.rows[0].tutor_id;
    }

    // 3. Pastikan semua mapel ada di public.mapel (insert mapel baru jika belum ada)
    const maxMapelRes = await client.query<{ max_num: number | null }>(
      `SELECT MAX(SUBSTRING(kode_mapel FROM 2)::int) AS max_num
       FROM public.mapel
       WHERE kode_mapel ~ '^M[0-9]+$'`
    );
    let nextMapelNum = (maxMapelRes.rows[0]?.max_num ?? 0) + 1;

    const kategoriDefault =
      (input.kategori_mapel ?? "").trim() || input.program.trim();
    const resolvedMapelCodes: string[] = [];

    for (const rawName of input.mapels) {
      const mapelName = rawName.trim();
      if (!mapelName) continue;

      const existingMapel = await client.query<{ kode_mapel: string }>(
        `SELECT kode_mapel
         FROM public.mapel
         WHERE LOWER(nama_mapel) = LOWER($1)
         LIMIT 1`,
        [mapelName]
      );
      if (existingMapel.rows[0]?.kode_mapel) {
        resolvedMapelCodes.push(existingMapel.rows[0].kode_mapel);
      } else {
        const kodeMapel = `M${String(nextMapelNum++).padStart(2, "0")}`;
        await client.query(
          `INSERT INTO public.mapel (kode_mapel, nama_mapel, kategori_mapel)
           VALUES ($1, $2, $3)`,
          [kodeMapel, mapelName, kategoriDefault]
        );
        resolvedMapelCodes.push(kodeMapel);
      }
    }

    // 4. Insert ke public.kelas
    await client.query(
      `INSERT INTO public.kelas (
         kode_kelas, program, tipe_layanan, kategori_mapel,
         jenjang_target, tutor_utama_id, tutor_pendamping_id
       ) VALUES ($1, $2, $3, $4, $5, $6, NULL)`,
      [
        kodeKelas,
        input.program.trim(),
        input.tipe_layanan.trim(),
        kategoriDefault,
        input.jenjang_target.trim(),
        tutorId,
      ]
    );

    // 5. Insert ke public.kelas_mapel
    for (const kodeMapel of Array.from(new Set(resolvedMapelCodes))) {
      await client.query(
        `INSERT INTO public.kelas_mapel (kode_kelas, kode_mapel)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [kodeKelas, kodeMapel]
      );
    }

    // 6. Insert ke public.jadwal & public.sesi
    const todayIso = new Date().toISOString().slice(0, 10);
    for (let i = 0; i < input.schedules.length; i++) {
      const sch = input.schedules[i];
      await client.query(
        `INSERT INTO public.jadwal (
           kode_kelas, hari, jam_mulai, jam_selesai,
           jenis_jadwal, status_jadwal, sumber_jadwal, catatan
         ) VALUES ($1, $2, $3::time, $4::time, 'utama', 'terkonfirmasi', 'Admin Web', 'Ditambahkan melalui menu Kelas & Program')`,
        [kodeKelas, sch.hari, sch.jam_mulai, sch.jam_selesai]
      );

      const sesiId = `SES-${kodeKelas}-${i + 1}-${Date.now().toString().slice(-6)}`;
      await client.query(
        `INSERT INTO public.sesi (
           sesi_id, kode_kelas, tanggal, jam_mulai, jam_selesai,
           tutor_id, jenis_sesi, sumber_data
         ) VALUES ($1, $2, $3::date, $4::time, $5::time, $6, 'reguler', 'asli')`,
        [sesiId, kodeKelas, todayIso, sch.jam_mulai, sch.jam_selesai, tutorId]
      );
    }

    await client.query("COMMIT");
    return { kode_kelas: kodeKelas };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export interface DbUpdateClassInput {
  kode_kelas: string;
  program: string;
  tipe_layanan: string;
  jenjang_target: string;
  tutor_name_or_id: string;
  mapels: string[];
  schedules: DbCreateClassScheduleInput[];
}

export async function dbUpdateClass(input: DbUpdateClassInput): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  const pool = getDbPool();
  const client = await pool.connect();
  const kodeKelas = input.kode_kelas.trim();

  try {
    await client.query("BEGIN");

    const tutorRes = await client.query<{ tutor_id: string }>(
      `SELECT tutor_id
       FROM public.tutor
       WHERE tutor_id = $1 OR LOWER(nama_tutor) = LOWER($1)
       LIMIT 1`,
      [input.tutor_name_or_id.trim()]
    );
    const tutorId = tutorRes.rows[0]?.tutor_id;
    if (!tutorId) {
      throw new Error("Tutor tidak ditemukan di database.");
    }

    const upd = await client.query<{ kode_kelas: string }>(
      `UPDATE public.kelas
       SET program = $1,
           tipe_layanan = $2,
           jenjang_target = $3,
           tutor_utama_id = $4
       WHERE kode_kelas = $5
       RETURNING kode_kelas`,
      [
        input.program.trim(),
        input.tipe_layanan.trim(),
        input.jenjang_target.trim(),
        tutorId,
        kodeKelas,
      ]
    );
    if (upd.rows.length === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    // Perbarui public.kelas_mapel sesuai pilihan mapel
    await client.query(`DELETE FROM public.kelas_mapel WHERE kode_kelas = $1`, [kodeKelas]);
    for (const rawName of input.mapels) {
      const mRes = await client.query<{ kode_mapel: string }>(
        `SELECT kode_mapel FROM public.mapel WHERE LOWER(nama_mapel) = LOWER($1) LIMIT 1`,
        [rawName.trim()]
      );
      if (mRes.rows[0]?.kode_mapel) {
        await client.query(
          `INSERT INTO public.kelas_mapel (kode_kelas, kode_mapel) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [kodeKelas, mRes.rows[0].kode_mapel]
        );
      }
    }

    // Perbarui public.jadwal
    await client.query(
      `DELETE FROM public.jadwal WHERE kode_kelas = $1 AND jenis_jadwal = 'utama'`,
      [kodeKelas]
    );
    for (const sch of input.schedules) {
      await client.query(
        `INSERT INTO public.jadwal (
           kode_kelas, hari, jam_mulai, jam_selesai,
           jenis_jadwal, status_jadwal, sumber_jadwal, catatan
         ) VALUES ($1, $2, $3::time, $4::time, 'utama', 'terkonfirmasi', 'Admin Web', 'Diperbarui melalui menu Kelas & Program')`,
        [kodeKelas, sch.hari, sch.jam_mulai, sch.jam_selesai]
      );
    }

    await client.query("COMMIT");
    return true;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function dbDeleteClass(kodeKelas: string): Promise<boolean> {
  if (!isDatabaseConfigured()) return false;
  const pool = getDbPool();
  const client = await pool.connect();
  const code = kodeKelas.trim();

  try {
    await client.query("BEGIN");
    await client.query(
      `DELETE FROM public.presensi WHERE sesi_id IN (SELECT sesi_id FROM public.sesi WHERE kode_kelas = $1)`,
      [code]
    );
    await client.query(`DELETE FROM public.sesi WHERE kode_kelas = $1`, [code]);
    await client.query(`DELETE FROM public.jadwal WHERE kode_kelas = $1`, [code]);
    await client.query(`DELETE FROM public.kelas_mapel WHERE kode_kelas = $1`, [code]);
    await client.query(`DELETE FROM public.pendaftaran WHERE kode_kelas = $1`, [code]);
    const res = await client.query<{ kode_kelas: string }>(
      `DELETE FROM public.kelas WHERE kode_kelas = $1 RETURNING kode_kelas`,
      [code]
    );
    await client.query("COMMIT");
    return res.rows.length > 0;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export interface DbTeacherAssignedClass {
  kode_kelas: string;
  program: string;
  tipe_layanan: string;
  jenjang_target: string;
  tutor_utama: string;
  tutor_pendamping: string | null;
  scheduleLabel: string;
  jadwal_list: string[];
  mapel_list: string[];
  students: ParentEnrollment[];
}

export async function dbGetTeacherClasses(email: string): Promise<{
  tutorId: string | null;
  tutorName: string;
  spesialisasi: string | null;
  classes: DbTeacherAssignedClass[];
} | null> {
  if (!isDatabaseConfigured()) return null;

  const userRows = await dbQuery<{
    user_id: string;
    nama_lengkap: string;
    tutor_id: string | null;
    nama_tutor: string | null;
    spesialisasi: string | null;
  }>(
    `SELECT u.user_id, u.nama_lengkap, u.tutor_id,
            t.nama_tutor, t.spesialisasi
     FROM public.users u
     LEFT JOIN public.tutor t ON t.tutor_id = u.tutor_id
     WHERE LOWER(u.email) = LOWER($1) AND u.role = 'pengajar'
     LIMIT 1`,
    [email.trim()]
  );

  const user = userRows[0];
  if (!user) return null;

  const specCodes = Array.from(
    new Set((user.spesialisasi ?? "").match(/\bK\d+\b/gi) ?? [])
  ).map((c) => c.toUpperCase());

  let kelasRows: {
    kode_kelas: string;
    program: string;
    tipe_layanan: string;
    jenjang_target: string;
    tutor_utama: string | null;
    tutor_pendamping: string | null;
  }[] = [];

  if (specCodes.length > 0) {
    kelasRows = await dbQuery(
      `SELECT k.kode_kelas, k.program, k.tipe_layanan, k.jenjang_target,
              t1.nama_tutor AS tutor_utama, t2.nama_tutor AS tutor_pendamping
       FROM public.kelas k
       LEFT JOIN public.tutor t1 ON t1.tutor_id = k.tutor_utama_id
       LEFT JOIN public.tutor t2 ON t2.tutor_id = k.tutor_pendamping_id
       WHERE k.kode_kelas = ANY($1::text[])
       ORDER BY k.kode_kelas ASC`,
      [specCodes]
    );
  } else if (user.tutor_id) {
    kelasRows = await dbQuery(
      `SELECT k.kode_kelas, k.program, k.tipe_layanan, k.jenjang_target,
              t1.nama_tutor AS tutor_utama, t2.nama_tutor AS tutor_pendamping
       FROM public.kelas k
       LEFT JOIN public.tutor t1 ON t1.tutor_id = k.tutor_utama_id
       LEFT JOIN public.tutor t2 ON t2.tutor_id = k.tutor_pendamping_id
       WHERE k.tutor_utama_id = $1 OR k.tutor_pendamping_id = $1
       ORDER BY k.kode_kelas ASC`,
      [user.tutor_id]
    );
  }

  if (kelasRows.length === 0) {
    return {
      tutorId: user.tutor_id,
      tutorName: user.nama_tutor || user.nama_lengkap,
      spesialisasi: user.spesialisasi,
      classes: [],
    };
  }

  const classCodes = kelasRows.map((c) => c.kode_kelas);

  const [jadwalRows, mapelRows, enrollmentRows] = await Promise.all([
    dbQuery<{
      kode_kelas: string;
      hari: string;
      jam_mulai: string;
      jam_selesai: string;
    }>(
      `SELECT kode_kelas, hari, jam_mulai::text, jam_selesai::text
       FROM public.jadwal
       WHERE kode_kelas = ANY($1::text[]) AND jenis_jadwal = 'utama'
       ORDER BY jadwal_id ASC`,
      [classCodes]
    ),
    dbQuery<{ kode_kelas: string; nama_mapel: string }>(
      `SELECT km.kode_kelas, m.nama_mapel
       FROM public.kelas_mapel km
       JOIN public.mapel m ON m.kode_mapel = km.kode_mapel
       WHERE km.kode_kelas = ANY($1::text[])
       ORDER BY m.kode_mapel ASC`,
      [classCodes]
    ),
    dbQuery<{
      enrollment_id: string;
      student_code: string;
      kode_kelas: string;
      tgl_masuk: string;
      status: string;
      status_diimputasi: boolean;
      nama_siswa: string;
      jenjang: string;
      tingkat_kelas: number | null;
      kelas_label: string;
      nama_ortu: string;
      email_ortu: string;
    }>(
      `SELECT p.enrollment_id, p.student_code, p.kode_kelas, p.tgl_masuk::text,
              p.status, p.status_diimputasi,
              s.nama_lengkap AS nama_siswa, s.jenjang, s.tingkat_kelas, s.kelas_label,
              o.nama_lengkap AS nama_ortu, o.email AS email_ortu
       FROM public.pendaftaran p
       JOIN public.siswa s ON s.student_code = p.student_code
       JOIN public.orang_tua o ON o.orang_tua_id = s.orang_tua_id
       WHERE p.kode_kelas = ANY($1::text[]) AND p.status = 'aktif'
       ORDER BY s.nama_lengkap ASC`,
      [classCodes]
    ),
  ]);

  const jadwalMap = new Map<string, string[]>();
  const timeSlotsMap = new Map<string, { hari: string; time: string }[]>();
  for (const j of jadwalRows) {
    const start = j.jam_mulai.slice(0, 5);
    const end = j.jam_selesai.slice(0, 5);
    const timeRange = `${start} - ${end} WITA`;
    const slot = `${j.hari} (${timeRange})`;
    const list = jadwalMap.get(j.kode_kelas) ?? [];
    if (!list.includes(slot)) list.push(slot);
    jadwalMap.set(j.kode_kelas, list);

    const ts = timeSlotsMap.get(j.kode_kelas) ?? [];
    ts.push({ hari: j.hari, time: timeRange });
    timeSlotsMap.set(j.kode_kelas, ts);
  }

  const mapelMap = new Map<string, string[]>();
  for (const m of mapelRows) {
    const list = mapelMap.get(m.kode_kelas) ?? [];
    if (!list.includes(m.nama_mapel)) list.push(m.nama_mapel);
    mapelMap.set(m.kode_kelas, list);
  }

  const studentsByClass = new Map<string, ParentEnrollment[]>();
  for (const r of enrollmentRows) {
    const kRow = kelasRows.find((c) => c.kode_kelas === r.kode_kelas);
    const sch = jadwalMap.get(r.kode_kelas)?.join(", ") || "Jadwal sesuai kesepakatan";
    const enr: ParentEnrollment = {
      id: r.enrollment_id,
      parentEmail: r.email_ortu,
      programId: r.kode_kelas,
      programTitle: kRow ? `${kRow.kode_kelas} · ${kRow.program} (${kRow.tipe_layanan})` : r.kode_kelas,
      programTag: r.jenjang,
      selectedSchedule: sch,
      student: {
        fullName: r.nama_siswa,
        level: mapDbJenjangToApp(r.jenjang),
        schoolGrade: r.tingkat_kelas ? `Kelas ${r.tingkat_kelas}` : r.kelas_label,
        birthDate: "",
        schoolName: r.kelas_label,
      },
      guardian: {
        fullName: r.nama_ortu,
        relationship: "Wali",
        phone: "",
        email: r.email_ortu,
        address: "",
      },
      payment: {
        id: `pay-${r.enrollment_id}`,
        method: "transfer",
        amount: 200000,
        proofDataUrl: "",
        proofFileName: "",
        submittedAt: r.tgl_masuk ? new Date(r.tgl_masuk).toISOString() : new Date().toISOString(),
      },
      status: mapDbEnrollmentStatusToApp(r.status, r.status_diimputasi),
      approvedAt: r.tgl_masuk ? new Date(r.tgl_masuk).toISOString() : undefined,
      createdAt: r.tgl_masuk ? new Date(r.tgl_masuk).toISOString() : new Date().toISOString(),
    };
    const arr = studentsByClass.get(r.kode_kelas) ?? [];
    arr.push(enr);
    studentsByClass.set(r.kode_kelas, arr);
  }

  const classes: DbTeacherAssignedClass[] = kelasRows.map((c) => {
    const slots = timeSlotsMap.get(c.kode_kelas) ?? [];
    const jList = jadwalMap.get(c.kode_kelas) ?? [];
    let scheduleLabel = "Jadwal sesuai kesepakatan";
    if (slots.length > 0) {
      const uniqueTimes = Array.from(new Set(slots.map((s) => s.time)));
      if (uniqueTimes.length === 1) {
        const days = Array.from(new Set(slots.map((s) => s.hari))).join(", ");
        scheduleLabel = `${days} (${uniqueTimes[0]})`;
      } else {
        scheduleLabel = jList.join(" · ");
      }
    }
    return {
      kode_kelas: c.kode_kelas,
      program: c.program,
      tipe_layanan: c.tipe_layanan,
      jenjang_target: c.jenjang_target,
      tutor_utama: c.tutor_utama || user.nama_tutor || user.nama_lengkap,
      tutor_pendamping: c.tutor_pendamping,
      scheduleLabel,
      jadwal_list: jList,
      mapel_list: mapelMap.get(c.kode_kelas) ?? [],
      students: studentsByClass.get(c.kode_kelas) ?? [],
    };
  });

  return {
    tutorId: user.tutor_id,
    tutorName: user.nama_tutor || user.nama_lengkap,
    spesialisasi: user.spesialisasi,
    classes,
  };
}
