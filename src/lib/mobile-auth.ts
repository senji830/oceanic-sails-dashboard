import crypto from "crypto";
import type { RowDataPacket } from "mysql2/promise";
import { execSql, queryRows } from "@/lib/db";

export interface CrewSessionUser {
  accountCode: string;
  initials: string;
  fullName: string;
  role: "Nahkoda" | "Kru";
  jobTitle: string;
  vesselName: string;
  contact: string;
  email: string;
  passwordChanged: boolean;
  voyagesCompleted: number;
  crewCountOnShip: number;
  status: "Aktif" | "Nonaktif";
}

interface CrewSessionRow extends RowDataPacket {
  account_code: string;
  initials: string;
  full_name: string;
  role: "Nahkoda" | "Kru";
  job_title: string;
  vessel_name: string;
  contact: string;
  email: string;
  password_changed: number;
  voyages_completed: number;
  crew_count_on_ship: number;
  status: "Aktif" | "Nonaktif";
}

// Track table creation per Node process so cold starts auto-initialize idempotently.
let crewTableReady: Promise<void> | null = null;

export async function ensureCrewSessionsTable(): Promise<void> {
  if (!crewTableReady) {
    crewTableReady = execSql(`
      CREATE TABLE IF NOT EXISTS crew_sessions (
        token_hash CHAR(64) NOT NULL,
        account_code VARCHAR(20) NOT NULL,
        role ENUM('Nahkoda', 'Kru') NOT NULL,
        vessel_name VARCHAR(100) NOT NULL,
        expires_at DATETIME NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (token_hash),
        KEY idx_crew_sessions_account (account_code),
        KEY idx_crew_sessions_expires (expires_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `).then(() => undefined).catch((err) => {
      crewTableReady = null;
      throw err;
    });
  }
  await crewTableReady;
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

// Lightweight in-memory brute-force protection (5 failed attempts / 15 min per account+IP).
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

interface RateEntry {
  count: number;
  resetAt: number;
}

const attemptStore = new Map<string, RateEntry>();

export function buildRateLimitKey(request: Request, accountCode: string): string {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";
  return `${accountCode.toLowerCase()}::${ip}`;
}

export function checkLoginRateLimit(key: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = attemptStore.get(key);
  if (!entry || entry.resetAt <= now) {
    attemptStore.delete(key);
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}

export function recordFailedLogin(key: string): void {
  const now = Date.now();
  const existing = attemptStore.get(key);
  if (!existing || existing.resetAt <= now) {
    attemptStore.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    existing.count += 1;
  }
}

export function clearFailedLogin(key: string): void {
  attemptStore.delete(key);
}

export function extractBearerToken(request: Request): string | null {
  const auth = request.headers.get("authorization");
  if (!auth) return null;
  const match = auth.match(/^Bearer\s+([A-Fa-f0-9]{64})$/);
  return match ? match[1] : null;
}

export async function createCrewSession(
  accountCode: string,
  role: "Nahkoda" | "Kru",
  vesselName: string,
  rememberMe: boolean
): Promise<{ token: string; expiresAt: string; maxAgeSeconds: number }> {
  await ensureCrewSessionsTable();
  const token = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(token);
  const maxAgeSeconds = rememberMe ? 60 * 60 * 24 * 14 : 60 * 60 * 12;
  const expiresAtDate = new Date(Date.now() + maxAgeSeconds * 1000);

  // Clean up expired sessions opportunistically.
  await execSql("DELETE FROM crew_sessions WHERE expires_at <= NOW()");

  await execSql(
    `INSERT INTO crew_sessions (token_hash, account_code, role, vessel_name, expires_at)
     VALUES (?, ?, ?, ?, ?)`,
    [tokenHash, accountCode, role, vesselName, expiresAtDate]
  );

  return { token, expiresAt: expiresAtDate.toISOString(), maxAgeSeconds };
}

export async function deleteCrewSession(rawToken: string): Promise<void> {
  await ensureCrewSessionsTable();
  const tokenHash = hashSessionToken(rawToken);
  await execSql("DELETE FROM crew_sessions WHERE token_hash = ?", [tokenHash]);
}

export async function revokeOtherCrewSessions(
  accountCode: string,
  keepRawToken: string
): Promise<void> {
  await ensureCrewSessionsTable();
  const keepHash = hashSessionToken(keepRawToken);
  await execSql(
    "DELETE FROM crew_sessions WHERE account_code = ? AND token_hash <> ?",
    [accountCode, keepHash]
  );
}

export async function getAuthenticatedCrew(
  request: Request
): Promise<CrewSessionUser | null> {
  const token = extractBearerToken(request);
  if (!token) return null;

  await ensureCrewSessionsTable();
  const tokenHash = hashSessionToken(token);

  const rows = await queryRows<CrewSessionRow>(
    `SELECT c.account_code, c.initials, c.full_name, c.role, c.job_title,
            c.vessel_name, c.contact, c.email, c.password_changed,
            c.voyages_completed, c.crew_count_on_ship, c.status
     FROM crew_sessions s
     INNER JOIN crew_accounts c ON c.account_code = s.account_code
     WHERE s.token_hash = ?
       AND s.expires_at > NOW()
       AND c.status = 'Aktif'
     LIMIT 1`,
    [tokenHash]
  );

  if (rows.length === 0) return null;
  const r = rows[0];
  return {
    accountCode: r.account_code,
    initials: r.initials,
    fullName: r.full_name,
    role: r.role,
    jobTitle: r.job_title,
    vesselName: r.vessel_name,
    contact: r.contact,
    email: r.email,
    passwordChanged: Boolean(r.password_changed),
    voyagesCompleted: Number(r.voyages_completed ?? 0),
    crewCountOnShip: Number(r.crew_count_on_ship ?? 6),
    status: r.status,
  };
}
