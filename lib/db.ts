import { Pool, type QueryResultRow } from "pg";

const globalForPg = globalThis as unknown as {
  __nextgenPgPool?: Pool;
};

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url) && !url!.includes("[YOUR-DATABASE-PASSWORD]");
}

export function getDbPool(): Pool {
  if (!isDatabaseConfigured()) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi atau masih berisi placeholder [YOUR-DATABASE-PASSWORD]."
    );
  }

  if (!globalForPg.__nextgenPgPool) {
    globalForPg.__nextgenPgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 8000,
    });
  }

  return globalForPg.__nextgenPgPool;
}

export async function dbQuery<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<T[]> {
  const pool = getDbPool();
  const result = await pool.query<T>(text, params);
  return result.rows;
}
