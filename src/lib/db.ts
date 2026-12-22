import mysql, { type Pool, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";

declare global {
  var __oceanicMysqlPool: Pool | undefined;
}

function createPool(): Pool {
  return mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME || "oceanic_sails_admin",
    charset: "utf8mb4",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
}

export const db: Pool = globalThis.__oceanicMysqlPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalThis.__oceanicMysqlPool = db;
}

export type SqlParam = string | number | boolean | Date | null;

export async function queryRows<T extends RowDataPacket>(
  sql: string,
  params: SqlParam[] = []
): Promise<T[]> {
  const [rows] = await db.execute<T[]>(sql, params);
  return rows;
}

export async function execSql(
  sql: string,
  params: SqlParam[] = []
): Promise<ResultSetHeader> {
  const [result] = await db.execute<ResultSetHeader>(sql, params);
  return result;
}

export function formatTimeLabel(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}.${mm}`;
}

export async function recordActivity(
  actor: string,
  activity: string,
  category: string
): Promise<void> {
  try {
    await execSql(
      "INSERT INTO activity_logs (time_label, actor, activity, category) VALUES (?, ?, ?, ?)",
      [formatTimeLabel(), actor, activity, category]
    );
  } catch {
    // Non-fatal logging failure should not break primary operation
  }
}
