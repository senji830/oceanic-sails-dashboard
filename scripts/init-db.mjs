import fs from "fs";
import path from "path";
import mysql from "mysql2/promise";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const CREW_EXTRA_COLUMNS = [
  ["job_title", "VARCHAR(80) NOT NULL DEFAULT 'Nahkoda (Kapten Kapal)'"],
  ["email", "VARCHAR(120) NOT NULL DEFAULT ''"],
  ["nik", "VARCHAR(32) NOT NULL DEFAULT ''"],
  ["birth_place", "VARCHAR(80) NOT NULL DEFAULT ''"],
  ["birth_date", "VARCHAR(40) NOT NULL DEFAULT ''"],
  ["gender", "VARCHAR(20) NOT NULL DEFAULT 'Laki-laki'"],
  ["blood_type", "VARCHAR(8) NOT NULL DEFAULT 'O'"],
  ["address", "VARCHAR(255) NOT NULL DEFAULT ''"],
  ["village", "VARCHAR(80) NOT NULL DEFAULT ''"],
  ["district", "VARCHAR(80) NOT NULL DEFAULT ''"],
  ["ktp_file_name", "VARCHAR(120) NOT NULL DEFAULT ''"],
  ["ktp_verified", "TINYINT(1) NOT NULL DEFAULT 1"],
  ["photo_uploaded", "TINYINT(1) NOT NULL DEFAULT 0"],
  ["emergency_name", "VARCHAR(100) NOT NULL DEFAULT ''"],
  ["emergency_relation", "VARCHAR(40) NOT NULL DEFAULT 'Istri'"],
  ["emergency_phone", "VARCHAR(30) NOT NULL DEFAULT ''"],
  ["joined_date", "VARCHAR(40) NOT NULL DEFAULT '02 Des 2026'"],
  ["work_status", "VARCHAR(30) NOT NULL DEFAULT 'Aktif'"],
  ["initial_password_plain", "VARCHAR(64) NOT NULL DEFAULT 'Os7K-4mQ9-xR2'"],
  ["password_changed_at", "VARCHAR(40) NOT NULL DEFAULT ''"],
  ["email_sent_at", "VARCHAR(40) NOT NULL DEFAULT ''"],
  ["created_by", "VARCHAR(80) NOT NULL DEFAULT 'Admin Satria'"],
  ["updated_by", "VARCHAR(80) NOT NULL DEFAULT 'Admin Satria'"],
  ["updated_label", "VARCHAR(40) NOT NULL DEFAULT '08 Des 2026'"],
  ["voyages_completed", "INT UNSIGNED NOT NULL DEFAULT 0"],
  ["crew_count_on_ship", "INT UNSIGNED NOT NULL DEFAULT 6"],
];

async function ensureColumns(conn, dbName) {
  const [cols] = await conn.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'crew_accounts'`,
    [dbName]
  );
  const existing = new Set(cols.map((c) => c.COLUMN_NAME));
  for (const [colName, colDef] of CREW_EXTRA_COLUMNS) {
    if (!existing.has(colName)) {
      await conn.query(`ALTER TABLE crew_accounts ADD COLUMN \`${colName}\` ${colDef}`);
    }
  }

  // Upgrade admins table for operator roles and email
  const [adminCols] = await conn.execute(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'admins'`,
    [dbName]
  );
  const existingAdminCols = new Set(adminCols.map((c) => c.COLUMN_NAME));
  await conn.query(
    `ALTER TABLE admins MODIFY COLUMN \`role\` ENUM('Super Admin', 'Admin Pelabuhan', 'Operator Dermaga', 'Petugas TPI & Keuangan') NOT NULL DEFAULT 'Admin Pelabuhan'`
  );
  if (!existingAdminCols.has("email")) {
    await conn.query(
      `ALTER TABLE admins ADD COLUMN \`email\` VARCHAR(120) NOT NULL DEFAULT '' AFTER \`role\``
    );
  }
  await conn.execute(
    `UPDATE admins SET email = 'superadmin@oceanicsails.id' WHERE admin_code = 'ADM-001' AND email = ''`
  );
  await conn.execute(
    `UPDATE admins SET email = 'admin.pelabuhan@oceanicsails.id' WHERE admin_code = 'admin' AND email = ''`
  );
  await conn.query(
    `INSERT IGNORE INTO admins (admin_code, full_name, initials, role, email, password_hash, is_active) VALUES
      ('ADM-01', 'Admin Utama', 'AU', 'Super Admin', 'admin.cilacap@oceanicsails.id', 'os_admin_salt_01:158bab135d320b4d971cb6f95222e48e17241b21e8c1ccc47e0bacad602c0c23c0ae3e558a5fbe9642d08341b6629443d920467648aefdd7887fee820b890c3f', 1),
      ('OPR-02', 'Raka Pratama', 'RP', 'Operator Dermaga', 'raka.dermaga@oceanicsails.id', 'os_admin_salt_02:a54f3ce57d7a37caf8424519f7618e4701b93afe7995369222c3c38613ca83933de0bdabf2d4e50301926faa28a89d2565d5b6f48157142f2b0b725fbd72cb05', 1),
      ('OPR-03', 'Nadia Kusuma', 'NK', 'Petugas TPI & Keuangan', 'nadia.tpi@oceanicsails.id', 'os_admin_salt_02:a54f3ce57d7a37caf8424519f7618e4701b93afe7995369222c3c38613ca83933de0bdabf2d4e50301926faa28a89d2565d5b6f48157142f2b0b725fbd72cb05', 1)`
  );
}

