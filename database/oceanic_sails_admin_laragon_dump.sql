-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: oceanic_sails_admin
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `oceanic_sails_admin`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `oceanic_sails_admin` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `oceanic_sails_admin`;

--
-- Table structure for table `account_activity_logs`
--

DROP TABLE IF EXISTS `account_activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `account_activity_logs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `account_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `time_label` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_account_logs_code` (`account_code`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `account_documents`
--

DROP TABLE IF EXISTS `account_documents`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `account_documents` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `account_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `doc_name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `required_label` enum('Wajib','Opsional') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Wajib',
  `doc_number` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `valid_until` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `file_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Menyusul',
  PRIMARY KEY (`id`),
  KEY `idx_account_docs_code` (`account_code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `account_voyages`
--

DROP TABLE IF EXISTS `account_voyages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `account_voyages` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `account_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `depart_date` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `vessel_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration_label` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `catch_label` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Sedang berlayar','Selesai') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Selesai',
  PRIMARY KEY (`id`),
  KEY `idx_account_voyages_code` (`account_code`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_logs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `time_label` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `actor` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activity` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=41 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `admin_sessions`
--

DROP TABLE IF EXISTS `admin_sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_sessions` (
  `token` char(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `admin_id` int unsigned NOT NULL,
  `remember_me` tinyint(1) NOT NULL DEFAULT '0',
  `expires_at` datetime NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`token`),
  KEY `idx_admin_sessions_admin` (`admin_id`),
  KEY `idx_admin_sessions_expires` (`expires_at`),
  CONSTRAINT `fk_admin_sessions_admin` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `admins`
--

DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admins` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `admin_code` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `initials` varchar(4) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'SA',
  `role` enum('Super Admin','Admin Pelabuhan') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Admin Pelabuhan',
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `last_login_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_admins_code` (`admin_code`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `buoys`
--

DROP TABLE IF EXISTS `buoys`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `buoys` (
  `code` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL,
  `location` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `last_seen_label` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `signal_bars` tinyint unsigned NOT NULL DEFAULT '4',
  `radar_x` int NOT NULL,
  `radar_y` int NOT NULL,
  PRIMARY KEY (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `catch_reports`
--

DROP TABLE IF EXISTS `catch_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `catch_reports` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `vessel_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `detail` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `submitted_label` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Tercatat','Perlu koreksi','Terverifikasi') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Tercatat',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `crew_accounts`
--

DROP TABLE IF EXISTS `crew_accounts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `crew_accounts` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `account_code` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `initials` varchar(4) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('Nahkoda','Kru') COLLATE utf8mb4_unicode_ci NOT NULL,
  `vessel_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contact` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `pin_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_changed` tinyint(1) NOT NULL DEFAULT '0',
  `last_login_label` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Belum pernah login',
  `status` enum('Aktif','Nonaktif') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Aktif',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `job_title` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Nahkoda (Kapten Kapal)',
  `email` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `nik` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `birth_place` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `birth_date` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `gender` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Laki-laki',
  `blood_type` varchar(8) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'O',
  `address` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `village` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `district` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `ktp_file_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `ktp_verified` tinyint(1) NOT NULL DEFAULT '1',
  `photo_uploaded` tinyint(1) NOT NULL DEFAULT '0',
  `emergency_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `emergency_relation` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Istri',
  `emergency_phone` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `joined_date` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '02 Des 2026',
  `work_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Aktif',
  `initial_password_plain` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Os7K-4mQ9-xR2',
  `password_changed_at` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `email_sent_at` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `created_by` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Admin Satria',
  `updated_by` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Admin Satria',
  `updated_label` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '08 Des 2026',
  `voyages_completed` int unsigned NOT NULL DEFAULT '0',
  `crew_count_on_ship` int unsigned NOT NULL DEFAULT '6',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_crew_accounts_code` (`account_code`),
  KEY `idx_crew_role_status` (`role`,`status`)
) ENGINE=InnoDB AUTO_INCREMENT=74 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `fuel_refills`
--

DROP TABLE IF EXISTS `fuel_refills`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `fuel_refills` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `vessel_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `port_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `volume_label` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price_label` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `proof_status` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Ada',
  `date_label` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Perlu verifikasi','Terverifikasi') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Perlu verifikasi',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `sailing_permits`
--

DROP TABLE IF EXISTS `sailing_permits`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sailing_permits` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `vessel_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `detail` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `submitted_label` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Menunggu','Disetujui','Ditolak') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Menunggu',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `vessels`
--

DROP TABLE IF EXISTS `vessels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vessels` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `vessel_code` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('Melaut','Menunggu Izin','Bersandar','SOS') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Bersandar',
  `radar_sub` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `radar_x` int DEFAULT NULL,
  `radar_y` int DEFAULT NULL,
  `is_sos` tinyint(1) NOT NULL DEFAULT '0',
  `in_radar` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_vessels_code` (`vessel_code`),
  UNIQUE KEY `uq_vessels_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping routines for database 'oceanic_sails_admin'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-16 20:54:57

USE `oceanic_sails_admin`;

-- MySQL dump 10.13  Distrib 8.4.3, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: oceanic_sails_admin
-- ------------------------------------------------------
-- Server version	8.4.3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `account_activity_logs`
--

LOCK TABLES `account_activity_logs` WRITE;
/*!40000 ALTER TABLE `account_activity_logs` DISABLE KEYS */;
INSERT INTO `account_activity_logs` VALUES (1,'555-001','Akun dibuat oleh Admin Satria','02 Des 2026','2026-12-15 12:23:06'),(2,'555-001','Email akun terkirim oleh Admin Satria','02 Des 2026','2026-12-15 12:23:06'),(3,'555-001','Mengganti kata sandi awal','03 Des 2026','2026-12-15 12:23:06'),(4,'555-001','Mengesahkan laporan tangkapan','08 Des 2026','2026-12-15 12:23:06'),(5,'555-001','Login dari ponsel','Hari ini 07.42','2026-12-15 12:23:06'),(6,'555-001','Kata sandi direset oleh Admin','Hari ini, 19.34','2026-12-15 12:34:18'),(7,'555-001','Kata sandi direset oleh Admin','Hari ini, 19.34','2026-12-15 12:34:22'),(8,'555-001','Kata sandi direset oleh Admin','Hari ini, 19.34','2026-12-15 12:34:23');
/*!40000 ALTER TABLE `account_activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `account_documents`
--

LOCK TABLES `account_documents` WRITE;
/*!40000 ALTER TABLE `account_documents` DISABLE KEYS */;
INSERT INTO `account_documents` VALUES (1,'555-001','Buku Pelaut','Wajib','A-9123456','14 Agu 2027','buku-pelaut.pdf','Lengkap'),(2,'555-001','Sertifikat Keahlian','Wajib','SK-2281/CLP','20 Jan 2027','sertifikat-keahlian.pdf','Berakhir 40 hari'),(3,'555-001','BPJS Ketenagakerjaan','Wajib','1234567890','31 Des 2027','bpjs-budi.pdf','Lengkap'),(4,'555-001','Kartu Keluarga','Opsional','','','','Opsional'),(5,'555-001','NPWP','Opsional','','','','Opsional');
/*!40000 ALTER TABLE `account_documents` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `account_voyages`
--

LOCK TABLES `account_voyages` WRITE;
/*!40000 ALTER TABLE `account_voyages` DISABLE KEYS */;
INSERT INTO `account_voyages` VALUES (1,'555-001','08 Des 2026','KM Samudra Jaya','-','-','Sedang berlayar'),(2,'555-001','28 Nov 2026','KM Samudra Jaya','9 hari','1,8 ton','Selesai'),(3,'555-001','14 Nov 2026','KM Samudra Jaya','11 hari','2,3 ton','Selesai'),(4,'555-001','30 Okt 2026','KM Samudra Jaya','10 hari','2,0 ton','Selesai'),(5,'555-001','15 Okt 2026','KM Samudra Jaya','12 hari','2,6 ton','Selesai');
/*!40000 ALTER TABLE `account_voyages` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `activity_logs`
--

LOCK TABLES `activity_logs` WRITE;
/*!40000 ALTER TABLE `activity_logs` DISABLE KEYS */;
INSERT INTO `activity_logs` VALUES (1,'10.30','Admin','Izin berlayar KM Laut Biru disetujui','Izin','2026-12-14 06:59:53'),(2,'12.15','Kru KM Nusantara','Isi BBM 500 L di Pelabuhan Pekalongan','BBM','2026-12-14 06:59:53'),(3,'14.45','Nahkoda Rizal','Izin berlayar KM Mutiara diajukan','Izin','2026-12-14 06:59:53'),(4,'16.20','Nahkoda Hadi','Laporan KM Bahari 07 dikirim dan dikunci','Laporan','2026-12-14 06:59:53'),(5,'18.30','Sistem','Mercusuar MA-04 tidak terlaporkan','Sinyal','2026-12-14 06:59:53'),(6,'19.16','Sistem','SOS diterima dari KM Samudra Jaya via MA-02','SOS','2026-12-14 06:59:53'),(7,'14.07','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-14 07:07:59'),(8,'14.08','Admin','Reset kata sandi akun Budi Santoso (555-001)','Akun','2026-12-14 07:08:39'),(9,'14.08','Admin','Reset kata sandi akun Budi Santoso (555-001)','Akun','2026-12-14 07:08:39'),(10,'14.08','Admin','Reset kata sandi akun Dedi Kurniawan (555-005)','Akun','2026-12-14 07:08:56'),(11,'16.48','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-14 09:48:05'),(12,'16.49','Admin','Izin berlayar KM Bahari 07 diubah menjadi Disetujui','Izin','2026-12-14 09:49:47'),(13,'16.49','Admin','Izin berlayar KM Bahari 07 diubah menjadi Menunggu','Izin','2026-12-14 09:49:52'),(14,'16.49','Admin','Izin berlayar KM Mutiara diubah menjadi Disetujui','Izin','2026-12-14 09:49:53'),(15,'16.50','Admin','Verifikasi BBM KM Nusantara selesai (Terverifikasi)','BBM','2026-12-14 09:50:02'),(16,'17.24','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-14 10:24:43'),(17,'17.26','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-14 10:26:15'),(18,'17.26','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-14 10:26:49'),(19,'21.48','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-14 14:48:51'),(20,'19.32','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-15 12:32:09'),(21,'19.34','Admin','Reset kata sandi akun Budi Santoso (555-001)','Akun','2026-12-15 12:34:18'),(22,'19.34','Admin','Reset kata sandi akun Budi Santoso (555-001)','Akun','2026-12-15 12:34:22'),(23,'19.34','Admin','Reset kata sandi akun Budi Santoso (555-001)','Akun','2026-12-15 12:34:23'),(24,'19.40','Admin','Izin berlayar KM Bahari 07 diubah menjadi Disetujui','Izin','2026-12-15 12:40:07'),(25,'19.40','Admin','Izin berlayar KM Bahari 07 diubah menjadi Menunggu','Izin','2026-12-15 12:40:08'),(26,'19.40','Admin','Izin berlayar KM Bahari 07 diubah menjadi Disetujui','Izin','2026-12-15 12:40:09'),(27,'19.40','Admin','Izin berlayar KM Bahari 07 diubah menjadi Menunggu','Izin','2026-12-15 12:40:09'),(28,'19.40','Admin','Izin berlayar KM Bahari 07 diubah menjadi Disetujui','Izin','2026-12-15 12:40:10'),(29,'19.40','Admin','Izin berlayar KM Nusantara diubah menjadi Disetujui','Izin','2026-12-15 12:40:11'),(30,'19.40','Admin','Izin berlayar KM Laut Biru diubah menjadi Disetujui','Izin','2026-12-15 12:40:11'),(31,'20.00','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-15 13:00:36'),(32,'20.21','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-15 13:21:56'),(33,'20.27','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-15 13:27:13'),(34,'20.35','Super Admin Pelabuhan','Login ke Panel Admin (ADM-001)','Login','2026-12-15 13:35:27'),(35,'20.40','Admin','Izin berlayar KM Bahari 07 diubah menjadi Menunggu','Izin','2026-12-15 13:40:38'),(36,'20.40','Admin','Izin berlayar KM Mutiara diubah menjadi Menunggu','Izin','2026-12-15 13:40:39'),(37,'20.40','Admin','Laporan tangkapan KM Samudra Jaya diubah menjadi Tercatat','Laporan','2026-12-15 13:40:41'),(38,'20.40','Admin','Laporan tangkapan KM Samudra Jaya diubah menjadi Tercatat','Laporan','2026-12-15 13:40:41'),(39,'20.40','Admin','Laporan tangkapan KM Samudra Jaya diubah menjadi Tercatat','Laporan','2026-12-15 13:40:44'),(40,'20.40','Admin','Laporan tangkapan KM Samudra Jaya diubah menjadi Tercatat','Laporan','2026-12-15 13:40:44');
/*!40000 ALTER TABLE `activity_logs` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `admins`
--

LOCK TABLES `admins` WRITE;
/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
INSERT INTO `admins` VALUES (1,'ADM-001','Super Admin Pelabuhan','SA','Super Admin','os_admin_salt_01:158bab135d320b4d971cb6f95222e48e17241b21e8c1ccc47e0bacad602c0c23c0ae3e558a5fbe9642d08341b6629443d920467648aefdd7887fee820b890c3f',1,'2026-12-15 20:35:27','2026-12-14 06:59:53'),(2,'admin','Admin Pelabuhan Cilacap','AP','Admin Pelabuhan','os_admin_salt_02:a54f3ce57d7a37caf8424519f7618e4701b93afe7995369222c3c38613ca83933de0bdabf2d4e50301926faa28a89d2565d5b6f48157142f2b0b725fbd72cb05',1,NULL,'2026-12-14 06:59:53');
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `buoys`
--

LOCK TABLES `buoys` WRITE;
/*!40000 ALTER TABLE `buoys` DISABLE KEYS */;
INSERT INTO `buoys` VALUES ('MA-01','Pantai Selatan 1',1,'19.18',4,438,170),('MA-02','Pantai Selatan 2',1,'19.18',4,512,108),('MA-03','Lepas Pantai Timur',1,'19.18',3,642,274),('MA-04','Lepas Pantai Barat',0,'18.30',1,256,318),('MA-05','Teluk Selatan',1,'19.18',4,422,312);
/*!40000 ALTER TABLE `buoys` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `catch_reports`
--

LOCK TABLES `catch_reports` WRITE;
/*!40000 ALTER TABLE `catch_reports` DISABLE KEYS */;
INSERT INTO `catch_reports` VALUES (1,'KM Samudra Jaya','124 kg · 3 tangki','Hari ini 18.20','Tercatat','2026-12-14 06:59:53'),(2,'KM Bahari 07','96 kg · 2 tangki','Hari ini 17.50','Tercatat','2026-12-14 06:59:53'),(3,'KM Mutiara','78 kg · 2 tangki','Hari ini 16.40','Perlu koreksi','2026-12-14 06:59:53'),(4,'KM Laut Biru','84 kg · 2 tangki','Kemarin 21.15','Tercatat','2026-12-14 06:59:53');
/*!40000 ALTER TABLE `catch_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `crew_accounts`
--

LOCK TABLES `crew_accounts` WRITE;
/*!40000 ALTER TABLE `crew_accounts` DISABLE KEYS */;
INSERT INTO `crew_accounts` VALUES (1,'555-001','BS','Budi Santoso','Nahkoda','KM Samudra Jaya','0812-3456-7801','04d959376602f54615a9bfaf9b7aed11:006f75ba6fcaf56f041134e982d930f7205a8b74037c58a364fe7454a783cd0774238b786fe0ad23e68b5b5730c03ee6db9adc8c531bf73d350a2dcd16106d8f',0,'Hari ini, 07.42','Aktif','2026-12-14 06:59:53','2026-12-15 12:34:23','Nahkoda (Kapten Kapal)','budi.santoso@email.com','3301011203780001','Cilacap','12 Mar 1978','Laki-laki','B','Jl. Kakap No. 7 RT 02 RW 04, Sidakaya','Sidakaya','Cilacap Selatan','ktp-budi.jpg',1,1,'Sri Wahyuni','Istri','0813-5500-1201','02 Des 2026','Aktif','Os2a-5JNs-jP5','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',24,6),(2,'555-002','HP','Hadi Prasetyo','Nahkoda','KM Bahari 07','0812-3456-7802','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Kemarin, 18.20','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','Nahkoda (Kapten Kapal)','hadi.prasetyo@email.com','3301011000000274','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-hadi.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',14,6),(3,'555-003','RH','Rizal Hidayat','Nahkoda','KM Mutiara','0812-3456-7803','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 05.58','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','Nahkoda (Kapten Kapal)','rizal.hidayat@email.com','3301011000000411','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-rizal.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',14,6),(4,'555-004','AS','Anwar Saputra','Nahkoda','KM Nusantara','0812-3456-7804','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'3 hari lalu','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','Nahkoda (Kapten Kapal)','anwar.saputra@email.com','3301011000000548','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-anwar.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',14,6),(5,'555-005','DK','Dedi Kurniawan','Nahkoda','KM Laut Biru','0812-3456-7805','9c6e234cdb2c8a3591b5bfd6aee0b96e:0ddaf300e313cfd49f6b8c981c30dfd91424bdf05f57b627e24f7f5f13eb5cd2b9347f1706b51ba8f6984b2736d775d076516c53acb1680be30bc560a57c2201',0,'Belum pernah login','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','Nahkoda (Kapten Kapal)','dedi.kurniawan@email.com','3301011000000685','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-dedi.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',14,6),(6,'333-001','AG','Agus Setiawan','Kru','KM Samudra Jaya','0813-2200-3301','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 07.45','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','agus.setiawan@email.com','3301011000000822','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-agus.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(7,'333-002','RM','Rahmat Hidayat','Kru','KM Bahari 07','0813-2200-3302','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',0,'Belum pernah login','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','rahmat.hidayat@email.com','3301011000000959','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-rahmat.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(8,'333-003','YM','Yusuf Maulana','Kru','KM Mutiara','0813-2200-3303','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'2 hari lalu','Nonaktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','yusuf.maulana@email.com','3301011000001096','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-yusuf.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(9,'555-006','SW','Slamet Widodo','Nahkoda','KM Sinar Harapan','0812-3456-7806','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 06.15','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','Nahkoda (Kapten Kapal)','slamet.widodo@email.com','3301011000001233','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-slamet.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',14,6),(10,'555-007','TH','Taufik Hidayat','Nahkoda','KM Cakra Samudra','0812-3456-7807','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Kemarin, 19.05','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','Nahkoda (Kapten Kapal)','taufik.hidayat@email.com','3301011000001370','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-taufik.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',14,6),(11,'555-008','BN','Bambang Nugroho','Nahkoda','KM Mina Jaya','0812-3456-7808','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 08.10','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','Nahkoda (Kapten Kapal)','bambang.nugroho@email.com','3301011000001507','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-bambang.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',14,6),(12,'333-004','FA','Fajar Ardiansyah','Kru','KM Samudra Jaya','0813-2200-3304','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 07.50','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','fajar.ardiansyah@email.com','3301011000001644','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-fajar.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(13,'333-005','IR','Irwan Ramadhan','Kru','KM Nusantara','0813-2200-3305','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Kemarin, 14.30','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','irwan.ramadhan@email.com','3301011000001781','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-irwan.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(14,'333-006','HN','Hendra Nugraha','Kru','KM Laut Biru','0813-2200-3306','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',0,'Belum pernah login','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','hendra.nugraha@email.com','3301011000001918','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-hendra.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(15,'333-007','DR','Dian Ramdani','Kru','KM Bahari 07','0813-2200-3307','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'4 hari lalu','Nonaktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','dian.ramdani@email.com','3301011000002055','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-dian.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(16,'333-008','RK','Rizky Kurnia','Kru','KM Mutiara','0813-2200-3308','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 09.12','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','rizky.kurnia@email.com','3301011000002192','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-rizky.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(17,'333-009','AW','Arif Wibowo','Kru','KM Nusantara','0813-2200-3309','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Kemarin, 17.00','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','arif.wibowo@email.com','3301011000002329','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-arif.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(18,'333-010','EP','Eko Prasetyo','Kru','KM Laut Biru','0813-2200-3310','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 06.40','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','eko.prasetyo@email.com','3301011000002466','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-eko.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(19,'333-011','GS','Galih Santosa','Kru','KM Sinar Harapan','0813-2200-3311','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Kemarin, 12.15','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','galih.santosa@email.com','3301011000002603','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-galih.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(20,'333-012','IK','Ilham Kusuma','Kru','KM Sinar Harapan','0813-2200-3312','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 10.05','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','ilham.kusuma@email.com','3301011000002740','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-ilham.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(21,'333-013','MR','Miftah Rahman','Kru','KM Cakra Samudra','0813-2200-3313','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'2 hari lalu','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','miftah.rahman@email.com','3301011000002877','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-miftah.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(22,'333-014','NS','Naufal Syahputra','Kru','KM Cakra Samudra','0813-2200-3314','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 11.20','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','naufal.syahputra@email.com','3301011000003014','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-naufal.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(23,'333-015','PW','Putra Wijaya','Kru','KM Mina Jaya','0813-2200-3315','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Kemarin, 15.40','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','putra.wijaya@email.com','3301011000003151','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-putra.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6),(24,'333-016','ZA','Zaki Alamsyah','Kru','KM Mina Jaya','0813-2200-3316','os_crew_salt_01:b392fc960bee383a9caca99ac9f5148717c4694837e8cb521d473ee60e1acffcb6ad16302974c3af38a465c6cd7fc0a76934d7929dbd37cbdb208087db1fb21f',1,'Hari ini, 13.00','Aktif','2026-12-14 06:59:53','2026-12-15 12:23:06','ABK Dek','zaki.alamsyah@email.com','3301011000003288','Cilacap','14 Mei 1988','Laki-laki','O','Jl. Pelabuhan Perikanan No. 18, Cilacap Selatan','Tegal Kamulyan','Cilacap Selatan','ktp-zaki.jpg',1,0,'Keluarga Terdekat','Istri','0813-5500-9900','02 Des 2026','Aktif','Os7K-4mQ9-xR2','','02 Des 2026','Admin Satria','Admin Satria','08 Des 2026',9,6);
/*!40000 ALTER TABLE `crew_accounts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `fuel_refills`
--

LOCK TABLES `fuel_refills` WRITE;
/*!40000 ALTER TABLE `fuel_refills` DISABLE KEYS */;
INSERT INTO `fuel_refills` VALUES (1,'KM Nusantara','Pel. Pekalongan','500 L','Rp 3,4 jt','Ada','Hari ini 14.20','Terverifikasi','2026-12-14 06:59:53'),(2,'KM Laut Biru','Pel. Tegal','410 L','Rp 2,8 jt','Ada','Kemarin 20.15','Terverifikasi','2026-12-14 06:59:53'),(3,'KM Bahari 07','Pel. Tegal','320 L','Rp 2,2 jt','Ada','Kemarin 16.40','Terverifikasi','2026-12-14 06:59:53'),(4,'KM Mutiara','Pel. Pekalongan','300 L','Rp 2,0 jt','Ada','2 hari lalu','Terverifikasi','2026-12-14 06:59:53');
/*!40000 ALTER TABLE `fuel_refills` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `sailing_permits`
--

LOCK TABLES `sailing_permits` WRITE;
/*!40000 ALTER TABLE `sailing_permits` DISABLE KEYS */;
INSERT INTO `sailing_permits` VALUES (1,'KM Bahari 07','100 L · 6 kru','Hari ini 15.30','Menunggu','2026-12-14 06:59:53'),(2,'KM Mutiara','150 L · 5 kru','Hari ini 15.10','Menunggu','2026-12-14 06:59:53'),(3,'KM Nusantara','200 L · 7 kru','Hari ini 14.45','Disetujui','2026-12-14 06:59:53'),(4,'KM Laut Biru','120 L · 5 kru','Hari ini 13.40','Disetujui','2026-12-14 06:59:53');
/*!40000 ALTER TABLE `sailing_permits` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `vessels`
--

LOCK TABLES `vessels` WRITE;
/*!40000 ALTER TABLE `vessels` DISABLE KEYS */;
INSERT INTO `vessels` VALUES (1,'KPL-001','KM Samudra Jaya','SOS','SOS · 2 mnt lalu',382,344,1,1,'2026-12-14 06:59:53'),(2,'KPL-002','KM Bahari 07','Melaut','Kapal · ke Selatan',294,178,0,1,'2026-12-14 06:59:53'),(3,'KPL-003','KM Mutiara','Melaut','Kapal · ke Timur',582,156,0,1,'2026-12-14 06:59:53'),(4,'KPL-004','KM Nusantara','Menunggu Izin',NULL,NULL,NULL,0,0,'2026-12-14 06:59:53'),(5,'KPL-005','KM Laut Biru','Menunggu Izin',NULL,NULL,NULL,0,0,'2026-12-14 06:59:53'),(6,'KPL-006','KM Sinar Harapan','Bersandar',NULL,NULL,NULL,0,0,'2026-12-14 06:59:53'),(7,'KPL-007','KM Cakra Samudra','Bersandar',NULL,NULL,NULL,0,0,'2026-12-14 06:59:53'),(8,'KPL-008','KM Mina Jaya','Bersandar',NULL,NULL,NULL,0,0,'2026-12-14 06:59:53'),(18,'KPL-009','KM Cahaya Timur','Bersandar',NULL,NULL,NULL,0,0,'2026-12-15 12:23:06');
/*!40000 ALTER TABLE `vessels` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-16 20:54:57

