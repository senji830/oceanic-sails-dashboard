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

    await tester.tap(find.text('Kru'));
    await _settle(tester, 10);

    expect(find.text('Agus Setiawan'), findsOneWidget);
    expect(find.text('TANGKAPAN SAYA'), findsOneWidget);
    expect(find.text('Logistik'), findsWidgets);
  });

  testWidgets('Core Nahkoda and Kru screens render cleanly',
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

    // Navigate between ALL bottom tabs in a SINGLE frame (0ms delay, no GoRouter roundtrip).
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
    expect(find.text('Waktu Pengajuan'), findsOneWidget);

    // Assert all 3 permit status step circles lie on the exact same horizontal line.
    final permitYs = List.generate(
      3,
      (i) => tester.getCenter(find.byKey(ValueKey('permit_circle_$i'))).dy,
    );
    for (final y in permitYs.skip(1)) {
      expect((y - permitYs.first).abs(), lessThan(0.5));
    }

    await tester.ensureVisible(find.text('Ditolak'));
    await tester.tap(find.text('Ditolak'));
    await _settle(tester, 10);
    expect(find.text('Izin Berlayar Ditolak'), findsOneWidget);
    expect(find.text('Waktu Keputusan'), findsOneWidget);

    await tester.tap(find.text('Disetujui'));
    await _settle(tester, 10);
    expect(find.text('No. SPB'), findsOneWidget);
    await tester.ensureVisible(find.text('Lihat QR Code Laik Laut'));
    await tester.tap(find.text('Lihat QR Code Laik Laut'));
    await _settle(tester, 10);
    expect(find.text('QR CODE LAIK LAUT'), findsOneWidget);

    // Verify Live Map renders Peta.png backdrop & WPPNRI 573 badge cleanly.
    await tester.tap(find.byIcon(Icons.chevron_left_rounded).first);
    await _settle(tester, 6);
    await tester.tap(find.byIcon(Icons.chevron_left_rounded).first);
    await _settle(tester, 6);
    await tester.tap(find.byIcon(Icons.explore_rounded).first);
    await _settle(tester, 8);
    expect(find.text('WPPNRI 573 · Cilacap'), findsOneWidget);
    expect(find.text('MA-02 · Sinyal kuat'), findsOneWidget);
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

    // Tap directly on the bottom text labels (previously clipped dead zone!).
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
  });
}
