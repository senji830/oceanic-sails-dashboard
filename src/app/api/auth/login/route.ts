import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import {
  createAdminSession,
  SESSION_COOKIE_NAME,
  verifySecret,
} from "@/lib/auth";
import { execSql, queryRows, recordActivity } from "@/lib/db";
import {
  readJsonObject,
  requireText,
  ValidationError,
  validationErrorResponse,
} from "@/lib/security";

interface AdminRow extends RowDataPacket {
  id: number;
  admin_code: string;
  full_name: string;
  initials: string;
  role:
    | "Super Admin"
    | "Admin Pelabuhan"
    | "Operator Dermaga"
    | "Petugas TPI & Keuangan";
  password_hash: string;
  is_active: number;
}

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request, { maxBytes: 8 * 1024 });

    const adminId = requireText(body.adminId, "ID Admin", 1, 64);
    const password = typeof body.password === "string" ? body.password : "";
    const rememberMe = body.rememberMe === true;

    if (!password || password.length > 128) {
      return NextResponse.json(
        { error: "ID Admin dan Kata Sandi wajib diisi." },
        { status: 400 }
      );
    }

    const rows = await queryRows<AdminRow>(
      `SELECT id, admin_code, full_name, initials, role, password_hash, is_active
       FROM admins
       WHERE LOWER(admin_code) = LOWER(?)
       LIMIT 1`,
      [adminId]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "ID Admin atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    const admin = rows[0];
    if (!admin.is_active) {
      return NextResponse.json(
        { error: "Akun admin ini sedang dinonaktifkan." },
        { status: 403 }
      );
    }

    if (!verifySecret(password, admin.password_hash)) {
      return NextResponse.json(
        { error: "ID Admin atau kata sandi tidak sesuai." },
        { status: 401 }
      );
    }

    const { token, maxAgeSeconds } = await createAdminSession(
      admin.id,
      rememberMe
    );

    await execSql("UPDATE admins SET last_login_at = NOW() WHERE id = ?", [
      admin.id,
    ]);
    await recordActivity(
      admin.full_name,
      `Login ke Panel Admin (${admin.admin_code})`,
      "Login"
    );

    const response = NextResponse.json({
      ok: true,
      rememberMe,
      admin: {
        id: admin.id,
        adminCode: admin.admin_code,
        fullName: admin.full_name,
        initials: admin.initials,
        role: admin.role,
      },
    });

    const cookieOptions: {
      httpOnly: boolean;
      sameSite: "lax";
      secure: boolean;
      path: string;
      maxAge?: number;
    } = {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    };

    // Jika "Ingat saya" tidak dicentang, gunakan session cookie (tanpa maxAge)
    // agar sesi otomatis dibersihkan saat browser ditutup.
    if (rememberMe) {
      cookieOptions.maxAge = maxAgeSeconds;
    }

    response.cookies.set(SESSION_COOKIE_NAME, token, cookieOptions);

    return response;
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: string }).code)
        : "";
    if (code === "ECONNREFUSED") {
      return NextResponse.json(
        {
          error: "Tidak dapat terhubung",
        },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memverifikasi login." },
      { status: 500 }
    );
  }
}
