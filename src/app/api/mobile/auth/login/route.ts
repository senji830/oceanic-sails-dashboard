import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { verifySecret } from "@/lib/auth";
import { execSql, formatTimeLabel, queryRows, recordActivity } from "@/lib/db";
import {
  buildRateLimitKey,
  checkLoginRateLimit,
  clearFailedLogin,
  createCrewSession,
  recordFailedLogin,
} from "@/lib/mobile-auth";
import {
  readJsonObject,
  requireSafeId,
  ValidationError,
  validationErrorResponse,
} from "@/lib/security";

interface CrewLoginRow extends RowDataPacket {
  account_code: string;
  initials: string;
  full_name: string;
  role: "Nahkoda" | "Kru";
  job_title: string;
  vessel_name: string;
  contact: string;
  email: string;
  pin_hash: string;
  password_changed: number;
  voyages_completed: number;
  crew_count_on_ship: number;
  status: "Aktif" | "Nonaktif";
}

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request, { maxBytes: 8 * 1024 });
    const accountCode = requireSafeId(body.accountCode, "ID Akun");
    const pin = typeof body.pin === "string" ? body.pin : "";
    const rememberMe = body.rememberMe === true;

    if (!pin || pin.length > 128) {
      return NextResponse.json(
        { ok: false, error: "ID Akun dan PIN/Kata Sandi wajib diisi." },
        { status: 400 }
      );
    }

    const rateKey = buildRateLimitKey(request, accountCode);
    const limit = checkLoginRateLimit(rateKey);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: "Terlalu banyak percobaan gagal. Coba lagi beberapa menit lagi.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSec) },
        }
      );
    }

    const rows = await queryRows<CrewLoginRow>(
      `SELECT account_code, initials, full_name, role, job_title, vessel_name,
              contact, email, pin_hash, password_changed, voyages_completed,
              crew_count_on_ship, status
       FROM crew_accounts
       WHERE LOWER(account_code) = LOWER(?)
       LIMIT 1`,
      [accountCode]
    );

    if (rows.length === 0) {
      recordFailedLogin(rateKey);
      return NextResponse.json(
        { ok: false, error: "ID Akun atau PIN/kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    const crew = rows[0];
    if (crew.status !== "Aktif") {
      return NextResponse.json(
        { ok: false, error: "Akun sedang dinonaktifkan. Hubungi admin pelabuhan." },
        { status: 403 }
      );
    }

    if (!verifySecret(pin, crew.pin_hash)) {
      recordFailedLogin(rateKey);
      return NextResponse.json(
        { ok: false, error: "ID Akun atau PIN/kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    clearFailedLogin(rateKey);

    const { token, expiresAt } = await createCrewSession(
      crew.account_code,
      crew.role,
      crew.vessel_name,
      rememberMe
    );

    const lastLoginLabel = `Hari ini, ${formatTimeLabel()}`;
    await execSql(
      "UPDATE crew_accounts SET last_login_label = ? WHERE account_code = ?",
      [lastLoginLabel, crew.account_code]
    );
    await recordActivity(
      crew.full_name,
      `Login mobile ${crew.role} (${crew.account_code} · ${crew.vessel_name})`,
      "Login"
    );

    return NextResponse.json({
      ok: true,
      token,
      expiresAt,
      user: {
        id: crew.account_code,
        initials: crew.initials,
        name: crew.full_name,
        role: crew.role,
        jobTitle: crew.job_title,
        vesselName: crew.vessel_name,
        phone: crew.contact,
        email: crew.email,
        passwordChanged: Boolean(crew.password_changed),
        voyagesCompleted: Number(crew.voyages_completed ?? 0),
        crewCountOnShip: Number(crew.crew_count_on_ship ?? 6),
      },
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return NextResponse.json(
      { ok: false, error: "Terjadi kesalahan saat memverifikasi login mobile." },
      { status: 500 }
    );
  }
}
