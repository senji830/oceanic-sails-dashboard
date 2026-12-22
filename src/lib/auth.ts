import crypto from "crypto";
import { cookies } from "next/headers";
import { execSql } from "@/lib/db";
import {
  getAdminBySessionToken,
  SESSION_COOKIE_NAME,
  type AdminUser,
} from "@/lib/session-store";

export { SESSION_COOKIE_NAME };
export type { AdminUser };

export function hashSecret(plainText: string, salt?: string): string {
  const actualSalt = salt ?? crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainText, actualSalt, 64).toString("hex");
  return `${actualSalt}:${derived}`;
}

export function verifySecret(plainText: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derivedBuf = crypto.scryptSync(plainText, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (derivedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

export async function createAdminSession(
  adminId: number,
  rememberMe: boolean
): Promise<{ token: string; maxAgeSeconds: number }> {
  const token = crypto.randomBytes(32).toString("hex");
  const maxAgeSeconds = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 12;
  const expiresAt = new Date(Date.now() + maxAgeSeconds * 1000);

  await execSql(
    "INSERT INTO admin_sessions (token, admin_id, remember_me, expires_at) VALUES (?, ?, ?, ?)",
    [token, adminId, rememberMe ? 1 : 0, expiresAt]
  );

  return { token, maxAgeSeconds };
}

export async function deleteAdminSession(token: string): Promise<void> {
  await execSql("DELETE FROM admin_sessions WHERE token = ?", [token]);
}

export async function getSessionAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return getAdminBySessionToken(token);
}
