import { connection } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { hashSecret } from "@/lib/auth";
import { execSql, formatTimeLabel, queryRows, recordActivity } from "@/lib/db";
import {
  DEFAULT_DOCUMENTS,
  generateInitialPassword,
  makeInitials,
  type AccountDocumentItem,
} from "@/lib/account-types";

interface CrewAccountDbRow extends RowDataPacket {
  id: number;
  account_code: string;
  initials: string;
  full_name: string;
  role: "Nahkoda" | "Kru";
  vessel_name: string;
  contact: string;
  password_changed: number;
  last_login_label: string;
  status: "Aktif" | "Nonaktif";
}

interface VesselNameRow extends RowDataPacket {
  name: string;
}

interface CodeRow extends RowDataPacket {
  account_code: string;
}

async function computeNextCode(role: "Nahkoda" | "Kru"): Promise<string> {
  const prefix = role === "Nahkoda" ? "555" : "333";
  const existing = await queryRows<CodeRow>(
    "SELECT account_code FROM crew_accounts WHERE account_code LIKE ?",
    [`${prefix}-%`]
  );
  const used = new Set(existing.map((r) => r.account_code));
  let num = 1;
  while (used.has(`${prefix}-${String(num).padStart(3, "0")}`)) {
    num += 1;
  }
  return `${prefix}-${String(num).padStart(3, "0")}`;
}

export async function GET() {
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const [rows, vessels, nextNahkoda, nextKru] = await Promise.all([
      queryRows<CrewAccountDbRow>(
        `SELECT id, account_code, initials, full_name, role, vessel_name, contact,
                password_changed, last_login_label, status
         FROM crew_accounts
         ORDER BY id ASC`
      ),
      queryRows<VesselNameRow>("SELECT name FROM vessels ORDER BY id ASC"),
      computeNextCode("Nahkoda"),
      computeNextCode("Kru"),
    ]);

    const accounts = rows.map((row) => ({
      dbId: row.id,
      id: row.account_code,
      initials: row.initials,
      name: row.full_name,
      role: row.role,
      ship: row.vessel_name,
      contact: row.contact,
      passwordChanged: Boolean(row.password_changed),
      lastLogin: row.last_login_label,
      status: row.status,
    }));

    return Response.json({
      ok: true,
      accounts,
      vessels: vessels.map((v) => v.name),
      nextCodes: {
        Nahkoda: nextNahkoda,
        Kru: nextKru,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat data akun";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const body = (await request.json()) as {
      name?: string;
      role?: "Nahkoda" | "Kru";
      jobTitle?: string;
      ship?: string;
      contact?: string;
      email?: string;
      accountCode?: string;
      nik?: string;
      birthPlace?: string;
      birthDate?: string;
      gender?: string;
      bloodType?: string;
      address?: string;
      village?: string;
      district?: string;
      ktpFileName?: string;
      ktpVerified?: boolean;
      photoUploaded?: boolean;
      emergencyName?: string;
      emergencyRelation?: string;
      emergencyPhone?: string;
      joinedDate?: string;
      workStatus?: string;
      status?: "Aktif" | "Nonaktif";
      initialPin?: string;
      documents?: AccountDocumentItem[];
    };

    const name = (body.name ?? "").trim();
    const role = body.role === "Nahkoda" ? "Nahkoda" : "Kru";
    const ship = (body.ship ?? "").trim() || "KM Cahaya Timur";
    const contact = (body.contact ?? "").trim();
    const email = (body.email ?? "").trim();
    const jobTitle =
      (body.jobTitle ?? "").trim() ||
      (role === "Nahkoda" ? "Nahkoda (Kapten Kapal)" : "ABK Dek");
    const initialPin =
      (body.initialPin ?? "").trim() || generateInitialPassword();
    const status = body.status === "Nonaktif" ? "Nonaktif" : "Aktif";

    if (!name || !contact) {
      return Response.json(
        { error: "Nama lengkap dan nomor telepon wajib diisi." },
        { status: 400 }
      );
    }

    const accountCode =
      (body.accountCode ?? "").trim() || (await computeNextCode(role));
    const initials = makeInitials(name);
    const pinHash = hashSecret(initialPin);
    const nowTime = formatTimeLabel();

    const result = await execSql(
      `INSERT INTO crew_accounts (
        account_code, initials, full_name, role, job_title, vessel_name, contact, email,
        nik, birth_place, birth_date, gender, blood_type, address, village, district,
        ktp_file_name, ktp_verified, photo_uploaded,
        emergency_name, emergency_relation, emergency_phone,
        joined_date, work_status, pin_hash, initial_password_plain,
        password_changed, password_changed_at, email_sent_at,
        last_login_label, status, created_by, updated_by, updated_label,
        voyages_completed, crew_count_on_ship
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, ?,
        0, '', '',
        'Belum pernah login', ?, 'Admin Satria', 'Admin Satria', 'Hari ini',
        0, 6
      )`,
      [
        accountCode,
        initials,
        name,
        role,
        jobTitle,
        ship,
        contact,
        email,
        (body.nik ?? "").trim(),
        (body.birthPlace ?? "").trim(),
        (body.birthDate ?? "").trim(),
        (body.gender ?? "Laki-laki").trim(),
        (body.bloodType ?? "O").trim(),
        (body.address ?? "").trim(),
        (body.village ?? "").trim(),
        (body.district ?? "").trim(),
        (body.ktpFileName ?? "").trim(),
        body.ktpVerified === false ? 0 : 1,
        body.photoUploaded ? 1 : 0,
        (body.emergencyName ?? "").trim(),
        (body.emergencyRelation ?? "Istri").trim(),
        (body.emergencyPhone ?? "").trim(),
        (body.joinedDate ?? "11 Des 2026").trim(),
        (body.workStatus ?? "Aktif").trim(),
        pinHash,
        initialPin,
        status,
      ]
    );

    const docsToSave =
      Array.isArray(body.documents) && body.documents.length > 0
        ? body.documents
        : DEFAULT_DOCUMENTS;

    for (const doc of docsToSave) {
      await execSql(
        `INSERT INTO account_documents
          (account_code, doc_name, required_label, doc_number, valid_until, file_name, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          accountCode,
          doc.docName,
          doc.requiredLabel === "Opsional" ? "Opsional" : "Wajib",
          doc.docNumber ?? "",
          doc.validUntil ?? "",
          doc.fileName ?? "",
          doc.status ?? (doc.requiredLabel === "Opsional" ? "Opsional" : "Menyusul"),
        ]
      );
    }

    await execSql(
      "INSERT INTO account_activity_logs (account_code, title, time_label) VALUES (?, ?, ?)",
      [accountCode, "Akun dibuat oleh Admin Satria", `Hari ini, ${nowTime}`]
    );

    await recordActivity(
      "Admin",
      `Membuat akun ${role} ${name} (${accountCode}) untuk ${ship}`,
      "Akun"
    );

    return Response.json(
      {
        ok: true,
        account: {
          dbId: result.insertId,
          id: accountCode,
          initials,
          name,
          role,
          ship,
          contact,
          email,
          initialPassword: initialPin,
          passwordChanged: false,
          lastLogin: "Belum pernah login",
          status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: string }).code)
        : "";
    if (code === "ER_DUP_ENTRY") {
      return Response.json(
        { error: "ID akun tersebut sudah terdaftar." },
        { status: 409 }
      );
    }
    return Response.json(
      { error: "Gagal menyimpan akun baru ke database." },
      { status: 500 }
    );
  }
}
