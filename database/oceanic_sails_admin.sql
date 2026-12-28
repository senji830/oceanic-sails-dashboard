-- ============================================================
-- Database: oceanic_sails_admin (Laragon MySQL 8.4)
-- Panel Admin Pelabuhan Oceanic Sails
-- ============================================================

CREATE DATABASE IF NOT EXISTS `oceanic_sails_admin`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `oceanic_sails_admin`;

-- 1. Akun Admin Pelabuhan (untuk halaman Login & sesi)
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `admin_code` VARCHAR(32) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `initials` VARCHAR(4) NOT NULL DEFAULT 'SA',
  `role` ENUM('Super Admin', 'Admin Pelabuhan', 'Operator Dermaga', 'Petugas TPI & Keuangan') NOT NULL DEFAULT 'Admin Pelabuhan',
  `email` VARCHAR(120) NOT NULL DEFAULT '',
  `password_hash` VARCHAR(255) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admins_code` (`admin_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Sesi Login Admin
CREATE TABLE IF NOT EXISTS `admin_sessions` (
  `token` CHAR(64) NOT NULL,
  `admin_id` INT UNSIGNED NOT NULL,
  `remember_me` TINYINT(1) NOT NULL DEFAULT 0,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`token`),
  KEY `idx_admin_sessions_admin` (`admin_id`),
  KEY `idx_admin_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_admin_sessions_admin`
    FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2b. Sesi Login Mobile Nahkoda & Kru (hanya menyimpan SHA-256 hash token)
