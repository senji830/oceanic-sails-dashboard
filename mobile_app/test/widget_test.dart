import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:oceanic_sails_mobile/app.dart';
import 'package:oceanic_sails_mobile/ui/core/brand_widgets.dart';

Future<void> _settle(WidgetTester tester, [int steps = 12]) async {
  for (var i = 0; i < steps; i++) {
    await tester.pump(const Duration(milliseconds: 60));
  }
}

void main() {
  testWidgets('Splash screen is horizontally centered on phone viewport',
      (WidgetTester tester) async {
    const double width = 393;
    const double height = 852;
    tester.view.physicalSize = const Size(width, height);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(const OceanicSailsApp());
    await _settle(tester, 10);

    final centerX = width / 2;
    expect((tester.getCenter(find.byType(OceanicEmblem)).dx - centerX).abs(),
        lessThan(2.0));
    expect((tester.getCenter(find.byType(OceanicWordmark)).dx - centerX).abs(),
        lessThan(2.0));
    expect(
        (tester.getCenter(find.text('CATAT · PANTAU · SELAMAT')).dx - centerX)
            .abs(),
        lessThan(2.0));
    expect(
        (tester
                    .getCenter(
                        find.text('Pemantauan pelayaran dan hasil tangkapan'))
                    .dx -
                centerX)
            .abs(),
        lessThan(2.0));
    expect((tester.getCenter(find.text('V.1.0')).dx - centerX).abs(),
        lessThan(2.0));
  });

  testWidgets('Splash screen renders brand tagline and navigates to Welcome',
      (WidgetTester tester) async {
    tester.view.physicalSize = const Size(440, 956);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(const OceanicSailsApp());
    await _settle(tester, 8);

    expect(find.text('CATAT · PANTAU · SELAMAT'), findsOneWidget);
    expect(find.text('Pemantauan pelayaran dan hasil tangkapan'), findsOneWidget);
    expect(find.text('V.1.0'), findsOneWidget);

    await tester.pump(const Duration(milliseconds: 2300));
    await _settle(tester, 10);

    expect(find.text('Fitur Utama'), findsOneWidget);
    expect(find.text('Layanan Lainnya'), findsOneWidget);
    expect(find.text('Masuk'), findsOneWidget);
  });

  testWidgets('Login flow opens Nahkoda Beranda and switches to Kru mode',
      (WidgetTester tester) async {
    tester.view.physicalSize = const Size(440, 956);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(const OceanicSailsApp());
    await tester.pump(const Duration(milliseconds: 2500));
    await _settle(tester, 10);

    await tester.ensureVisible(find.text('Masuk'));
    await tester.tap(find.text('Masuk'));
    await _settle(tester, 10);

    expect(find.text('Masukan User ID'), findsOneWidget);
    expect(find.text('Koneksi Dashboard Admin (Web & MySQL)'), findsOneWidget);
    await tester.ensureVisible(find.text('Nakhoda\n555-001'));
    await tester.tap(find.text('Nakhoda\n555-001'));
    await _settle(tester, 12);

    expect(find.text('Budi Santoso'), findsOneWidget);
    expect(find.text('TOTAL TANGKAPAN'), findsOneWidget);
    expect(find.text('MA-02 · Cilacap Selatan'), findsOneWidget);

    await tester.tap(find.text('Kru'));
    await _settle(tester, 10);

    expect(find.text('Agus Setiawan'), findsOneWidget);
    expect(find.text('TANGKAPAN SAYA'), findsOneWidget);
    expect(find.text('6,2 kn · 8 km'), findsOneWidget);
    expect(find.text('Tangkapan'), findsWidgets);
    expect(find.text('Logistik'), findsWidgets);
  });

  testWidgets('Core Nahkoda, Live Map, and Kru AI screens render cleanly',
      (WidgetTester tester) async {
    tester.view.physicalSize = const Size(440, 956);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(const OceanicSailsApp());
    await tester.pump(const Duration(milliseconds: 2500));
    await _settle(tester, 10);

    await tester.tap(find.text('Masuk'));
    await _settle(tester, 10);
    await tester.ensureVisible(find.text('Nakhoda\n555-001'));
    await tester.tap(find.text('Nakhoda\n555-001'));
    await _settle(tester, 12);

    // Navigate between ALL bottom tabs in a SINGLE frame (0ms delay).
    await tester.tap(find.text('Pelayaran').last);
    await tester.pump();
    expect(find.text('PELAYARAN BERIKUTNYA'), findsOneWidget);

    await tester.tap(find.text('Laporan').last);
    await tester.pump();
    expect(find.text('RINGKASAN LAPORAN PELAYARAN'), findsOneWidget);

    await tester.tap(find.text('Akun').last);
    await tester.pump();
    expect(find.text('Profil Saya'), findsOneWidget);

    await tester.tap(find.text('Beranda').last);
    await tester.pump();
    expect(find.text('TOTAL TANGKAPAN'), findsOneWidget);

    await tester.tap(find.text('Pelayaran').last);
    await tester.pump();
    expect(find.text('PELAYARAN BERIKUTNYA'), findsOneWidget);

    // Assert all 4 departure stage step circles lie on the exact same horizontal line.
    final stageYs = List.generate(
      4,
      (i) => tester.getCenter(find.byKey(ValueKey('stage_circle_$i'))).dy,
    );
    for (final y in stageYs.skip(1)) {
      expect((y - stageYs.first).abs(), lessThan(0.5));
    }

    await tester.ensureVisible(find.text('Lihat Status Izin'));
    await tester.tap(find.text('Lihat Status Izin'));
    await _settle(tester, 10);
    expect(find.text('IZN-2026-1226-018'), findsOneWidget);
    expect(find.text('Riwayat Proses'), findsOneWidget);
    expect(find.text('Sambil menunggu'), findsOneWidget);

    await tester.ensureVisible(find.text('Ditolak'));
    await tester.tap(find.text('Ditolak'));
    await _settle(tester, 10);
    expect(find.text('Izin Berlayar Ditolak'), findsOneWidget);
    expect(find.text('Waktu Keputusan'), findsOneWidget);

    // Assert all 3 permit status step circles lie on the exact same horizontal line.
    final permitYs = List.generate(
      3,
      (i) => tester.getCenter(find.byKey(ValueKey('permit_circle_$i'))).dy,
    );
    for (final y in permitYs.skip(1)) {
      expect((y - permitYs.first).abs(), lessThan(0.5));
    }

    await tester.tap(find.text('Disetujui'));
    await _settle(tester, 10);
    expect(find.text('No. SPB'), findsOneWidget);
    await tester.ensureVisible(find.text('Lihat QR Code Laik Laut'));
    await tester.tap(find.text('Lihat QR Code Laik Laut'));
    await _settle(tester, 10);
    expect(find.text('QR CODE LAIK LAUT'), findsOneWidget);

    // Verify Live Map renders MA-02 card, wave mode toggle & expanded vessel sheet.
    await tester.tap(find.byIcon(Icons.chevron_left_rounded).first);
    await _settle(tester, 6);
    await tester.tap(find.byIcon(Icons.chevron_left_rounded).first);
    await _settle(tester, 6);
    await tester.tap(find.byIcon(Icons.explore_outlined).first);
    await _settle(tester, 8);
    expect(find.text('MA-02 · Cilacap Selatan'), findsOneWidget);
    expect(find.text('Sinyal kuat'), findsOneWidget);
    expect(find.text('Geser ke atas untuk detail kapal'), findsOneWidget);

    // Expand vessel sheet -> verify VesselTelemetryDiagram.
    await tester.tap(find.text('Geser ke atas untuk detail kapal'));
    await _settle(tester, 8);
    expect(find.text('KM Samudra Jaya'), findsOneWidget);
    expect(find.text('2,1 ton'), findsOneWidget);

    // Collapse & switch to Gelombang mode.
    await tester.tap(find.text('KM Samudra Jaya'));
    await _settle(tester, 8);
    await tester.tap(find.byIcon(Icons.cloud_outlined).first);
    await _settle(tester, 8);
    expect(find.text('GELOMBANG SAAT INI'), findsOneWidget);
    expect(find.text('Layak berlayar'), findsOneWidget);

    // Switch to Bersandar mode via Layers sheet -> verify Image 9 docked card & locked SOS.
    await tester.tap(find.byIcon(Icons.layers_outlined).first);
    await _settle(tester, 8);
    await tester.tap(find.text('Bersandar'));
    await _settle(tester, 8);
    expect(find.text('Tracking nonaktif'), findsOneWidget);
    expect(find.text('Izin menunggu persetujuan'), findsOneWidget);
    // Navigate back to Beranda via docked bottom nav bar.
    await tester.tap(find.text('Beranda').last);
    await _settle(tester, 8);
    await tester.tap(find.text('Kru'));
    await _settle(tester, 8);
    await tester.tap(find.text('Tangkapan').last);
    await tester.pump();
    expect(find.text('Muatan Kapal'), findsOneWidget);
    expect(find.text('AKTIF'), findsOneWidget);

    await tester.ensureVisible(find.text('Tambah Tangkapan'));
    await tester.tap(find.text('Tambah Tangkapan'));
    await _settle(tester, 8);
    expect(find.text('Tangkapan Baru'), findsOneWidget);
    expect(find.text('Pindai Ikan'), findsOneWidget);

    // Open vertical 6-tank picker sheet (Image 1).
    await tester.tap(find.text('Ganti'));
    await _settle(tester, 8);
    expect(find.text('Pilih Tangki'), findsOneWidget);
    expect(find.text('Isi saat ini'), findsOneWidget);
    expect(find.text('Pilih Tangki 4'), findsOneWidget);
    await tester.tap(find.text('Pilih Tangki 4'));
    await _settle(tester, 8);

    // Open Pindai Tangkapan camera screen (Image 2) -> capture -> Hasil Pindai AI (Image 3).
    await tester.ensureVisible(find.text('Pindai Ikan'));
    await tester.tap(find.text('Pindai Ikan'));
    await _settle(tester, 8);
    expect(find.text('Pindai Tangkapan'), findsOneWidget);
    expect(find.text('Cahaya cukup'), findsOneWidget);
    await tester.tap(find.text('Ketuk untuk memindai'));
    await _settle(tester, 8);
    expect(find.text('Hasil Pindai AI'), findsOneWidget);
    expect(find.text('1 ikan terdeteksi oleh AI'), findsOneWidget);
    expect(find.text('TUJUAN PENYIMPANAN'), findsOneWidget);
    expect(find.text('Simpan ke Tangki'), findsOneWidget);

    // Go back to Tangkapan -> open Detail Tangki 4 (Image 4).
    await tester.tap(find.byIcon(Icons.chevron_left_rounded).first);
    await _settle(tester, 6);
    await tester.tap(find.byIcon(Icons.close_rounded).first);
    await _settle(tester, 6);
    await tester.tap(find.byIcon(Icons.chevron_left_rounded).first);
    await _settle(tester, 6);
    await tester.tap(find.text('Tangki 4').first);
    await _settle(tester, 8);
    expect(find.text('Detail Tangki'), findsOneWidget);
    expect(find.text('Komposisi Muatan'), findsOneWidget);
    expect(find.text('Jenis Ikan dalam Tangki'), findsOneWidget);
    expect(find.text('Tambah Muatan'), findsOneWidget);
  });

  testWidgets(
      'Bottom nav stays clickable with Android 15 edge-to-edge 48dp bottom inset',
      (WidgetTester tester) async {
    tester.view.physicalSize = const Size(393, 895);
    tester.view.devicePixelRatio = 1.0;
    tester.view.padding = const FakeViewPadding(top: 40, bottom: 48);
    tester.view.viewPadding = const FakeViewPadding(top: 40, bottom: 48);
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    addTearDown(tester.view.resetPadding);
    addTearDown(tester.view.resetViewPadding);

    await tester.pumpWidget(const OceanicSailsApp());
    await tester.pump(const Duration(milliseconds: 2500));
    await _settle(tester, 10);

    await tester.tap(find.text('Masuk'));
    await _settle(tester, 10);
    await tester.ensureVisible(find.text('Nakhoda\n555-001'));
    await tester.tap(find.text('Nakhoda\n555-001'));
    await _settle(tester, 12);

    // Tap directly on the bottom text labels (zero dead zone!).
    await tester.tap(find.text('Pelayaran').last);
    await tester.pump();
    expect(find.text('PELAYARAN BERIKUTNYA'), findsOneWidget);

    await tester.tap(find.text('Laporan').last);
    await tester.pump();
    expect(find.text('RINGKASAN LAPORAN PELAYARAN'), findsOneWidget);

    await tester.tap(find.text('Akun').last);
    await tester.pump();
    expect(find.text('Profil Saya'), findsOneWidget);

    await tester.tap(find.text('Beranda').last);
    await tester.pump();
    expect(find.text('TOTAL TANGKAPAN'), findsOneWidget);

    // Switch to Kru on narrow 393px viewport and check Tangkapan tab has zero overflow.
    await tester.tap(find.text('Kru'));
    await _settle(tester, 8);
    await tester.tap(find.text('Tangkapan').last);
    await tester.pump();
    expect(find.text('Muatan Kapal'), findsOneWidget);

    // Check Cuaca & Gelombang modal fits cleanly on 393px width.
    await tester.tap(find.text('Beranda').last);
    await tester.pump();
    await tester.tap(find.byIcon(Icons.cloud_outlined).first);
    await _settle(tester, 8);
    expect(find.text('Cuaca & Gelombang'), findsOneWidget);
    expect(find.text('Prakiraan 24 Jam'), findsOneWidget);
  });
}
