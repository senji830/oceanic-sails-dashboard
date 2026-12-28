import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../data/seed_data.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class WeatherScreen extends StatelessWidget {
  const WeatherScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Cuaca & Gelombang',
                subtitle: 'Perairan Selatan Cilacap · 20.00 WIB',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Hero wave banner.
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          gradient: OceanicGradients.heroBlue,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'Tinggi gelombang',
                                    style: TextStyle(
                                      color: Color(0xFFCFE0FF),
                                      fontSize: 12,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                  const SizedBox(height: 6),
                                  const Row(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.baseline,
                                    textBaseline: TextBaseline.alphabetic,
                                    children: [
                                      Text(
                                        '1,2',
                                        style: TextStyle(
                                          color: Colors.white,
                                          fontSize: 44,
                                          fontWeight: FontWeight.w800,
                                          height: 1.0,
                                        ),
                                      ),
                                      SizedBox(width: 6),
                                      Text(
                                        'm',
                                        style: TextStyle(
                                          color: Color(0xFFCFE0FF),
                                          fontSize: 20,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 10),
                                  OceanicPill(
                                    label: 'Layak berlayar',
                                    backgroundColor:
                                        OceanicColors.green.withValues(alpha: 0.25),
                                    foregroundColor: const Color(0xFF86EFAC),
                                    dotColor: const Color(0xFF4ADE80),
                                  ),
                                ],
                              ),
                            ),
                            Container(
                              width: 78,
                              height: 78,
                              decoration: BoxDecoration(
                                color: Colors.white.withValues(alpha: 0.14),
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.waves_rounded,
                                color: Colors.white,
                                size: 42,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),

                      // 6 weather metrics grid.
                      const Row(
                        children: [
                          _WeatherMetricTile('Angin', '14 km/j', Icons.air_rounded),
                          SizedBox(width: 10),
                          _WeatherMetricTile('Visibilitas', '9 km', Icons.visibility_rounded),
                          SizedBox(width: 10),
                          _WeatherMetricTile('Hujan', '20 %', Icons.grain_rounded),
                        ],
                      ),
                      const SizedBox(height: 10),
                      const Row(
                        children: [
                          _WeatherMetricTile('Suhu laut', '28 °C', Icons.thermostat_rounded),
                          SizedBox(width: 10),
                          _WeatherMetricTile('Arus', '0,6 m/s', Icons.compare_arrows_rounded),
                          SizedBox(width: 10),
                          _WeatherMetricTile('Pasang', '1,4 m', Icons.height_rounded),
                        ],
                      ),
                      const SizedBox(height: 18),

                      // 24h Forecast Chart.
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'Prakiraan 24 Jam',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 14,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.textPrimary,
                                    ),
                                  ),
                                ),
                                SizedBox(width: 8),
                                OceanicPill(
                                  label: 'Puncak 1,6 m · 02.00',
                                  backgroundColor: OceanicColors.blueSoft,
                                  foregroundColor: OceanicColors.primary,
                                  fontSize: 10,
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            const Text(
                              'Batas aman 2,0 m (garis putus merah)',
                              style: TextStyle(
                                fontSize: 11,
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 14),
                            SizedBox(
                              height: 142,
                              width: double.infinity,
                              child: CustomPaint(
                                painter: _WaveForecastPainter(
                                  points: SeedData.forecast24h,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),

                      const SectionHeader(title: 'Kondisi Per Zona Tangkap'),
                      const SizedBox(height: 10),
                      ...SeedData.weatherZones.map((zone) => Padding(
                            padding: const EdgeInsets.only(bottom: 10),
                            child: OceanicCard(
                              padding: const EdgeInsets.all(14),
                              child: Row(
                                children: [
                                  Container(
                                    width: 42,
                                    height: 42,
                                    decoration: BoxDecoration(
                                      color: zone.safe
                                          ? OceanicColors.greenBg
                                          : OceanicColors.amberBg,
                                      borderRadius: BorderRadius.circular(12),
                                    ),
                                    child: Icon(
                                      zone.safe
                                          ? Icons.check_circle_outline_rounded
                                          : Icons.warning_amber_rounded,
                                      color: zone.safe
                                          ? OceanicColors.greenDark
                                          : OceanicColors.amberDark,
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          '${zone.name} · ${zone.direction}',
                                          style: const TextStyle(
                                            fontSize: 13.5,
                                            fontWeight: FontWeight.w700,
                                            color: OceanicColors.textPrimary,
                                          ),
                                        ),
                                        Text(
                                          'Angin ${zone.windKmh} km/j · Gelombang ${FormatHelper.decimalComma(zone.waveM)} m',
                                          style: const TextStyle(
                                            fontSize: 11.5,
                                            color: OceanicColors.textSecondary,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  OceanicPill(
                                    label: zone.safe ? 'Layak' : 'Waspada',
                                    backgroundColor: zone.safe
                                        ? OceanicColors.greenBg
                                        : OceanicColors.amberBg,
                                    foregroundColor: zone.safe
                                        ? OceanicColors.greenDark
                                        : OceanicColors.amberDark,
                                  ),
                                ],
                              ),
                            ),
                          )),
                      const SizedBox(height: 8),
                      OceanicPrimaryButton(
                        label: 'Lihat Zona di Peta',
                        icon: Icons.map_rounded,
                        onPressed: () => context.push('/peta'),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _WeatherMetricTile extends StatelessWidget {
  const _WeatherMetricTile(this.label, this.value, this.icon);

  final String label;
  final String value;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: OceanicCard(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 12),
        radius: 14,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, size: 18, color: OceanicColors.primary),
            const SizedBox(height: 8),
            Text(
              value,
              style: const TextStyle(
                fontSize: 14.5,
                fontWeight: FontWeight.w700,
                color: OceanicColors.navy,
              ),
            ),
            Text(
              label,
              style: const TextStyle(
                fontSize: 10.5,
                color: OceanicColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _WaveForecastPainter extends CustomPainter {
  _WaveForecastPainter({required this.points});

  final List<ForecastPoint> points;

  @override
  void paint(Canvas canvas, Size size) {
    const double maxWave = 2.4;
    const double topPad = 18;
    const double bottomPad = 24;
    final chartH = size.height - topPad - bottomPad;
    final stepX = size.width / (points.length - 1);

    // Safe limit dashed line at 2.0 m.
    final safeY = topPad + chartH * (1 - 2.0 / maxWave);
    final dashPaint = Paint()
      ..color = OceanicColors.red.withValues(alpha: 0.65)
      ..strokeWidth = 1.4;
    for (double x = 0; x < size.width; x += 10) {
      canvas.drawLine(Offset(x, safeY), Offset(x + 6, safeY), dashPaint);
    }

    final path = Path();
    final area = Path();
    final offsets = <Offset>[];
    for (var i = 0; i < points.length; i++) {
      final x = i * stepX;
      final y = topPad + chartH * (1 - points[i].waveM / maxWave);
      offsets.add(Offset(x, y));
      if (i == 0) {
        path.moveTo(x, y);
        area.moveTo(x, size.height - bottomPad);
        area.lineTo(x, y);
      } else {
        path.lineTo(x, y);
        area.lineTo(x, y);
      }
    }
    area
      ..lineTo(size.width, size.height - bottomPad)
      ..close();

    canvas.drawPath(
      area,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            OceanicColors.primary.withValues(alpha: 0.25),
            OceanicColors.primary.withValues(alpha: 0.02),
          ],
        ).createShader(Offset.zero & size),
    );
    canvas.drawPath(
      path,
      Paint()
        ..color = OceanicColors.primary
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.6
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );

    for (var i = 0; i < offsets.length; i++) {
      final o = offsets[i];
      canvas.drawCircle(o, 4.5, Paint()..color = Colors.white);
      canvas.drawCircle(
        o,
        4.5,
        Paint()
          ..color = i == 2 ? OceanicColors.amber : OceanicColors.primary
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.2,
      );

      final tpTime = TextPainter(
        text: TextSpan(
          text: points[i].time,
          style: const TextStyle(
            fontSize: 10,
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
          size.height - 16,
        ),
      );
    }
  }

  @override
  bool shouldRepaint(covariant _WaveForecastPainter oldDelegate) => false;
}