async function seedRichProfiles(conn) {
  // Update Budi Santoso (555-001) to match exact Detail Akun & Edit Akun reference
  await conn.execute(
    `UPDATE crew_accounts SET
      job_title = 'Nahkoda (Kapten Kapal)',
      email = 'budi.santoso@email.com',
      nik = '3301011203780001',
      birth_place = 'Cilacap',
      birth_date = '12 Mar 1978',
      gender = 'Laki-laki',
      blood_type = 'B',
      address = 'Jl. Kakap No. 7 RT 02 RW 04, Sidakaya',
      village = 'Sidakaya',
      district = 'Cilacap Selatan',
      ktp_file_name = 'ktp-budi.jpg',
      ktp_verified = 1,
      photo_uploaded = 1,
      emergency_name = 'Sri Wahyuni',
      emergency_relation = 'Istri',
      emergency_phone = '0813-5500-1201',
      joined_date = '02 Des 2026',
      work_status = 'Aktif',
      password_changed_at = '03 Des 2026, 08.14',
      email_sent_at = '02 Des 2026',
      created_by = 'Admin Satria',
      updated_by = 'Admin Satria',
      updated_label = '08 Des 2026',
      voyages_completed = 24,
      crew_count_on_ship = 6
     WHERE account_code = '555-001'`
  );

  // Fill sensible defaults for other accounts whose email/nik are empty
  const [rows] = await conn.execute(
    "SELECT id, account_code, full_name, role, vessel_name FROM crew_accounts WHERE email = '' OR nik = ''"
  );
  for (const row of rows) {
    const slug = row.full_name.toLowerCase().replace(/[^a-z0-9]+/g, ".");
    const jobTitle = row.role === "Nahkoda" ? "Nahkoda (Kapten Kapal)" : "ABK Dek";
    const nik = `330101${String(1000000000 + row.id * 137).slice(0, 10)}`;
    await conn.execute(
      `UPDATE crew_accounts SET
        job_title = ?,
        email = ?,
        nik = ?,
        birth_place = 'Cilacap',
        birth_date = '14 Mei 1988',
        gender = 'Laki-laki',
        blood_type = 'O',
        address = 'Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan',
        village = 'Tegal Kamulyan',
        district = 'Cilacap Selatan',
        ktp_file_name = ?,
        ktp_verified = 1,
        emergency_name = 'Keluarga Terdekat',
        emergency_relation = 'Istri',
        emergency_phone = '0813-5500-9900',
        joined_date = '02 Des 2026',
        email_sent_at = '02 Des 2026',
        voyages_completed = ?
       WHERE id = ?`,
      [
        jobTitle,
        `${slug}@email.com`,
        nik,
        `ktp-${slug.split(".")[0]}.jpg`,
        row.role === "Nahkoda" ? 14 : 9,
        row.id,
      ]
    );
  }

  // Seed documents for 555-001 if not present
  const [budiDocs] = await conn.execute(
    "SELECT COUNT(*) AS cnt FROM account_documents WHERE account_code = '555-001'"
  );
  if (Number(budiDocs[0].cnt) === 0) {
    await conn.query(
      `INSERT INTO account_documents (account_code, doc_name, required_label, doc_number, valid_until, file_name, status) VALUES
        ('555-001', 'Buku Pelaut', 'Wajib', 'A-9123456', '14 Agu 2027', 'buku-pelaut.pdf', 'Lengkap'),
        ('555-001', 'Sertifikat Keahlian', 'Wajib', 'SK-2281/CLP', '20 Jan 2027', 'sertifikat-keahlian.pdf', 'Berakhir 40 hari'),
        ('555-001', 'BPJS Ketenagakerjaan', 'Wajib', '1234567890', '31 Des 2027', 'bpjs-budi.pdf', 'Lengkap'),
        ('555-001', 'Kartu Keluarga', 'Opsional', '', '', '', 'Opsional'),
        ('555-001', 'NPWP', 'Opsional', '', '', '', 'Opsional')`
    );
  }

  // Seed voyages for 555-001 if not present
  const [budiVoyages] = await conn.execute(
    "SELECT COUNT(*) AS cnt FROM account_voyages WHERE account_code = '555-001'"
  );
  if (Number(budiVoyages[0].cnt) === 0) {
    await conn.query(
      `INSERT INTO account_voyages (account_code, depart_date, vessel_name, duration_label, catch_label, status) VALUES
        ('555-001', '08 Des 2026', 'KM Samudra Jaya', '-', '-', 'Sedang berlayar'),
        ('555-001', '28 Nov 2026', 'KM Samudra Jaya', '9 hari', '1,8 ton', 'Selesai'),
        ('555-001', '14 Nov 2026', 'KM Samudra Jaya', '11 hari', '2,3 ton', 'Selesai'),
        ('555-001', '30 Okt 2026', 'KM Samudra Jaya', '10 hari', '2,0 ton', 'Selesai'),
        ('555-001', '15 Okt 2026', 'KM Samudra Jaya', '12 hari', '2,6 ton', 'Selesai')`
    );
  }

  // Seed account activity logs for 555-001 if not present
  const [budiLogs] = await conn.execute(
    "SELECT COUNT(*) AS cnt FROM account_activity_logs WHERE account_code = '555-001'"
  );
  if (Number(budiLogs[0].cnt) === 0) {
    await conn.query(
      `INSERT INTO account_activity_logs (account_code, title, time_label) VALUES
        ('555-001', 'Akun dibuat oleh Admin Satria', '02 Des 2026'),
        ('555-001', 'Email akun terkirim oleh Admin Satria', '02 Des 2026'),
        ('555-001', 'Mengganti kata sandi awal', '03 Des 2026'),
        ('555-001', 'Mengesahkan laporan tangkapan', '08 Des 2026'),
        ('555-001', 'Login dari ponsel', 'Hari ini 07.42')`
    );
  }
}

