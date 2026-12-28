import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/app_widgets.dart';
import '../../core/brand_widgets.dart';
import '../../core/theme.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final screenW = MediaQuery.sizeOf(context).width;
    final topInset = MediaQuery.paddingOf(context).top;
    final mainPhotoW = (screenW * 0.78).clamp(276.0, 352.0);
    final peekPhotoW = (screenW * 0.66).clamp(240.0, 300.0);

    return Scaffold(
      backgroundColor: Colors.white,
      body: Stack(
        children: [
          // Soft sky-blue wave header transitioning cleanly into pure white (#FFFFFF).
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            height: topInset + 196.0,
            child: IgnorePointer(
              child: RepaintBoundary(
                child: CustomPaint(
                  painter: _WelcomeWaveBgPainter(topInset: topInset),
                ),
              ),
            ),
          ),
          SafeArea(
            bottom: false,
            child: Column(
              children: [
                // Top wordmark + white bordered Bantuan & ID pills.
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 12, 20, 16),
                  child: Row(
                    children: [
                      const OceanicHeaderWordmark(height: 19, white: false),
                      const Spacer(),
                      _HeaderPill(
                        icon: Icons.headset_mic_outlined,
                        label: 'Bantuan',
                        onTap: () => _showAdminContact(context),
                      ),
                      const SizedBox(width: 8),
                      const _HeaderPill(
                        icon: Icons.language_rounded,
                        label: 'ID',
                      ),
                    ],
                  ),
                ),
                Expanded(
                  child: SingleChildScrollView(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // Rounded photo carousel with right-edge peek matching screenshot.
                        SizedBox(
                          height: 164,
                          child: ListView(
                            scrollDirection: Axis.horizontal,
                            padding: const EdgeInsets.symmetric(horizontal: 20),
                            children: [
                              _WelcomePhotoCard(
                                asset: 'assets/ui/Kapal berlayar.png',
                                width: mainPhotoW,
                              ),
                              const SizedBox(width: 12),
                              _WelcomePhotoCard(
                                asset: 'assets/ui/Kapal bongkar muat.png',
                                width: peekPhotoW,
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 24),

                        Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 20),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'Fitur Utama',
                                style: TextStyle(
                                  fontSize: 14.5,
                                  fontWeight: FontWeight.w800,
                                  color: OceanicColors.textDark,
                                ),
                              ),
                              const SizedBox(height: 12),
                              // Soft #F2F6FD tray with 4 white rounded square icon cards.
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                  vertical: 16,
                                ),
                                decoration: BoxDecoration(
                                  color: const Color(0xFFF2F6FD),
                                  borderRadius: BorderRadius.circular(24),
                                ),
                                child: Row(
                                  children: [
                                    _FeatureSquareItem(
                                      iconWidget: const Icon(
                                        Icons.location_on_outlined,
                                        color: OceanicColors.navy,
                                        size: 24,
                                      ),
                                      label: 'Live Map',
                                      onTap: () => showOceanicSnack(
                                        context,
                                        'Masuk terlebih dahulu untuk membuka Live Map kapal.',
                                      ),
                                    ),
                                    _FeatureSquareItem(
                                      iconWidget: const Icon(
                                        Icons.warning_amber_rounded,
                                        color: OceanicColors.navy,
                                        size: 24,
                                      ),
                                      label: 'SOS',
                                      onTap: () => context.push('/sos'),
                                    ),
                                    _FeatureSquareItem(
                                      iconWidget: const Icon(
                                        Icons.auto_awesome_outlined,
                                        color: OceanicColors.navy,
                                        size: 24,
                                      ),
                                      label: 'AI',
                                      onTap: () => showOceanicSnack(
                                        context,
                                        'Pemindai ikan AI aktif di akun Kru setelah login.',
                                      ),
                                    ),
                                    _FeatureSquareItem(
                                      iconWidget: const _RainCloudIcon(size: 24),
                                      label: 'Cuaca Laut',
                                      onTap: () => context.push('/cuaca'),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 30),
                              SizedBox(
                                width: double.infinity,
                                height: 48,
                                child: ElevatedButton(
                                  onPressed: () => context.go('/login'),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: OceanicColors.navy,
                                    foregroundColor: Colors.white,
                                    elevation: 0,
                                    shape: RoundedRectangleBorder(
                                      borderRadius: BorderRadius.circular(24),
                                    ),
                                  ),
                                  child: const Text(
                                    'Masuk',
                                    style: TextStyle(
                                      fontSize: 14,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                ),
                              ),
                              const SizedBox(height: 14),
                              Center(
                                child: Column(
                                  children: [
                                    const Text(
                                      'Ada Kendala?',
                                      style: TextStyle(
                                        fontSize: 12.2,
                                        color: OceanicColors.textSecondary,
                                      ),
                                    ),
                                    const SizedBox(height: 2),
                                    GestureDetector(
                                      onTap: () => _showAdminContact(context),
                                      child: const Text(
                                        'Hubungi Admin',
                                        style: TextStyle(
                                          fontSize: 13.5,
                                          fontWeight: FontWeight.w800,
                                          color: OceanicColors.navy,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 60),
                      ],
                    ),
                  ),
                ),
                // Bottom rounded tray Layanan Lainnya.
                Container(
                  width: double.infinity,
                  decoration: const BoxDecoration(
                    color: Color(0xFFF2F6FD),
                    borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
                  ),
                  padding: EdgeInsets.fromLTRB(
                    20,
                    20,
                    20,
                    18 + MediaQuery.paddingOf(context).bottom,
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Text(
                        'Layanan Lainnya',
                        style: TextStyle(
                          fontSize: 14.5,
                          fontWeight: FontWeight.w800,
                          color: OceanicColors.textDark,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          _ServiceSquareTile(
                            icon: Icons.menu_book_outlined,
                            label: 'Panduan',
                            onTap: () => _showInfoSheet(
                              context,
                              'Panduan Aplikasi',
                              'Gunakan ID Nahkoda (555-001) atau Kru (333-001) untuk memantau pelayaran, mencatat tangkapan AI, dan mengirim sinyal darurat SOS.',
                            ),
                          ),
                          const SizedBox(width: 9),
                          _ServiceSquareTile(
                            icon: Icons.assignment_turned_in_outlined,
                            label: 'Dokumen\nWajib',
                            onTap: () => _showInfoSheet(
                              context,
                              'Dokumen Wajib Berlayar',
                              'SIPI, Pas Besar, Sertifikat ANT-IV, BST, Buku Pelaut, dan BPJS Ketenagakerjaan Kru aktif.',
                            ),
                          ),
                          const SizedBox(width: 9),
                          _ServiceSquareTile(
                            icon: Icons.anchor_rounded,
                            label: 'Info\nPelabuhan',
                            onTap: () => _showInfoSheet(
                              context,
                              'Pelabuhan Perikanan Cilacap',
                              'Posko Operasi Aktif 24 Jam · Kanal Darurat VHF Ch-16 · Mercusuar Apung MA-01 hingga MA-06.',
                            ),
                          ),
                          const SizedBox(width: 9),
                          _ServiceSquareTile(
                            icon: Icons.chat_bubble_outline_rounded,
                            label: 'Hubungi\nAdmin',
                            onTap: () => _showAdminContact(context),
                          ),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Center(
                        child: GestureDetector(
                          onTap: () => _showInfoSheet(
                            context,
                            'Tentang Oceanic Sails',
                            'Oceanic Sails Mobile V.1.0 membantu Nahkoda dan Kru mencatat hasil tangkapan, memantau cuaca & posisi kapal via Mercusuar Apung, serta menjaga keselamatan di laut.',
                          ),
                          child: const Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.info_outline_rounded,
                                size: 16,
                                color: OceanicColors.navy,
                              ),
                              SizedBox(width: 6),
                              Text(
                                'Tentang aplikasi',
                                style: TextStyle(
                                  fontSize: 12.2,
                                  fontWeight: FontWeight.w500,
                                  color: OceanicColors.textBody,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _showAdminContact(BuildContext context) {
    _showInfoSheet(
      context,
      'Hubungi Admin Pelabuhan',
      'Posko PPS Cilacap · Admin Sari\nTelepon / WA: (0282) 534-210 / 0811-2650-001\nKanal Radio Darurat: VHF CH-16',
    );
  }

  void _showInfoSheet(BuildContext context, String title, String message) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(24, 16, 24, 28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 44,
                height: 4,
                decoration: BoxDecoration(
                  color: OceanicColors.borderStrong,
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
            ),
            const SizedBox(height: 18),
            Text(
              title,
              style: const TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w700,
                color: OceanicColors.navy,
              ),
            ),
            const SizedBox(height: 10),
            Text(
              message,
              style: const TextStyle(
                fontSize: 13.5,
                height: 1.5,
                color: OceanicColors.textBody,
              ),
            ),
            const SizedBox(height: 20),
            OceanicPrimaryButton(
              label: 'Tutup',
              onPressed: () => Navigator.of(ctx).pop(),
              height: 46,
            ),
          ],
        ),
      ),
    );
  }
}

class _WelcomeWaveBgPainter extends CustomPainter {
  const _WelcomeWaveBgPainter({required this.topInset});

  final double topInset;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final y1 = topInset + 92.0;
    final y2 = topInset + 146.0;

    final midBand = Path()
      ..moveTo(0, y1 - 8)
      ..lineTo(w, y1 - 24)
      ..lineTo(w, y2 - 4)
      ..cubicTo(w * 0.78, y2 + 12, w * 0.56, y2 - 18, w * 0.34, y2 - 2)
      ..cubicTo(w * 0.16, y2 + 8, w * 0.06, y2 - 8, 0, y2 + 2)
      ..close();
    canvas.drawPath(midBand, Paint()..color = const Color(0xFFEDF4FD));

    final topBand = Path()
      ..moveTo(0, 0)
      ..lineTo(w, 0)
      ..lineTo(w, y1 - 16)
      ..cubicTo(w * 0.80, y1 + 4, w * 0.58, y1 - 24, w * 0.42, y1 - 8)
      ..cubicTo(w * 0.24, y1 + 10, w * 0.10, y1 - 8, 0, y1 + 2)
      ..close();

    canvas.save();
    canvas.clipPath(topBand);
    canvas.drawRect(
      Rect.fromLTWH(0, 0, w, y1 + 32),
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFFD8ECF8), Color(0xFFE3F2FA)],
        ).createShader(Rect.fromLTWH(0, 0, w, y1 + 32)),
    );
    canvas.drawCircle(
      Offset(w * 0.80, topInset + 22),
      w * 0.18,
      Paint()..color = Colors.white.withValues(alpha: 0.58),
    );
    canvas.restore();

    final crest = Path()
      ..moveTo(0, y1 + 2)
      ..cubicTo(w * 0.10, y1 - 8, w * 0.24, y1 + 10, w * 0.42, y1 - 8)
      ..cubicTo(w * 0.58, y1 - 24, w * 0.80, y1 + 4, w, y1 - 16);
    canvas.drawPath(
      crest,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.2
        ..color = const Color(0xFFBFD4E9),
    );
  }

  @override
  bool shouldRepaint(covariant _WelcomeWaveBgPainter old) =>
      old.topInset != topInset;
}

class _RainCloudIcon extends StatelessWidget {
  const _RainCloudIcon({this.size = 24});

  final double size;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(painter: _RainCloudPainter()),
    );
  }
}

class _RainCloudPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / 24.0;
    final p = Paint()
      ..color = OceanicColors.navy
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.85 * s
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final cloud = Path()
      ..moveTo(6.5 * s, 14.5 * s)
      ..cubicTo(4.0 * s, 14.5 * s, 2.5 * s, 12.8 * s, 3.0 * s, 10.6 * s)
      ..cubicTo(3.4 * s, 8.8 * s, 5.0 * s, 7.8 * s, 6.8 * s, 8.1 * s)
      ..cubicTo(7.6 * s, 5.4 * s, 10.2 * s, 4.0 * s, 12.8 * s, 4.5 * s)
      ..cubicTo(15.2 * s, 4.9 * s, 16.9 * s, 6.8 * s, 17.1 * s, 9.0 * s)
      ..cubicTo(19.6 * s, 9.0 * s, 21.0 * s, 10.6 * s, 20.8 * s, 12.4 * s)
      ..cubicTo(20.6 * s, 13.8 * s, 19.3 * s, 14.5 * s, 17.5 * s, 14.5 * s)
      ..close();
    canvas.drawPath(cloud, p);

    // Three slanted raindrops beneath cloud.
    canvas.drawLine(Offset(8.5 * s, 17.5 * s), Offset(7.5 * s, 20.2 * s), p);
    canvas.drawLine(Offset(12.2 * s, 17.5 * s), Offset(11.2 * s, 20.2 * s), p);
    canvas.drawLine(Offset(15.9 * s, 17.5 * s), Offset(14.9 * s, 20.2 * s), p);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

class _HeaderPill extends StatelessWidget {
  const _HeaderPill({
    required this.icon,
    required this.label,
    this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: const Color(0xFFD0DCEB)),
          boxShadow: const [
            BoxShadow(
              color: Color(0x0D0F172A),
              blurRadius: 6,
              offset: Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 15, color: OceanicColors.navy),
            const SizedBox(width: 5),
            Text(
              label,
              style: const TextStyle(
                color: OceanicColors.textDark,
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _WelcomePhotoCard extends StatelessWidget {
  const _WelcomePhotoCard({required this.asset, required this.width});

  final String asset;
  final double width;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        boxShadow: OceanicShadows.card,
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(20),
        child: Image.asset(
          asset,
          fit: BoxFit.cover,
        ),
      ),
    );
  }
}

class _FeatureSquareItem extends StatelessWidget {
  const _FeatureSquareItem({
    required this.iconWidget,
    required this.label,
    required this.onTap,
  });

  final Widget iconWidget;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 54,
              height: 54,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(16),
                boxShadow: const [
                  BoxShadow(
                    color: Color(0x0D0F172A),
                    blurRadius: 8,
                    offset: Offset(0, 3),
                  ),
                ],
              ),
              child: iconWidget,
            ),
            const SizedBox(height: 8),
            Text(
              label,
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w500,
                color: OceanicColors.textDark,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ServiceSquareTile extends StatelessWidget {
  const _ServiceSquareTile({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          height: 90,
          padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 10),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            boxShadow: const [
              BoxShadow(
                color: Color(0x0A0F172A),
                blurRadius: 6,
                offset: Offset(0, 2),
              ),
            ],
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, color: OceanicColors.navy, size: 22),
              const SizedBox(height: 6),
              Text(
                label,
                textAlign: TextAlign.center,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 10.2,
                  fontWeight: FontWeight.w500,
                  color: OceanicColors.textDark,
                  height: 1.18,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
