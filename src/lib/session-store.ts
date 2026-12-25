import type { RowDataPacket } from "mysql2/promise";
import { queryRows } from "@/lib/db";

export const SESSION_COOKIE_NAME = "os_session";

export type AdminRole =
  | "Super Admin"
  | "Admin Pelabuhan"
  | "Operator Dermaga"
  | "Petugas TPI & Keuangan";

export interface AdminUser {
  id: number;
  adminCode: string;
  fullName: string;
  initials: string;
  role: AdminRole;
  rememberMe: boolean;
}

interface AdminSessionRow extends RowDataPacket {
  id: number;
  admin_code: string;
  full_name: string;
  initials: string;
  role: AdminRole;
  remember_me: number;
}

/**
 * Validasi token sesi langsung ke database tanpa membaca cookie Next.js.
 * Dipakai oleh proxy (guard rute) dan getSessionAdmin (Route Handler).
 */
export async function getAdminBySessionToken(
  token: string
): Promise<AdminUser | null> {
  if (!token) return null;

  const rows = await queryRows<AdminSessionRow>(
    `SELECT a.id, a.admin_code, a.full_name, a.initials, a.role, s.remember_me
     FROM admin_sessions s
     INNER JOIN admins a ON a.id = s.admin_id
     WHERE s.token = ? AND s.expires_at > NOW() AND a.is_active = 1
     LIMIT 1`,
    [token]
  );

  if (rows.length === 0) return null;
  const row = rows[0];
  return {
    id: row.id,
    adminCode: row.admin_code,
    fullName: row.full_name,
    initials: row.initials,
    role: row.role,
    rememberMe: Boolean(row.remember_me),
  };
}