async function main() {
  loadEnvLocal();

  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || 3306);
  const user = process.env.DB_USER || "root";
  const password = process.env.DB_PASSWORD ?? "";
  const dbName = process.env.DB_NAME || "oceanic_sails_admin";
  const sslRaw = (process.env.DB_SSL || "").trim().toLowerCase();
  const ssl =
    sslRaw === "true" || sslRaw === "1"
      ? { rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false" }
      : undefined;

  const sqlPath = path.join(process.cwd(), "database", "oceanic_sails_admin.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");

  const conn = await mysql.createConnection({
    host,
    port,
    user,
    password,
    ssl,
    multipleStatements: true,
    charset: "utf8mb4",
  });

  try {
    // Jika database & tabel admins sudah ada, perluas kolom terlebih dulu sebelum menjalankan seed SQL
    const [dbs] = await conn.execute(
      "SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = ?",
      [dbName]
    );
    if (dbs.length > 0) {
      const [tbls] = await conn.execute(
        "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'admins'",
        [dbName]
      );
      if (tbls.length > 0) {
        await conn.changeUser({ database: dbName });
        const [adminCols] = await conn.execute(
          `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'admins'`,
          [dbName]
        );
        const existingAdminCols = new Set(adminCols.map((c) => c.COLUMN_NAME));
        await conn.query(
          `ALTER TABLE admins MODIFY COLUMN \`role\` ENUM('Super Admin', 'Admin Pelabuhan', 'Operator Dermaga', 'Petugas TPI & Keuangan') NOT NULL DEFAULT 'Admin Pelabuhan'`
        );
        if (!existingAdminCols.has("email")) {
          await conn.query(
            `ALTER TABLE admins ADD COLUMN \`email\` VARCHAR(120) NOT NULL DEFAULT '' AFTER \`role\``
          );
        }
      }
    }

    await conn.query(sql);
    await conn.changeUser({ database: dbName });
    await ensureColumns(conn, dbName);
    await seedRichProfiles(conn);
    console.log("Database oceanic_sails_admin berhasil diperbarui dan di-seed di MySQL Laragon.");
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error("Gagal inisialisasi database:", err.message);
  process.exit(1);
});