CREATE TABLE IF NOT EXISTS `crew_sessions` (
  `token_hash` CHAR(64) NOT NULL,
  `account_code` VARCHAR(20) NOT NULL,
  `role` ENUM('Nahkoda', 'Kru') NOT NULL,
  `vessel_name` VARCHAR(100) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`token_hash`),
  KEY `idx_crew_sessions_account` (`account_code`),
  KEY `idx_crew_sessions_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Data Master Kapal
CREATE TABLE IF NOT EXISTS `vessels` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `vessel_code` VARCHAR(32) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `status` ENUM('Melaut', 'Menunggu Izin', 'Bersandar', 'SOS') NOT NULL DEFAULT 'Bersandar',
  `radar_sub` VARCHAR(100) NULL DEFAULT NULL,
  `radar_x` INT NULL DEFAULT NULL,
  `radar_y` INT NULL DEFAULT NULL,
  `is_sos` TINYINT(1) NOT NULL DEFAULT 0,
  `in_radar` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_vessels_code` (`vessel_code`),
  UNIQUE KEY `uq_vessels_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Akun Nahkoda & Kru (Manajemen Akun + Profil Lengkap KTP & Penugasan)
CREATE TABLE IF NOT EXISTS `crew_accounts` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `account_code` CHAR(20) NOT NULL,
  `initials` VARCHAR(4) NOT NULL,
  `full_name` VARCHAR(100) NOT NULL,
  `role` ENUM('Nahkoda', 'Kru') NOT NULL,
  `job_title` VARCHAR(80) NOT NULL DEFAULT 'Nahkoda (Kapten Kapal)',
  `vessel_name` VARCHAR(100) NOT NULL,
  `contact` VARCHAR(30) NOT NULL,
  `email` VARCHAR(120) NOT NULL DEFAULT '',
  `nik` VARCHAR(32) NOT NULL DEFAULT '',
  `birth_place` VARCHAR(80) NOT NULL DEFAULT '',
  `birth_date` VARCHAR(40) NOT NULL DEFAULT '',
  `gender` VARCHAR(20) NOT NULL DEFAULT 'Laki-laki',
  `blood_type` VARCHAR(8) NOT NULL DEFAULT 'O',
  `address` VARCHAR(255) NOT NULL DEFAULT '',
  `village` VARCHAR(80) NOT NULL DEFAULT '',
  `district` VARCHAR(80) NOT NULL DEFAULT '',
  `ktp_file_name` VARCHAR(120) NOT NULL DEFAULT '',
  `ktp_verified` TINYINT(1) NOT NULL DEFAULT 1,
  `photo_uploaded` TINYINT(1) NOT NULL DEFAULT 0,
  `emergency_name` VARCHAR(100) NOT NULL DEFAULT '',
  `emergency_relation` VARCHAR(40) NOT NULL DEFAULT 'Istri',
  `emergency_phone` VARCHAR(30) NOT NULL DEFAULT '',
  `joined_date` VARCHAR(40) NOT NULL DEFAULT '02 Des 2026',
  `work_status` VARCHAR(30) NOT NULL DEFAULT 'Aktif',
  `pin_hash` VARCHAR(255) NOT NULL,
  `initial_password_plain` VARCHAR(64) NOT NULL DEFAULT 'Os7K-4mQ9-xR2',
  `password_changed` TINYINT(1) NOT NULL DEFAULT 0,
  `password_changed_at` VARCHAR(40) NOT NULL DEFAULT '',
  `email_sent_at` VARCHAR(40) NOT NULL DEFAULT '',
  `last_login_label` VARCHAR(60) NOT NULL DEFAULT 'Belum pernah login',
  `status` ENUM('Aktif', 'Nonaktif') NOT NULL DEFAULT 'Aktif',
  `created_by` VARCHAR(80) NOT NULL DEFAULT 'Admin Satria',
  `updated_by` VARCHAR(80) NOT NULL DEFAULT 'Admin Satria',
  `updated_label` VARCHAR(40) NOT NULL DEFAULT '08 Des 2026',
  `voyages_completed` INT UNSIGNED NOT NULL DEFAULT 0,
  `crew_count_on_ship` INT UNSIGNED NOT NULL DEFAULT 6,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_crew_accounts_code` (`account_code`),
  KEY `idx_crew_role_status` (`role`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Dokumen & Sertifikat Akun
CREATE TABLE IF NOT EXISTS `account_documents` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `account_code` VARCHAR(20) NOT NULL,
  `doc_name` VARCHAR(80) NOT NULL,
  `required_label` ENUM('Wajib', 'Opsional') NOT NULL DEFAULT 'Wajib',
  `doc_number` VARCHAR(60) NOT NULL DEFAULT '',
  `valid_until` VARCHAR(40) NOT NULL DEFAULT '',
  `file_name` VARCHAR(120) NOT NULL DEFAULT '',
  `status` VARCHAR(30) NOT NULL DEFAULT 'Menyusul',
  PRIMARY KEY (`id`),
  KEY `idx_account_docs_code` (`account_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Riwayat Pelayaran Akun
CREATE TABLE IF NOT EXISTS `account_voyages` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `account_code` VARCHAR(20) NOT NULL,
  `depart_date` VARCHAR(40) NOT NULL,
  `vessel_name` VARCHAR(100) NOT NULL,
  `duration_label` VARCHAR(30) NOT NULL,
  `catch_label` VARCHAR(30) NOT NULL,
  `status` ENUM('Sedang berlayar', 'Selesai') NOT NULL DEFAULT 'Selesai',
  PRIMARY KEY (`id`),
  KEY `idx_account_voyages_code` (`account_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Log Aktivitas Per Akun
CREATE TABLE IF NOT EXISTS `account_activity_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `account_code` VARCHAR(20) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `time_label` VARCHAR(60) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_account_logs_code` (`account_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Mercusuar Apung
CREATE TABLE IF NOT EXISTS `buoys` (
  `code` VARCHAR(16) NOT NULL,
  `location` VARCHAR(100) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `last_seen_label` VARCHAR(20) NOT NULL,
  `signal_bars` TINYINT UNSIGNED NOT NULL DEFAULT 4,
  `radar_x` INT NOT NULL,
  `radar_y` INT NOT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Izin Berlayar
CREATE TABLE IF NOT EXISTS `sailing_permits` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `vessel_name` VARCHAR(100) NOT NULL,
  `detail` VARCHAR(100) NOT NULL,
  `submitted_label` VARCHAR(60) NOT NULL,
  `status` ENUM('Menunggu', 'Disetujui', 'Ditolak') NOT NULL DEFAULT 'Menunggu',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Laporan Tangkapan
CREATE TABLE IF NOT EXISTS `catch_reports` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `vessel_name` VARCHAR(100) NOT NULL,
  `detail` VARCHAR(100) NOT NULL,
  `submitted_label` VARCHAR(60) NOT NULL,
  `status` ENUM('Tercatat', 'Perlu koreksi', 'Terverifikasi') NOT NULL DEFAULT 'Tercatat',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Isi BBM di Pelabuhan Lain
CREATE TABLE IF NOT EXISTS `fuel_refills` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `vessel_name` VARCHAR(100) NOT NULL,
  `port_name` VARCHAR(100) NOT NULL,
  `volume_label` VARCHAR(40) NOT NULL,
  `price_label` VARCHAR(40) NOT NULL,
  `proof_status` VARCHAR(30) NOT NULL DEFAULT 'Ada',
  `date_label` VARCHAR(60) NOT NULL,
  `status` ENUM('Perlu verifikasi', 'Terverifikasi') NOT NULL DEFAULT 'Perlu verifikasi',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Log Aktivitas Sistem & Admin
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `time_label` VARCHAR(20) NOT NULL,
  `actor` VARCHAR(80) NOT NULL,
  `activity` VARCHAR(255) NOT NULL,
  `category` VARCHAR(30) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL INTEGRASI PENUH MODUL DASHBOARD (PERSISTENSI MYSQL)
-- ============================================================

-- 13. Pengaturan Sistem (key-value JSON)
CREATE TABLE IF NOT EXISTS `app_settings` (
  `setting_key` VARCHAR(64) NOT NULL,
  `value_json` JSON NOT NULL,
  `updated_by` VARCHAR(80) NOT NULL DEFAULT 'Sistem',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Data Master Kapal Lengkap
CREATE TABLE IF NOT EXISTS `master_vessels` (
  `id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Di pelabuhan',
  `payload_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_master_vessels_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Data Master Mercusuar Apung Lengkap
CREATE TABLE IF NOT EXISTS `master_buoys` (
  `id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Aktif',
  `zone` VARCHAR(60) NOT NULL DEFAULT '',
  `payload_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_master_buoys_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Pengajuan Isi BBM & Verifikasi Bukti
CREATE TABLE IF NOT EXISTS `fuel_requests` (
  `id` VARCHAR(32) NOT NULL,
  `vessel_name` VARCHAR(120) NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Menunggu verifikasi',
  `station` VARCHAR(120) NOT NULL DEFAULT '',
  `volume_l` INT UNSIGNED NOT NULL DEFAULT 0,
  `price_per_l` INT UNSIGNED NOT NULL DEFAULT 12000,
  `payload_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_fuel_requests_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 17. Rekap Reimburse BBM per Kapal
CREATE TABLE IF NOT EXISTS `fuel_reimburse_recap` (
  `vessel_name` VARCHAR(120) NOT NULL,
  `payload_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`vessel_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 18. Rekam Izin Berlayar Lengkap
CREATE TABLE IF NOT EXISTS `permit_records` (
  `id` VARCHAR(32) NOT NULL,
  `vessel_name` VARCHAR(120) NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Menunggu',
  `payload_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_permit_records_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 19. Rekam Laporan Tangkapan Lengkap
CREATE TABLE IF NOT EXISTS `catch_report_records` (
  `id` VARCHAR(32) NOT NULL,
  `vessel_name` VARCHAR(120) NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Perlu verifikasi',
  `total_kg` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `payload_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_catch_report_records_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 20. Jadwal Pelayaran
CREATE TABLE IF NOT EXISTS `voyage_schedules` (
  `id` VARCHAR(32) NOT NULL,
  `vessel_name` VARCHAR(120) NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Draf',
  `depart_date` VARCHAR(40) NOT NULL DEFAULT '',
  `payload_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_voyage_schedules_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 21. SOS & Insiden
CREATE TABLE IF NOT EXISTS `sos_incidents` (
  `id` VARCHAR(32) NOT NULL,
  `vessel_name` VARCHAR(120) NOT NULL,
  `incident_type` VARCHAR(60) NOT NULL DEFAULT 'SOS',
  `status` VARCHAR(40) NOT NULL DEFAULT 'Aktif',
  `payload_json` JSON NOT NULL,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_sos_incidents_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 22. Catatan Pengeluaran Modal Operasional
CREATE TABLE IF NOT EXISTS `capital_expenses` (
  `id` VARCHAR(32) NOT NULL,
  `category` VARCHAR(40) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `amount_rp` BIGINT NOT NULL DEFAULT 0,
  `note` VARCHAR(255) NOT NULL DEFAULT '',
  `date_label` VARCHAR(40) NOT NULL DEFAULT 'Hari ini',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_capital_expenses_cat` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 23. State Modul Tambahan (Live Maps, Laporan & Statistik)
CREATE TABLE IF NOT EXISTS `module_state_store` (
  `module_key` VARCHAR(64) NOT NULL,
  `payload_json` JSON NOT NULL,
  `updated_by` VARCHAR(80) NOT NULL DEFAULT 'Sistem',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`module_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- SEED DATA AWAL
-- Akun login admin & operator default (semua kata sandi: admin123):
--   ADM-001 (Super Admin)       | admin (Admin Pelabuhan)
--   ADM-01  (Super Admin)       | OPR-02 (Operator Dermaga)
--   OPR-03  (Petugas TPI & Keuangan)
-- ============================================================

INSERT IGNORE INTO `admins` (`admin_code`, `full_name`, `initials`, `role`, `email`, `password_hash`, `is_active`) VALUES
  ('ADM-001', 'Super Admin Pelabuhan', 'SA', 'Super Admin', 'superadmin@oceanicsails.id', 'os_admin_salt_01:158bab135d320b4d971cb6f95222e48e17241b21e8c1ccc47e0bacad602c0c23c0ae3e558a5fbe9642d08341b6629443d920467648aefdd7887fee820b890c3f', 1),
  ('admin', 'Admin Pelabuhan Cilacap', 'AP', 'Admin Pelabuhan', 'admin.pelabuhan@oceanicsails.id', 'os_admin_salt_02:a54f3ce57d7a37caf8424519f7618e4701b93afe7995369222c3c38613ca83933de0bdabf2d4e50301926faa28a89d2565d5b6f48157142f2b0b725fbd72cb05', 1),
  ('ADM-01', 'Admin Utama', 'AU', 'Super Admin', 'admin.cilacap@oceanicsails.id', 'os_admin_salt_01:158bab135d320b4d971cb6f95222e48e17241b21e8c1ccc47e0bacad602c0c23c0ae3e558a5fbe9642d08341b6629443d920467648aefdd7887fee820b890c3f', 1),
  ('OPR-02', 'Raka Pratama', 'RP', 'Operator Dermaga', 'raka.dermaga@oceanicsails.id', 'os_admin_salt_02:a54f3ce57d7a37caf8424519f7618e4701b93afe7995369222c3c38613ca83933de0bdabf2d4e50301926faa28a89d2565d5b6f48157142f2b0b725fbd72cb05', 1),
  ('OPR-03', 'Nadia Kusuma', 'NK', 'Petugas TPI & Keuangan', 'nadia.tpi@oceanicsails.id', 'os_admin_salt_02:a54f3ce57d7a37caf8424519f7618e4701b93afe7995369222c3c38613ca83933de0bdabf2d4e50301926faa28a89d2565d5b6f48157142f2b0b725fbd72cb05', 1);

INSERT IGNORE INTO `vessels` (`vessel_code`, `name`, `status`, `radar_sub`, `radar_x`, `radar_y`, `is_sos`, `in_radar`) VALUES
  ('KPL-001', 'KM Samudra Jaya', 'SOS', 'SOS · 2 mnt lalu', 382, 344, 1, 1),
  ('KPL-002', 'KM Bahari 07', 'Melaut', 'Kapal · ke Selatan', 294, 178, 0, 1),
  ('KPL-003', 'KM Mutiara', 'Melaut', 'Kapal · ke Timur', 582, 156, 0, 1),
  ('KPL-004', 'KM Nusantara', 'Menunggu Izin', NULL, NULL, NULL, 0, 0),
  ('KPL-005', 'KM Laut Biru', 'Menunggu Izin', NULL, NULL, NULL, 0, 0),
  ('KPL-006', 'KM Sinar Harapan', 'Bersandar', NULL, NULL, NULL, 0, 0),
  ('KPL-007', 'KM Cakra Samudra', 'Bersandar', NULL, NULL, NULL, 0, 0),
  ('KPL-008', 'KM Mina Jaya', 'Bersandar', NULL, NULL, NULL, 0, 0),
  ('KPL-009', 'KM Cahaya Timur', 'Bersandar', NULL, NULL, NULL, 0, 0);

INSERT IGNORE INTO `crew_accounts`
  (`account_code`, `initials`, `full_name`, `role`, `vessel_name`, `contact`, `pin_hash`, `password_changed`, `last_login_label`, `status`)
VALUES
  ('555-001', 'BS', 'Budi Santoso', 'Nahkoda', 'KM Samudra Jaya', '0812-3456-7801', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 07.42', 'Aktif'),
  ('555-002', 'HP', 'Hadi Prasetyo', 'Nahkoda', 'KM Bahari 07', '0812-3456-7802', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Kemarin, 18.20', 'Aktif'),
  ('555-003', 'RH', 'Rizal Hidayat', 'Nahkoda', 'KM Mutiara', '0812-3456-7803', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 05.58', 'Aktif'),
  ('555-004', 'AS', 'Anwar Saputra', 'Nahkoda', 'KM Nusantara', '0812-3456-7804', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, '3 hari lalu', 'Aktif'),
  ('555-005', 'DK', 'Dedi Kurniawan', 'Nahkoda', 'KM Laut Biru', '0812-3456-7805', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 0, 'Belum pernah login', 'Aktif'),
  ('333-001', 'AG', 'Agus Setiawan', 'Kru', 'KM Samudra Jaya', '0813-2200-3301', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 07.45', 'Aktif'),
  ('333-002', 'RM', 'Rahmat Hidayat', 'Kru', 'KM Bahari 07', '0813-2200-3302', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 0, 'Belum pernah login', 'Aktif'),
  ('333-003', 'YM', 'Yusuf Maulana', 'Kru', 'KM Mutiara', '0813-2200-3303', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, '2 hari lalu', 'Nonaktif'),
  ('555-006', 'SW', 'Slamet Widodo', 'Nahkoda', 'KM Sinar Harapan', '0812-3456-7806', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 06.15', 'Aktif'),
  ('555-007', 'TH', 'Taufik Hidayat', 'Nahkoda', 'KM Cakra Samudra', '0812-3456-7807', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Kemarin, 19.05', 'Aktif'),
  ('555-008', 'BN', 'Bambang Nugroho', 'Nahkoda', 'KM Mina Jaya', '0812-3456-7808', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 08.10', 'Aktif'),
  ('333-004', 'FA', 'Fajar Ardiansyah', 'Kru', 'KM Samudra Jaya', '0813-2200-3304', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 07.50', 'Aktif'),
  ('333-005', 'IR', 'Irwan Ramadhan', 'Kru', 'KM Nusantara', '0813-2200-3305', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Kemarin, 14.30', 'Aktif'),
  ('333-006', 'HN', 'Hendra Nugraha', 'Kru', 'KM Laut Biru', '0813-2200-3306', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 0, 'Belum pernah login', 'Aktif'),
  ('333-007', 'DR', 'Dian Ramdani', 'Kru', 'KM Bahari 07', '0813-2200-3307', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, '4 hari lalu', 'Nonaktif'),
  ('333-008', 'RK', 'Rizky Kurnia', 'Kru', 'KM Mutiara', '0813-2200-3308', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 09.12', 'Aktif'),
  ('333-009', 'AW', 'Arif Wibowo', 'Kru', 'KM Nusantara', '0813-2200-3309', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Kemarin, 17.00', 'Aktif'),
  ('333-010', 'EP', 'Eko Prasetyo', 'Kru', 'KM Laut Biru', '0813-2200-3310', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 06.40', 'Aktif'),
  ('333-011', 'GS', 'Galih Santosa', 'Kru', 'KM Sinar Harapan', '0813-2200-3311', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Kemarin, 12.15', 'Aktif'),
  ('333-012', 'IK', 'Ilham Kusuma', 'Kru', 'KM Sinar Harapan', '0813-2200-3312', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 10.05', 'Aktif'),
  ('333-013', 'MR', 'Miftah Rahman', 'Kru', 'KM Cakra Samudra', '0813-2200-3313', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, '2 hari lalu', 'Aktif'),
  ('333-014', 'NS', 'Naufal Syahputra', 'Kru', 'KM Cakra Samudra', '0813-2200-3314', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 11.20', 'Aktif'),
  ('333-015', 'PW', 'Putra Wijaya', 'Kru', 'KM Mina Jaya', '0813-2200-3315', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Kemarin, 15.40', 'Aktif'),
  ('333-016', 'ZA', 'Zaki Alamsyah', 'Kru', 'KM Mina Jaya', '0813-2200-3316', 'os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f', 1, 'Hari ini, 13.00', 'Aktif');

INSERT IGNORE INTO `buoys` (`code`, `location`, `is_active`, `last_seen_label`, `signal_bars`, `radar_x`, `radar_y`) VALUES
  ('MA-01', 'Pantai Selatan 1', 1, '19.18', 4, 438, 170),
  ('MA-02', 'Pantai Selatan 2', 1, '19.18', 4, 512, 108),
  ('MA-03', 'Lepas Pantai Timur', 1, '19.18', 3, 642, 274),
  ('MA-04', 'Lepas Pantai Barat', 0, '18.30', 1, 256, 318),
  ('MA-05', 'Teluk Selatan', 1, '19.18', 4, 422, 312);

INSERT INTO `sailing_permits` (`id`, `vessel_name`, `detail`, `submitted_label`, `status`) VALUES
  (1, 'KM Bahari 07', '100 L · 6 kru', 'Hari ini 15.30', 'Menunggu'),
  (2, 'KM Mutiara', '150 L · 5 kru', 'Hari ini 15.10', 'Menunggu'),
  (3, 'KM Nusantara', '200 L · 7 kru', 'Hari ini 14.45', 'Menunggu'),
  (4, 'KM Laut Biru', '120 L · 5 kru', 'Hari ini 13.40', 'Menunggu')
ON DUPLICATE KEY UPDATE `vessel_name` = VALUES(`vessel_name`);

INSERT INTO `catch_reports` (`id`, `vessel_name`, `detail`, `submitted_label`, `status`) VALUES
  (1, 'KM Samudra Jaya', '124 kg · 3 tangki', 'Hari ini 18.20', 'Tercatat'),
  (2, 'KM Bahari 07', '96 kg · 2 tangki', 'Hari ini 17.50', 'Tercatat'),
  (3, 'KM Mutiara', '78 kg · 2 tangki', 'Hari ini 16.40', 'Perlu koreksi'),
  (4, 'KM Laut Biru', '84 kg · 2 tangki', 'Kemarin 21.15', 'Tercatat')
ON DUPLICATE KEY UPDATE `vessel_name` = VALUES(`vessel_name`);

INSERT INTO `fuel_refills` (`id`, `vessel_name`, `port_name`, `volume_label`, `price_label`, `proof_status`, `date_label`, `status`) VALUES
  (1, 'KM Nusantara', 'Pel. Pekalongan', '500 L', 'Rp 3,4 jt', 'Ada', 'Hari ini 14.20', 'Perlu verifikasi'),
  (2, 'KM Laut Biru', 'Pel. Tegal', '410 L', 'Rp 2,8 jt', 'Ada', 'Kemarin 20.15', 'Terverifikasi'),
  (3, 'KM Bahari 07', 'Pel. Tegal', '320 L', 'Rp 2,2 jt', 'Ada', 'Kemarin 16.40', 'Terverifikasi'),
  (4, 'KM Mutiara', 'Pel. Pekalongan', '300 L', 'Rp 2,0 jt', 'Ada', '2 hari lalu', 'Terverifikasi')
ON DUPLICATE KEY UPDATE `vessel_name` = VALUES(`vessel_name`);

INSERT INTO `activity_logs` (`id`, `time_label`, `actor`, `activity`, `category`) VALUES
  (1, '10.30', 'Admin', 'Izin berlayar KM Laut Biru disetujui', 'Izin'),
  (2, '12.15', 'Kru KM Nusantara', 'Isi BBM 500 L di Pelabuhan Pekalongan', 'BBM'),
  (3, '14.45', 'Nahkoda Rizal', 'Izin berlayar KM Mutiara diajukan', 'Izin'),
  (4, '16.20', 'Nahkoda Hadi', 'Laporan KM Bahari 07 dikirim dan dikunci', 'Laporan'),
  (5, '18.30', 'Sistem', 'Mercusuar MA-04 tidak terlaporkan', 'Sinyal'),
  (6, '19.16', 'Sistem', 'SOS diterima dari KM Samudra Jaya via MA-02', 'SOS')
ON DUPLICATE KEY UPDATE
  `time_label` = VALUES(`time_label`),
  `actor` = VALUES(`actor`),
  `activity` = VALUES(`activity`),
  `category` = VALUES(`category`);
