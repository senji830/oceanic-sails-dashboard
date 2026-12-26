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
import {
  assertPlainObject,
  assertValidOptionalEmail,
  readJsonObject,
  requireEnum,
  requireSafeId,
  requireText,
  sanitizeText,
  ValidationError,
  validationErrorResponse,
} from "@/lib/security";

const ALLOWED_DOC_STATUSES = [
  "Lengkap",
  "Berakhir 40 hari",
  "Menyusul",
  "Opsional",
] as const;

function sanitizeDocuments(rawDocs: unknown): AccountDocumentItem[] {
  if (!Array.isArray(rawDocs) || rawDocs.length === 0) {
    return DEFAULT_DOCUMENTS;
  }
  if (rawDocs.length > 25) {
    throw new ValidationError("Jumlah dokumen melebihi batas maksimum (25).");
  }
  return rawDocs.map((entry, idx) => {
    const obj = assertPlainObject(entry, `Dokumen #${idx + 1}`);
    const requiredLabel =
      obj.requiredLabel === "Opsional" ? "Opsional" : "Wajib";
    const fallbackStatus =
      requiredLabel === "Opsional" ? "Opsional" : "Menyusul";
    const status =
      typeof obj.status === "string" &&
      (ALLOWED_DOC_STATUSES as readonly string[]).includes(obj.status)
        ? (obj.status as AccountDocumentItem["status"])
        : fallbackStatus;
    return {
      docName: requireText(obj.docName, `Nama dokumen #${idx + 1}`, 1, 120),
      requiredLabel,
      docNumber: sanitizeText(obj.docNumber, 80),
      validUntil: sanitizeText(obj.validUntil, 40),
      fileName: sanitizeText(obj.fileName, 180),
      status,
    };
  });
}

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
  } catch {
    return Response.json(
      { ok: false, error: "Gagal memuat data akun dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const body = await readJsonObject(request, { maxBytes: 64 * 1024 });

    const name = requireText(body.name, "Nama lengkap", 2, 120);
    const contact = requireText(body.contact, "Nomor telepon", 5, 40);
    const role =
      body.role === undefined
        ? "Kru"
        : requireEnum(body.role, ["Nahkoda", "Kru"] as const, "Peran");
    const ship = sanitizeText(body.ship, 120, "KM Cahaya Timur") || "KM Cahaya Timur";
    const email = assertValidOptionalEmail(body.email, "Email");
    const jobTitle =
      sanitizeText(body.jobTitle, 100) ||
      (role === "Nahkoda" ? "Nahkoda (Kapten Kapal)" : "ABK Dek");
    const initialPin =
      sanitizeText(body.initialPin, 64) || generateInitialPassword();
    const status =
      body.status === undefined
        ? "Aktif"
        : requireEnum(body.status, ["Aktif", "Nonaktif"] as const, "Status akun");

    const customCode = sanitizeText(body.accountCode, 64);
    const accountCode = customCode
      ? requireSafeId(customCode, "ID akun")
      : await computeNextCode(role);
    const initials = makeInitials(name);
    const pinHash = hashSecret(initialPin);
    const nowTime = formatTimeLabel();
    const docsToSave = sanitizeDocuments(body.documents);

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
        'Belum pernah login', ?, ?, ?, 'Hari ini',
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
        sanitizeText(body.nik, 32),
        sanitizeText(body.birthPlace, 80),
        sanitizeText(body.birthDate, 40),
        sanitizeText(body.gender, 30, "Laki-laki") || "Laki-laki",
        sanitizeText(body.bloodType, 10, "O") || "O",
        sanitizeText(body.address, 255),
        sanitizeText(body.village, 80),
        sanitizeText(body.district, 80),
        sanitizeText(body.ktpFileName, 180),
        body.ktpVerified === false ? 0 : 1,
        body.photoUploaded ? 1 : 0,
        sanitizeText(body.emergencyName, 120),
        sanitizeText(body.emergencyRelation, 60, "Istri") || "Istri",
        sanitizeText(body.emergencyPhone, 40),
        sanitizeText(body.joinedDate, 40, "11 Des 2026") || "11 Des 2026",
        sanitizeText(body.workStatus, 40, "Aktif") || "Aktif",
        pinHash,
        initialPin,
        status,
        admin.fullName,
        admin.fullName,
      ]
    );

    for (const doc of docsToSave) {
      await execSql(
        `INSERT INTO account_documents
          (account_code, doc_name, required_label, doc_number, valid_until, file_name, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          accountCode,
          doc.docName,
          doc.requiredLabel,
          doc.docNumber,
          doc.validUntil,
          doc.fileName,
          doc.status,
        ]
      );
    }

    await execSql(
      "INSERT INTO account_activity_logs (account_code, title, time_label) VALUES (?, ?, ?)",
      [accountCode, `Akun dibuat oleh ${admin.fullName}`, `Hari ini, ${nowTime}`]
    );

    await recordActivity(
      admin.fullName,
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
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    const code =
      error && typeof error === "object" && "code" in error
        ? String((error as { code?: string }).code)
        : "";
    if (code === "ER_DUP_ENTRY") {
      return Response.json(
        { ok: false, error: "ID akun tersebut sudah terdaftar." },
        { status: 409 }
      );
    }
    return Response.json(
      { ok: false, error: "Gagal menyimpan akun baru ke database." },
      { status: 500 }
    );
  }
}
