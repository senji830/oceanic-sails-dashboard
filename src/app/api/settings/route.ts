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
import {
  assertPlainObject,
  assertSafeExternalUrl,
  assertSafeImageUrl,
  assertValidOptionalEmail,
  readJsonObject,
  requireEnum,
  requireSafeId,
  requireText,
  sanitizeText,
  ValidationError,
  validationErrorResponse,
} from "@/lib/security";

const ALLOWED_SETTINGS_KEYS = new Set<string>([
  "permissions",
  "operatorLogs",
  "portInfo",
  "appIdentity",
  "eligibilityRules",
  "voyageStandards",
  "notificationChannels",
  "lastBackupText",
  "gateway",
  "scannerDevices",
  "satellite",
  "weather",
  "weatherSyncLogs",
  "lastSatPing",
  "lastGatewayPing",
  "lastWeatherSyncTime",
]);

const ALLOWED_OPERATOR_ROLES = [
  "Super Admin",
  "Admin Pelabuhan",
  "Operator Dermaga",
  "Petugas TPI & Keuangan",
] as const;

function validateSettingsUpdateEntry(key: string, val: unknown): unknown {
  if (!ALLOWED_SETTINGS_KEYS.has(key)) {
    throw new ValidationError("Kunci pengaturan tidak dikenal.");
  }

  if (key === "appIdentity") {
    const obj = assertPlainObject(val, "Identitas aplikasi");
    const safePreview = assertSafeImageUrl(obj.logoPreviewUrl, "Logo aplikasi");
    const safeLegacy = assertSafeImageUrl(obj.logoUrl, "Logo aplikasi");
    const cleaned: Record<string, unknown> = {
      ...obj,
      logoPreviewUrl: safePreview ?? "",
    };
    if ("logoUrl" in obj) {
      cleaned.logoUrl = safeLegacy ?? "";
    }
    return cleaned;
  }

  if (key === "weather") {
    const obj = assertPlainObject(val, "Konfigurasi API Cuaca");
    if (obj.endpointUrl !== undefined && obj.endpointUrl !== "") {
      return {
        ...obj,
        endpointUrl: assertSafeExternalUrl(
          obj.endpointUrl,
          "URL Endpoint API Cuaca",
          ["https:"]
        ),
      };
    }
    return obj;
  }

  if (key === "satellite") {
    const obj = assertPlainObject(val, "Konfigurasi Satelit");
    if (obj.endpointUrl !== undefined && obj.endpointUrl !== "") {
      return {
        ...obj,
        endpointUrl: assertSafeExternalUrl(
          obj.endpointUrl,
          "URL Endpoint Satelit",
          ["https:", "wss:"]
        ),
      };
    }
    return obj;
  }

  if (
    key === "portInfo" ||
    key === "eligibilityRules" ||
    key === "voyageStandards" ||
    key === "gateway"
  ) {
    return assertPlainObject(val, `Pengaturan ${key}`);
  }

  if (
    key === "permissions" ||
    key === "operatorLogs" ||
    key === "notificationChannels" ||
    key === "scannerDevices" ||
    key === "weatherSyncLogs"
  ) {
    if (!Array.isArray(val)) {
      throw new ValidationError(`Format ${key} harus berupa array.`);
    }
    return val;
  }

  if (
    key === "lastBackupText" ||
    key === "lastSatPing" ||
    key === "lastGatewayPing" ||
    key === "lastWeatherSyncTime"
  ) {
    return sanitizeText(val, 200);
  }

  return val;
}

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
  } catch {
    return NextResponse.json(
      { ok: false, error: "Gagal memuat pengaturan dari database." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const body = await readJsonObject(request, { allowMediaPayload: true });
    if (body.action !== undefined && body.action !== "upsert_operator") {
      throw new ValidationError("Aksi pengaturan tidak valid.");
    }

    await ensureSettingsSeeded();

    if (body.action === "upsert_operator") {
      const op = assertPlainObject(body.operator, "Data operator");
      const code = requireSafeId(op.id, "ID operator");
      const name = requireText(op.name, "Nama operator", 2, 120);
      const email = assertValidOptionalEmail(op.email, "Email operator");
      if (!email) {
        throw new ValidationError("Email operator wajib diisi.");
      }
      const role = requireEnum(
        op.role,
        ALLOWED_OPERATOR_ROLES,
        "Peran operator"
      );
      const status = requireEnum(
        op.status,
        ["Aktif", "Nonaktif"] as const,
        "Status operator"
      );
      const isActive = status === "Aktif" ? 1 : 0;

      const existing = await queryRows<RowDataPacket>(
        "SELECT id FROM admins WHERE admin_code = ? LIMIT 1",
        [code]
      );
      if (existing.length > 0) {
        await execSql(
          `UPDATE admins
           SET full_name = ?, initials = ?, role = ?, email = ?, is_active = ?
           WHERE admin_code = ?`,
          [name, makeInitials(name), role, email, isActive, code]
        );
      } else {
        await execSql(
          `INSERT INTO admins (admin_code, full_name, initials, role, email, password_hash, is_active)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [code, name, makeInitials(name), role, email, hashSecret("admin123"), isActive]
        );
      }
      await recordActivity(
        admin.fullName,
        `Memperbarui akun operator ${code} (${name})`,
        "Pengaturan"
      );
    }

    if (body.updates !== undefined) {
      const updates = assertPlainObject(body.updates, "Pembaruan pengaturan");
      const validatedEntries: Array<[string, unknown]> = [];
      for (const [key, val] of Object.entries(updates)) {
        if (key === "operators" || val === undefined) continue;
        validatedEntries.push([key, validateSettingsUpdateEntry(key, val)]);
      }
      for (const [key, safeVal] of validatedEntries) {
        await execSql(
          `INSERT INTO app_settings (setting_key, value_json, updated_by)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE value_json = VALUES(value_json), updated_by = VALUES(updated_by)`,
          [key, JSON.stringify(safeVal), admin.fullName]
        );
      }
    }

    const logTitle = sanitizeText(body.logTitle, 200);
    if (logTitle) {
      await recordActivity(admin.fullName, logTitle, "Pengaturan");
    }

    const state = await readFullSettingsState();
    return NextResponse.json({ ok: true, state });
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan pengaturan ke database." },
      { status: 500 }
    );
  }
}
