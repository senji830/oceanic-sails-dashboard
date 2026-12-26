import { connection, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { hashSecret } from "@/lib/auth";
import { execSql, formatTimeLabel, queryRows, recordActivity } from "@/lib/db";
import {
  DEFAULT_DOCUMENTS,
  generateInitialPassword,
  makeInitials,
  type AccountDocumentItem,
  type FullAccountProfile,
} from "@/lib/account-types";
import {
  assertPlainObject,
  assertValidOptionalEmail,
  readJsonObject,
  requireEnum,
  requireSafeId,
  requireText,
  safeDecodeParam,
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

function sanitizeDocumentsUpdate(rawDocs: unknown): AccountDocumentItem[] {
  if (!Array.isArray(rawDocs)) {
    throw new ValidationError("Daftar dokumen tidak valid.");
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

interface FullCrewDbRow extends RowDataPacket {
  id: number;
  account_code: string;
  initials: string;
  full_name: string;
  role: "Nahkoda" | "Kru";
  job_title: string;
  vessel_name: string;
  contact: string;
  email: string;
  nik: string;
  birth_place: string;
  birth_date: string;
  gender: string;
  blood_type: string;
  address: string;
  village: string;
  district: string;
  ktp_file_name: string;
  ktp_verified: number;
  photo_uploaded: number;
  emergency_name: string;
  emergency_relation: string;
  emergency_phone: string;
  joined_date: string;
  work_status: string;
  initial_password_plain: string;
  password_changed: number;
  password_changed_at: string;
  email_sent_at: string;
  last_login_label: string;
  status: "Aktif" | "Nonaktif";
  created_by: string;
  updated_by: string;
  updated_label: string;
  voyages_completed: number;
  crew_count_on_ship: number;
}

interface DocDbRow extends RowDataPacket {
  id: number;
  doc_name: string;
  required_label: "Wajib" | "Opsional";
  doc_number: string;
  valid_until: string;
  file_name: string;
  status: "Lengkap" | "Berakhir 40 hari" | "Menyusul" | "Opsional";
}

interface VoyageDbRow extends RowDataPacket {
  id: number;
  depart_date: string;
  vessel_name: string;
  duration_label: string;
  catch_label: string;
  status: "Sedang berlayar" | "Selesai";
}

interface ActivityDbRow extends RowDataPacket {
  id: number;
  title: string;
  time_label: string;
}

interface VesselNameRow extends RowDataPacket {
  name: string;
}

async function fetchFullProfile(accountCode: string): Promise<FullAccountProfile | null> {
  const rows = await queryRows<FullCrewDbRow>(
    "SELECT * FROM crew_accounts WHERE account_code = ? LIMIT 1",
    [accountCode]
  );
  if (rows.length === 0) return null;
  const r = rows[0];

  const [docs, voyages, activities] = await Promise.all([
    queryRows<DocDbRow>(
      "SELECT id, doc_name, required_label, doc_number, valid_until, file_name, status FROM account_documents WHERE account_code = ? ORDER BY id ASC",
      [accountCode]
    ),
    queryRows<VoyageDbRow>(
      "SELECT id, depart_date, vessel_name, duration_label, catch_label, status FROM account_voyages WHERE account_code = ? ORDER BY id ASC",
      [accountCode]
    ),
    queryRows<ActivityDbRow>(
      "SELECT id, title, time_label FROM account_activity_logs WHERE account_code = ? ORDER BY id DESC LIMIT 12",
      [accountCode]
    ),
  ]);

  const mappedDocs: AccountDocumentItem[] =
    docs.length > 0
      ? docs.map((d) => ({
          id: d.id,
          docName: d.doc_name,
          requiredLabel: d.required_label,
          docNumber: d.doc_number,
          validUntil: d.valid_until,
          fileName: d.file_name,
          status: d.status,
        }))
      : DEFAULT_DOCUMENTS.map((d) => ({ ...d }));

  const mappedActivities =
    activities.length > 0
      ? activities.map((a) => ({ id: a.id, title: a.title, timeLabel: a.time_label }))
      : [
          {
            title: `Akun dibuat oleh ${r.created_by || "Admin Satria"}`,
            timeLabel: r.joined_date || "02 Des 2026",
          },
        ];

  return {
    dbId: r.id,
    id: r.account_code,
    initials: r.initials,
    name: r.full_name,
    role: r.role,
    jobTitle: r.job_title || (r.role === "Nahkoda" ? "Nahkoda (Kapten Kapal)" : "ABK Dek"),
    ship: r.vessel_name,
    contact: r.contact,
    email: r.email,
    nik: r.nik,
    birthPlace: r.birth_place,
    birthDate: r.birth_date,
    gender: r.gender,
    bloodType: r.blood_type,
    address: r.address,
    village: r.village,
    district: r.district,
    ktpFileName: r.ktp_file_name,
    ktpVerified: Boolean(r.ktp_verified),
    photoUploaded: Boolean(r.photo_uploaded),
    emergencyName: r.emergency_name,
    emergencyRelation: r.emergency_relation,
    emergencyPhone: r.emergency_phone,
    joinedDate: r.joined_date,
    workStatus: r.work_status,
    initialPassword: r.initial_password_plain || "Os7K-4mQ9-xR2",
    passwordChanged: Boolean(r.password_changed),
    passwordChangedAt: r.password_changed_at,
    emailSentAt: r.email_sent_at,
    lastLogin: r.last_login_label,
    status: r.status,
    createdBy: r.created_by || "Admin Satria",
    updatedBy: r.updated_by || "Admin Satria",
    updatedLabel: r.updated_label || "08 Des 2026",
    voyagesCompleted: Number(r.voyages_completed ?? 0),
    crewCountOnShip: Number(r.crew_count_on_ship ?? 6),
    documents: mappedDocs,
    voyages: voyages.map((v) => ({
      id: v.id,
      departDate: v.depart_date,
      vesselName: v.vessel_name,
      durationLabel: v.duration_label,
      catchLabel: v.catch_label,
      status: v.status,
    })),
    activities: mappedActivities,
  };
}

export async function GET(
  _request: NextRequest,
  ctx: RouteContext<"/api/accounts/[id]">
) {
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const { id } = await ctx.params;
    const decoded = safeDecodeParam(id);
    if (!decoded) {
      return Response.json(
        { ok: false, error: "ID akun tidak valid." },
        { status: 400 }
      );
    }
    const accountCode = requireSafeId(decoded, "ID akun");
    const [account, vessels] = await Promise.all([
      fetchFullProfile(accountCode),
      queryRows<VesselNameRow>("SELECT name FROM vessels ORDER BY id ASC"),
    ]);

    if (!account) {
      return Response.json(
        { ok: false, error: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    return Response.json({
      ok: true,
      account,
      vessels: vessels.map((v) => v.name),
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return Response.json(
      { ok: false, error: "Gagal memuat detail akun dari database." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  ctx: RouteContext<"/api/accounts/[id]">
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const { id } = await ctx.params;
    const decoded = safeDecodeParam(id);
    if (!decoded) {
      return Response.json(
        { ok: false, error: "ID akun tidak valid." },
        { status: 400 }
      );
    }
    const accountCode = requireSafeId(decoded, "ID akun");

    const current = await fetchFullProfile(accountCode);
    if (!current) {
      return Response.json(
        { ok: false, error: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = await readJsonObject(request, { maxBytes: 64 * 1024 });
    const action =
      body.action === undefined
        ? "edit"
        : requireEnum(
            body.action,
            ["edit", "reset_password", "toggle_status", "send_email"] as const,
            "Aksi pembaruan akun"
          );

    const nowTime = formatTimeLabel();

    if (action === "reset_password") {
      const nextPin = sanitizeText(body.newPin, 64) || generateInitialPassword();
      const pinHash = hashSecret(nextPin);
      await execSql(
        `UPDATE crew_accounts
         SET pin_hash = ?, initial_password_plain = ?, password_changed = 0, password_changed_at = ''
         WHERE account_code = ?`,
        [pinHash, nextPin, accountCode]
      );
      await execSql(
        "INSERT INTO account_activity_logs (account_code, title, time_label) VALUES (?, ?, ?)",
        [accountCode, `Kata sandi direset oleh ${admin.fullName}`, `Hari ini, ${nowTime}`]
      );
      await recordActivity(
        admin.fullName,
        `Reset kata sandi akun ${current.name} (${accountCode})`,
        "Akun"
      );
    } else if (action === "send_email") {
      const candidateEmail =
        body.email !== undefined
          ? assertValidOptionalEmail(body.email, "Email")
          : current.email;
      const nextEmail = candidateEmail || current.email;
      if (!nextEmail) {
        throw new ValidationError("Alamat email akun belum diisi.");
      }
      const sentDate = `Hari ini, ${nowTime}`;
      await execSql(
        "UPDATE crew_accounts SET email = ?, email_sent_at = ? WHERE account_code = ?",
        [nextEmail, sentDate, accountCode]
      );
      await execSql(
        "INSERT INTO account_activity_logs (account_code, title, time_label) VALUES (?, ?, ?)",
        [
          accountCode,
          `Email akun terkirim ke ${nextEmail}`,
          `Hari ini, ${nowTime}`,
        ]
      );
      await recordActivity(
        admin.fullName,
        `Mengirim email kredensial akun ${current.name} (${accountCode})`,
        "Akun"
      );
    } else if (action === "toggle_status") {
      const nextStatus = current.status === "Aktif" ? "Nonaktif" : "Aktif";
      await execSql(
        "UPDATE crew_accounts SET status = ?, updated_by = ?, updated_label = ? WHERE account_code = ?",
        [nextStatus, admin.fullName, `Hari ini, ${nowTime}`, accountCode]
      );
      await execSql(
        "INSERT INTO account_activity_logs (account_code, title, time_label) VALUES (?, ?, ?)",
        [
          accountCode,
          `Status akun diubah menjadi ${nextStatus}`,
          `Hari ini, ${nowTime}`,
        ]
      );
      await recordActivity(
        admin.fullName,
        `Status akun ${current.name} (${accountCode}) diubah ke ${nextStatus}`,
        "Akun"
      );
    } else {
      const nextName =
        body.name !== undefined
          ? requireText(body.name, "Nama lengkap", 2, 120)
          : current.name;
      const nextRole =
        body.role !== undefined
          ? requireEnum(body.role, ["Nahkoda", "Kru"] as const, "Peran")
          : current.role;
      const nextJobTitle =
        sanitizeText(body.jobTitle, 100) || current.jobTitle;
      const nextShip = sanitizeText(body.ship, 120) || current.ship;
      const nextContact =
        body.contact !== undefined
          ? requireText(body.contact, "Nomor telepon", 5, 40)
          : current.contact;
      const nextEmail =
        body.email !== undefined
          ? assertValidOptionalEmail(body.email, "Email")
          : current.email;
      const nextStatus =
        body.status !== undefined
          ? requireEnum(body.status, ["Aktif", "Nonaktif"] as const, "Status akun")
          : current.status;
      const nextInitials = makeInitials(nextName);
      const docsUpdate =
        body.documents !== undefined
          ? sanitizeDocumentsUpdate(body.documents)
          : null;

      await execSql(
        `UPDATE crew_accounts SET
          full_name = ?, initials = ?, role = ?, job_title = ?, vessel_name = ?,
          contact = ?, email = ?, nik = ?, birth_place = ?, birth_date = ?,
          gender = ?, blood_type = ?, address = ?, village = ?, district = ?,
          ktp_file_name = ?, ktp_verified = ?, photo_uploaded = ?,
          emergency_name = ?, emergency_relation = ?, emergency_phone = ?,
          joined_date = ?, work_status = ?, status = ?, updated_by = ?, updated_label = ?
         WHERE account_code = ?`,
        [
          nextName,
          nextInitials,
          nextRole,
          nextJobTitle,
          nextShip,
          nextContact,
          nextEmail,
          body.nik !== undefined ? sanitizeText(body.nik, 32) : current.nik,
          body.birthPlace !== undefined ? sanitizeText(body.birthPlace, 80) : current.birthPlace,
          body.birthDate !== undefined ? sanitizeText(body.birthDate, 40) : current.birthDate,
          body.gender !== undefined ? sanitizeText(body.gender, 30) : current.gender,
          body.bloodType !== undefined ? sanitizeText(body.bloodType, 10) : current.bloodType,
          body.address !== undefined ? sanitizeText(body.address, 255) : current.address,
          body.village !== undefined ? sanitizeText(body.village, 80) : current.village,
          body.district !== undefined ? sanitizeText(body.district, 80) : current.district,
          body.ktpFileName !== undefined ? sanitizeText(body.ktpFileName, 180) : current.ktpFileName,
          body.ktpVerified !== undefined
            ? body.ktpVerified
              ? 1
              : 0
            : current.ktpVerified
            ? 1
            : 0,
          body.photoUploaded !== undefined
            ? body.photoUploaded
              ? 1
              : 0
            : current.photoUploaded
            ? 1
            : 0,
          body.emergencyName !== undefined ? sanitizeText(body.emergencyName, 120) : current.emergencyName,
          body.emergencyRelation !== undefined ? sanitizeText(body.emergencyRelation, 60) : current.emergencyRelation,
          body.emergencyPhone !== undefined ? sanitizeText(body.emergencyPhone, 40) : current.emergencyPhone,
          body.joinedDate !== undefined ? sanitizeText(body.joinedDate, 40) : current.joinedDate,
          body.workStatus !== undefined ? sanitizeText(body.workStatus, 40) : current.workStatus,
          nextStatus,
          admin.fullName,
          `Hari ini, ${nowTime}`,
          accountCode,
        ]
      );

      if (docsUpdate) {
        await execSql("DELETE FROM account_documents WHERE account_code = ?", [
          accountCode,
        ]);
        for (const doc of docsUpdate) {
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
      }

      await execSql(
        "INSERT INTO account_activity_logs (account_code, title, time_label) VALUES (?, ?, ?)",
        [accountCode, `Data akun diperbarui oleh ${admin.fullName}`, `Hari ini, ${nowTime}`]
      );
      await recordActivity(
        admin.fullName,
        `Memperbarui data akun ${nextName} (${accountCode})`,
        "Akun"
      );
    }

    const updated = await fetchFullProfile(accountCode);
    return Response.json({ ok: true, account: updated });
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return Response.json(
      { ok: false, error: "Gagal memperbarui akun di database." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  ctx: RouteContext<"/api/accounts/[id]">
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const { id } = await ctx.params;
    const decoded = safeDecodeParam(id);
    if (!decoded) {
      return Response.json(
        { ok: false, error: "ID akun tidak valid." },
        { status: 400 }
      );
    }
    const accountCode = requireSafeId(decoded, "ID akun");

    await execSql("DELETE FROM account_documents WHERE account_code = ?", [
      accountCode,
    ]);
    await execSql("DELETE FROM account_voyages WHERE account_code = ?", [
      accountCode,
    ]);
    await execSql("DELETE FROM account_activity_logs WHERE account_code = ?", [
      accountCode,
    ]);

    const result = await execSql(
      "DELETE FROM crew_accounts WHERE account_code = ?",
      [accountCode]
    );
    if (result.affectedRows === 0) {
      return Response.json(
        { ok: false, error: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    await recordActivity(admin.fullName, `Menghapus akun ${accountCode}`, "Akun");
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return Response.json(
      { ok: false, error: "Gagal menghapus akun dari database." },
      { status: 500 }
    );
  }
}
