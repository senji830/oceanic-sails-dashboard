import { connection, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { hashSecret } from "@/lib/auth";
import { execSql, queryRows, recordActivity } from "@/lib/db";
import {
  INITIAL_SETTINGS_STATE,
  type OperatorAccount,
  type OperatorRole,
  type SettingsStoreState,
} from "@/components/settings-data";

interface AdminListRow extends RowDataPacket {
  admin_code: string;
  full_name: string;
  email: string;
  role:
    | "Super Admin"
    | "Admin Pelabuhan"
    | "Operator Dermaga"
    | "Petugas TPI & Keuangan";
  is_active: number;
  last_login_at: Date | string | null;
}

interface SettingKvRow extends RowDataPacket {
  setting_key: string;
  value_json: unknown;
}

function parseJsonValue<T>(raw: unknown, fallback: T): T {
  if (raw === null || raw === undefined) return fallback;
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }
  return raw as T;
}

function formatLastLogin(value: Date | string | null): string {
  if (!value) return "Belum pernah login";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm} · ${hh}.${mi} WIB`;
}

function makeInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "OP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function mapRoleForSettings(
  role: AdminListRow["role"]
): OperatorRole {
  if (role === "Operator Dermaga") return "Operator Dermaga";
  if (role === "Petugas TPI & Keuangan") return "Petugas TPI & Keuangan";
  return "Super Admin";
}

async function ensureSettingsSeeded() {
  const entries = Object.entries(INITIAL_SETTINGS_STATE).filter(
    ([key]) => key !== "operators"
  );
  for (const [key, val] of entries) {
    await execSql(
      `INSERT IGNORE INTO app_settings (setting_key, value_json, updated_by)
       VALUES (?, ?, 'Sistem')`,
      [key, JSON.stringify(val)]
    );
  }
}

async function readFullSettingsState(): Promise<SettingsStoreState> {
  await ensureSettingsSeeded();

  const [adminRows, kvRows] = await Promise.all([
    queryRows<AdminListRow>(
      `SELECT admin_code, full_name, email, role, is_active, last_login_at
       FROM admins
       ORDER BY id ASC`
    ),
    queryRows<SettingKvRow>(
      `SELECT setting_key, value_json FROM app_settings`
    ),
  ]);

  const kv = new Map<string, unknown>();
  for (const row of kvRows) {
    kv.set(row.setting_key, row.value_json);
  }

  const operators: OperatorAccount[] = adminRows.map((row) => ({
    id: row.admin_code,
    name: row.full_name,
    email: row.email || `${row.admin_code.toLowerCase()}@oceanicsails.id`,
    role: mapRoleForSettings(row.role),
    lastLogin: formatLastLogin(row.last_login_at),
    status: row.is_active ? "Aktif" : "Nonaktif",
  }));

  return {
    operators: operators.length > 0 ? operators : INITIAL_SETTINGS_STATE.operators,
    permissions: parseJsonValue(kv.get("permissions"), INITIAL_SETTINGS_STATE.permissions),
    operatorLogs: parseJsonValue(kv.get("operatorLogs"), INITIAL_SETTINGS_STATE.operatorLogs),
    portInfo: parseJsonValue(kv.get("portInfo"), INITIAL_SETTINGS_STATE.portInfo),
    appIdentity: parseJsonValue(kv.get("appIdentity"), INITIAL_SETTINGS_STATE.appIdentity),
    eligibilityRules: parseJsonValue(kv.get("eligibilityRules"), INITIAL_SETTINGS_STATE.eligibilityRules),
    voyageStandards: parseJsonValue(kv.get("voyageStandards"), INITIAL_SETTINGS_STATE.voyageStandards),
    notificationChannels: parseJsonValue(kv.get("notificationChannels"), INITIAL_SETTINGS_STATE.notificationChannels),
    lastBackupText: parseJsonValue(kv.get("lastBackupText"), INITIAL_SETTINGS_STATE.lastBackupText),
    gateway: parseJsonValue(kv.get("gateway"), INITIAL_SETTINGS_STATE.gateway),
    scannerDevices: parseJsonValue(kv.get("scannerDevices"), INITIAL_SETTINGS_STATE.scannerDevices),
    satellite: parseJsonValue(kv.get("satellite"), INITIAL_SETTINGS_STATE.satellite),
    weather: parseJsonValue(kv.get("weather"), INITIAL_SETTINGS_STATE.weather),
    weatherSyncLogs: parseJsonValue(kv.get("weatherSyncLogs"), INITIAL_SETTINGS_STATE.weatherSyncLogs),
    lastSatPing: parseJsonValue(kv.get("lastSatPing"), INITIAL_SETTINGS_STATE.lastSatPing),
    lastGatewayPing: parseJsonValue(kv.get("lastGatewayPing"), INITIAL_SETTINGS_STATE.lastGatewayPing),
    lastWeatherSyncTime: parseJsonValue(kv.get("lastWeatherSyncTime"), INITIAL_SETTINGS_STATE.lastWeatherSyncTime),
  };
}

export async function GET() {
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const state = await readFullSettingsState();
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Gagal memuat pengaturan." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const body = (await request.json()) as {
      action?: string;
      operator?: OperatorAccount;
      updates?: Partial<SettingsStoreState>;
      logTitle?: string;
      logMeta?: string;
    };

    await ensureSettingsSeeded();

    if (body.action === "upsert_operator" && body.operator) {
      const op = body.operator;
      const code = op.id.trim();
      const name = op.name.trim();
      const email = op.email.trim();
      const isActive = op.status === "Aktif" ? 1 : 0;
      const existing = await queryRows<RowDataPacket>(
        "SELECT id FROM admins WHERE admin_code = ? LIMIT 1",
        [code]
      );
      if (existing.length > 0) {
        await execSql(
          `UPDATE admins
           SET full_name = ?, initials = ?, role = ?, email = ?, is_active = ?
           WHERE admin_code = ?`,
          [name, makeInitials(name), op.role, email, isActive, code]
        );
      } else {
        await execSql(
          `INSERT INTO admins (admin_code, full_name, initials, role, email, password_hash, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [code, name, makeInitials(name), op.role, email, hashSecret("admin123"), isActive]
        );
      }
      await recordActivity(
        admin.fullName,
        `Memperbarui akun operator ${code} (${name})`,
        "Pengaturan"
      );
    }

    if (body.updates) {
      for (const [key, val] of Object.entries(body.updates)) {
        if (key === "operators" || val === undefined) continue;
        await execSql(
          `INSERT INTO app_settings (setting_key, value_json, updated_by)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE value_json = VALUES(value_json), updated_by = VALUES(updated_by)`,
          [key, JSON.stringify(val), admin.fullName]
        );
      }
    }

    if (body.logTitle) {
      await recordActivity(admin.fullName, body.logTitle, "Pengaturan");
    }

    const state = await readFullSettingsState();
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Gagal menyimpan pengaturan." },
      { status: 500 }
    );
  }
}
