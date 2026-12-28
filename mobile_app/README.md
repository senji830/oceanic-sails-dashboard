# Oceanic Sails Mobile (Flutter)

Aplikasi mobile pendamping **Oceanic Sails Admin Web Dashboard** untuk **Nahkoda** dan **Kru** kapal perikanan (`id.oceanicsails.oceanic_sails_mobile`), dibangun dengan **Flutter `3.47.5`** / **Dart `3.13.4`**.

## Fitur Utama

- **Dual-role (Nahkoda & Kru)**: 38 rute via `go_router` dengan transisi halaman & animasi ringan (`lib/ui/core/oceanic_motion.dart`, menghormati `MediaQuery.disableAnimationsOf`).
- **Onboarding & Keamanan Akun**: Splash screen native + ikon bulat/adaptif Oceanic Sails, Welcome, Masuk, Ganti Kata Sandi Pertama (`/ganti-kata-sandi`).
- **Operasional Laut**: Beranda, Cuaca & Gelombang, Live Map interaktif (zoom/pan, mode Lihat Saja Kru), Pelayaran & Penyerahan Jadwal (`JDW-2612`), Checklist Kesiapan (5 kategori / 18 item), Status Izin Berlayar & QR Laik Laut (`qr_flutter`).
- **Tangkapan & Laporan**: 6 Tangki (Bruto - Es - Air = Netto), alur pencatatan tangkapan AI Kru 5 langkah, pengesahan laporan PIN 6 digit.
- **Logistik, Keuangan, & Darurat**: Isi BBM pelabuhan luar, Riwayat Kru, Modal Operasional & Catat Pengeluaran, SOS tahan 3 detik (antre offline, interkom PTT, bantuan `KPL-008`), Notifikasi, Profil.
- **Sinkronisasi Dashboard Admin (`/koneksi-admin`)**:
  - Tab default **ID Nahkoda / Kru** memakai `/api/mobile/*` tanpa memerlukan akun admin.
  - Tab **Akun Admin** tetap tersedia sebagai opsi kedua.

## Keamanan & Hardening Android

- **Hardware-backed keystore**: `MainActivity.kt` menyediakan `MethodChannel("id.oceanicsails.security/keystore")` yang mengenkripsi token Bearer dengan `AndroidKeyStore` **AES-256-GCM** (`AES/GCM/NoPadding`) ke `SharedPreferences` privat (`os_secure_vault`).
- **Wajib HTTPS/TLS**: `android/app/src/main/res/xml/network_security_config.xml` dan `usesCleartextTraffic="false"` memblokir HTTP cleartext secara global (pengecualian khusus pengujian lokal: `localhost`, `127.0.0.1`, `10.0.2.2`).
- **Pembatasan permukaan serangan**: `allowBackup="false"`, `fullBackupContent="false"`, izin minimal (`android.permission.INTERNET`), R8 minify/shrink aktif (`proguard-rules.pro`), serta build release memakai `--obfuscate --split-debug-info=build/symbols`.
- **Isolasi RBAC backend**: data `/api/mobile/sync` di-scope ke kapal akun awak; pengajuan izin & laporan tangkapan hanya diizinkan untuk **Nahkoda** dan dikunci status awalnya oleh server.

## Struktur Direktori

```text
mobile_app/
├── assets/ui/                 # Salinan aset merek & ilustrasi dari public/ui/
├── android/app/src/main/
│   ├── kotlin/.../MainActivity.kt          # AES-256-GCM Keystore MethodChannel
│   └── res/xml/network_security_config.xml # Kebijakan HTTPS/TLS ketat
├── lib/
│   ├── main.dart              # Entry point
│   ├── app.dart               # Root MaterialApp & bingkai pratinjau desktop 440px
│   ├── routing/app_router.dart # 38 rute GoRouter dengan transisi oceanicPage
│   ├── data/                  # app_store, dashboard_api_service, secure_token_store, seed_data
│   ├── domain/models/         # Model entitas aplikasi
│   └── ui/
│       ├── core/              # Tema, widget bersama, brand_widgets, mobile_shell, oceanic_motion
│       └── features/          # auth, home, weather, map, voyage, catch, reports, logistics, finance, sos, notifications, profile, settings
└── test/widget_test.dart      # Uji widget (termasuk verifikasi centering SplashScreen)
```

## Akun Demo (Seed Database)

| Peran | ID Akun | Nama | Kapal | PIN Awal |
| --- | --- | --- | --- | --- |
| Nahkoda | `555-001` | Budi Santoso | `KM Samudra Jaya` | `123456` |
| Kru | `333-001` | Agus Setiawan | `KM Samudra Jaya` | `123456` |
| Nahkoda (login pertama) | `555-005` | Dedi Kurniawan | `KM Laut Biru` | `123456` |

> Segera ganti PIN awal lewat layar `/ganti-kata-sandi` setelah login pertama.

## Perintah Pengembangan & Build

```bash
cd mobile_app
flutter pub get
flutter analyze
flutter test

# Jalankan di perangkat/emulator
flutter run

# Build APK release ter-obfuscate (arm64)
flutter build apk --release --target-platform android-arm64 --obfuscate --split-debug-info=build/symbols

# Pasang APK ke HP Android via USB debugging
adb install -r build/app/outputs/flutter-apk/app-release.apk
```

> **Catatan produksi:** Build sideload lokal masih memakai *debug signing key*. Buat *release keystore* khusus sebelum rilis ke Play Store, dan pastikan server produksi Vercel sudah menjalankan endpoint `/api/mobile/*` terbaru.
