import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { hashSecret, verifySecret } from "@/lib/auth";
import { execSql, formatTimeLabel, queryRows, recordActivity } from "@/lib/db";
import {
  extractBearerToken,
  getAuthenticatedCrew,
  revokeOtherCrewSessions,
} from "@/lib/mobile-auth";
import {
  readJsonObject,
  ValidationError,
  validationErrorResponse,
} from "@/lib/security";

interface HashRow extends RowDataPacket {
  pin_hash: string;
}

export async function POST(request: Request) {
  const crew = await getAuthenticatedCrew(request);
  const rawToken = extractBearerToken(request);
  if (!crew || !rawToken) {
    return NextResponse.json(
      { ok: false, error: "Sesi mobile tidak valid atau telah berakhir." },
      { status: 401 }
    );
  }

  try {
    const body = await readJsonObject(request, { maxBytes: 8 * 1024 });
    const currentPin = typeof body.currentPin === "string" ? body.currentPin : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!currentPin || currentPin.length > 128) {
      return NextResponse.json(
        { ok: false, error: "Kata sandi/PIN lama wajib diisi." },
        { status: 400 }
      );
    }
    if (
      newPassword.length < 8 ||
      newPassword.length > 128 ||
      !/[A-Za-z]/.test(newPassword) ||
      !/\d/.test(newPassword)
    ) {
      return NextResponse.json(
        {
          ok: false,
          error: "Kata sandi baru minimal 8 karakter dengan kombinasi huruf dan angka.",
        },
        { status: 400 }
      );
    }
    if (newPassword === currentPin) {
      return NextResponse.json(
        { ok: false, error: "Kata sandi baru harus berbeda dari yang lama." },
        { status: 400 }
      );
    }

    const rows = await queryRows<HashRow>(
      "SELECT pin_hash FROM crew_accounts WHERE account_code = ? LIMIT 1",
      [crew.accountCode]
    );
    if (rows.length === 0 || !verifySecret(currentPin, rows[0].pin_hash)) {
      return NextResponse.json(
        { ok: false, error: "Kata sandi/PIN lama tidak sesuai." },
        { status: 401 }
      );
    }

    const newHash = hashSecret(newPassword);
    const changedLabel = `Hari ini, ${formatTimeLabel()}`;
    await execSql(
      `UPDATE crew_accounts
       SET pin_hash = ?,
           initial_password_plain = '',
           password_changed = 1,
           password_changed_at = ?
       WHERE account_code = ?`,
      [newHash, changedLabel, crew.accountCode]
    );

    await revokeOtherCrewSessions(crew.accountCode, rawToken);
    await recordActivity(
      crew.fullName,
      `Mengganti kata sandi akun mobile (${crew.accountCode})`,
      "Akun"
    );

    return NextResponse.json({ ok: true, passwordChanged: true });
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return NextResponse.json(
      { ok: false, error: "Gagal memperbarui kata sandi." },
      { status: 500 }
    );
  }
}
