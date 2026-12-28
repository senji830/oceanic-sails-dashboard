import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../data/seed_data.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/oceanic_illustrations.dart';
import '../../core/theme.dart';

class WeatherScreen extends StatelessWidget {
  const WeatherScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF8EA1BE),
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 18),
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.fromLTRB(18, 18, 18, 20),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(28),
                boxShadow: const [
                  BoxShadow(
                    color: Color(0x28091936),
                    blurRadius: 28,
                    offset: Offset(0, 12),
                  ),
                ],
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  // Header with X close button.
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Cuaca & Gelombang',
                              style: TextStyle(
                                fontSize: 19,
                                fontWeight: FontWeight.w800,
                                color: OceanicColors.navy,
                              ),
                            ),
                            SizedBox(height: 2),
                            Text(
                              'Perairan Selatan Cilacap · 20.00',
                              style: TextStyle(
                                fontSize: 11.2,
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                      GestureDetector(
                        onTap: () => context.canPop()
                            ? context.pop()
                            : context.go('/beranda'),
                        child: Container(
                          width: 36,
                          height: 36,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                            border: Border.all(color: const Color(0xFFDCE6F4)),
                          ),
                          child: const Icon(
                            Icons.close_rounded,
                            size: 20,
                            color: OceanicColors.navy,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),

                  // Blue wave hero banner with SunCloudBadge.
                  ClipRRect(
                    borderRadius: BorderRadius.circular(20),
                    child: Container(
                      width: double.infinity,
                      padding: const EdgeInsets.fromLTRB(18, 16, 14, 16),
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.topLeft,
                          end: Alignment.bottomRight,
                          colors: [
                            Color(0xFF1E6BF1),
                            Color(0xFF3E8AF7),
                          ],
                        ),
                      ),
                      child: Stack(
                        children: [
                          const Positioned.fill(
                            child: WaveBannerBackdrop(opacity: 0.16),
                          ),
                          const Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Tinggi gelombang',
                                      style: TextStyle(
                                        color: Color(0xFFE0EDFF),
                                        fontSize: 12,
                                        fontWeight: FontWeight.w500,
                                      ),
                                    ),
                                    SizedBox(height: 4),
                                    Row(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.baseline,
                                      textBaseline: TextBaseline.alphabetic,
                                      children: [
                                        Text(
                                          '1,2',
                                          style: TextStyle(
                                            color: Colors.white,
                                            fontSize: 42,
                                            fontWeight: FontWeight.w800,
                                            height: 1.0,
                                          ),
                                        ),
                                        SizedBox(width: 6),
                                        Text(
                                          'm',
                                          style: TextStyle(
                                            color: Colors.white,
                                            fontSize: 18,
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                              SunCloudBadge(width: 112, height: 74),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 14),

                  // 2x3 metric grid (6 white bordered tiles with circular soft-blue icons).
                  const Row(
                    children: [
                      _WeatherMetricCard('Angin', '14 km/j', Icons.air_rounded),
                      SizedBox(width: 8),
                      _WeatherMetricCard(
                        'Visibilitas',
                        '9 km',
                        Icons.visibility_outlined,
                      ),
                      SizedBox(width: 8),
                      _WeatherMetricCard(
                        'Hujan',
                        '20 %',
                        Icons.water_drop_outlined,
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  const Row(
                    children: [
                      _WeatherMetricCard(
                        'Suhu laut',
                        '28 °C',
                        Icons.waves_rounded,
                      ),
                      SizedBox(width: 8),
                      _WeatherMetricCard(
                        'Arus',
                        '0,6 m/s',
                        Icons.explore_outlined,
                      ),
                      SizedBox(width: 8),
                      _WeatherMetricCard(
                        'Pasang',
                        '1,4 m',
                        Icons.schedule_rounded,
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),

                  // Prakiraan 24 Jam card with smooth curve & dark 1,6 m peak badge.
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(18),
                      border: Border.all(color: OceanicColors.border),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const Expanded(
                              child: Text(
                                'Prakiraan 24 Jam',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w800,
                                  color: OceanicColors.textDark,
                                ),
                              ),
                            ),
                            const SizedBox(width: 6),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 9,
                                vertical: 4,
                              ),
                              decoration: BoxDecoration(
                                color: OceanicColors.blueSoft,
                                borderRadius: BorderRadius.circular(99),
                              ),
                              child: const Text(
                                'Puncak 1,6 m · 02.00',
                                style: TextStyle(
                                  fontSize: 9.5,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.primary,
                                ),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        SizedBox(
                          height: 112,
                          width: double.infinity,
                          child: CustomPaint(
                            painter: _WaveForecastModalPainter(
                              points: SeedData.forecast24h,
                            ),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 12),

                  // 3 horizontal zone cards with bordered Zona B.
                  Row(
                    children: [
                      const _ZoneMiniCard(
                        title: 'Zona A · Selatan',
                        wave: '1,2 m',
                        status: 'Layak',
                        safe: true,
                      ),
                      const SizedBox(width: 7),
                      const _ZoneMiniCard(
                        title: 'Zona B · Barat',
                        wave: '2,4 m',
                        status: 'Waspada',
                        safe: false,
                        highlighted: true,
                      ),
                      const SizedBox(width: 7),
                      const _ZoneMiniCard(
                        title: 'Zona C · Timur',
                        wave: '1,0 m',
                        status: 'Layak',
                        safe: true,
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),

                  OceanicPrimaryButton(
                    label: 'Lihat Zona di Peta',
                    height: 48,
                    onPressed: () => context.push('/peta'),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _WeatherMetricCard extends StatelessWidget {
  const _WeatherMetricCard(this.label, this.value, this.icon);

  final String label;
  final String value;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 10),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(color: OceanicColors.border),
        ),
        child: Row(
          children: [
            Container(
              width: 26,
              height: 26,
              decoration: const BoxDecoration(
                color: Color(0xFFEAF2FE),
                shape: BoxShape.circle,
              ),
              child: Icon(icon, size: 14, color: OceanicColors.primary),
            ),
            const SizedBox(width: 6),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 9.0,
                      color: OceanicColors.textSecondary,
                      height: 1.1,
                    ),
                  ),
                  const SizedBox(height: 1),
                  Text(
                    value,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 11.2,
                      fontWeight: FontWeight.w800,
                      color: OceanicColors.textDark,
                      height: 1.15,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ZoneMiniCard extends StatelessWidget {
  const _ZoneMiniCard({
    required this.title,
    required this.wave,
    required this.status,
    required this.safe,
    this.highlighted = false,
  });

  final String title;
  final String wave;
  final String status;
  final bool safe;
  final bool highlighted;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 10),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(13),
          border: Border.all(
            color: highlighted ? const Color(0xFF94A3B8) : OceanicColors.border,
            width: highlighted ? 1.2 : 1.0,
          ),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              title,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 8.8,
                color: OceanicColors.textSecondary,
              ),
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                Text(
                  wave,
                  style: const TextStyle(
                    fontSize: 11.2,
                    fontWeight: FontWeight.w800,
                    color: OceanicColors.textDark,
                  ),
                ),
                const SizedBox(width: 4),
                Flexible(
                  child: Text(
                    status,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 9.2,
                      fontWeight: FontWeight.w700,
                      color: safe ? OceanicColors.primary : OceanicColors.textDark,
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _WaveForecastModalPainter extends CustomPainter {
  _WaveForecastModalPainter({required this.points});

  final List<ForecastPoint> points;

  @override
  void paint(Canvas canvas, Size size) {
    const double maxWave = 2.4;
    const double topPad = 24;
    const double bottomPad = 22;
    const double hPad = 14;
    final chartW = size.width - hPad * 2;
    final chartH = size.height - topPad - bottomPad;
    final stepX = chartW / (points.length - 1);

    // Subtle dashed safe limit line at 2.0 m.
    final safeY = topPad + chartH * (1 - 2.0 / maxWave);
    final dashPaint = Paint()
      ..color = const Color(0xFFCBD5E1)
      ..strokeWidth = 1.2;
    for (double x = 0; x < size.width; x += 9) {
      canvas.drawLine(
        Offset(x, safeY),
        Offset(math.min(x + 4.5, size.width), safeY),
        dashPaint,
      );
    }

    final safeTp = TextPainter(
      text: const TextSpan(
        text: 'Batas aman 2,0 m',
        style: TextStyle(
          fontSize: 8.8,
          color: OceanicColors.textSecondary,
          fontWeight: FontWeight.w500,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    safeTp.paint(canvas, Offset(size.width - safeTp.width, safeY + 4));

    final offsets = <Offset>[];
    for (var i = 0; i < points.length; i++) {
      final x = hPad + i * stepX;
      final y = topPad + chartH * (1 - points[i].waveM / maxWave);
      offsets.add(Offset(x, y));
    }

    final linePath = Path()..moveTo(offsets.first.dx, offsets.first.dy);
    for (var i = 0; i < offsets.length - 1; i++) {
      final p0 = offsets[i];
      final p1 = offsets[i + 1];
      final cx = (p0.dx + p1.dx) / 2;
      linePath.cubicTo(cx, p0.dy, cx, p1.dy, p1.dx, p1.dy);
    }

    final areaPath = Path.from(linePath)
      ..lineTo(offsets.last.dx, size.height - bottomPad)
      ..lineTo(offsets.first.dx, size.height - bottomPad)
      ..close();

    canvas.drawPath(
      areaPath,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            OceanicColors.primary.withValues(alpha: 0.22),
            OceanicColors.primary.withValues(alpha: 0.02),
          ],
        ).createShader(Offset.zero & size),
    );
    canvas.drawPath(
      linePath,
      Paint()
        ..color = OceanicColors.primary
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.4
        ..strokeCap = StrokeCap.round,
    );

    for (var i = 0; i < offsets.length; i++) {
      final o = offsets[i];
      final isPeak = i == 2;
      canvas.drawCircle(o, isPeak ? 5.2 : 4.0, Paint()..color = Colors.white);
      canvas.drawCircle(
        o,
        isPeak ? 5.2 : 4.0,
        Paint()
          ..color = OceanicColors.primary
          ..style = PaintingStyle.stroke
          ..strokeWidth = isPeak ? 2.6 : 2.0,
      );

      // Dark navy pill badge above peak point `1,6 m`.
      if (isPeak) {
        final peakTp = TextPainter(
          text: const TextSpan(
            text: '1,6 m',
            style: TextStyle(
              color: Colors.white,
              fontSize: 9.2,
              fontWeight: FontWeight.w800,
            ),
          ),
          textDirection: TextDirection.ltr,
        )..layout();
        final pillRect = RRect.fromRectAndRadius(
          Rect.fromCenter(
            center: Offset(o.dx, o.dy - 17),
            width: peakTp.width + 14,
            height: peakTp.height + 6,
          ),
          const Radius.circular(99),
        );
        canvas.drawRRect(pillRect, Paint()..color = OceanicColors.navy);
        peakTp.paint(
          canvas,
          Offset(o.dx - peakTp.width / 2, o.dy - 17 - peakTp.height / 2),
        );
      }

      final tpTime = TextPainter(
        text: TextSpan(
          text: points[i].time,
          style: const TextStyle(
            fontSize: 9.2,
            color: OceanicColors.textSecondary,
            fontWeight: FontWeight.w500,
          ),
        ),
        textDirection: TextDirection.ltr,
      )..layout();
      tpTime.paint(
        canvas,
        Offset(
          (o.dx - tpTime.width / 2).clamp(0, size.width - tpTime.width),
          size.height - 14,
        ),
      );
    }
  }

  @override
  bool shouldRepaint(covariant _WaveForecastModalPainter oldDelegate) => false;
}
