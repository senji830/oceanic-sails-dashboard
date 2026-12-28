import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'theme.dart';

class MaritimeMapCanvas extends StatefulWidget {
  const MaritimeMapCanvas({
    super.key,
    this.isOffline = false,
    this.showRescueRoute = false,
    this.showWaveOverlay = false,
    this.docked = false,
    this.height,
  });

  final bool isOffline;
  final bool showRescueRoute;
  final bool showWaveOverlay;
  final bool docked;
  final double? height;

  @override
  State<MaritimeMapCanvas> createState() => _MaritimeMapCanvasState();
}

class _MaritimeMapCanvasState extends State<MaritimeMapCanvas>
    with SingleTickerProviderStateMixin {
  late final AnimationController _pulseController;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2400),
    )..repeat();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _pulseController.stop();
      _pulseController.value = 0.0;
    } else if (!_pulseController.isAnimating) {
      _pulseController.repeat();
    }
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: widget.height,
      width: double.infinity,
      child: Stack(
        fit: StackFit.expand,
        children: [
          // Static high-detail background & vector chart cached via RepaintBoundary.
          RepaintBoundary(
            child: Stack(
              fit: StackFit.expand,
              children: [
                const DecoratedBox(
                  decoration: BoxDecoration(gradient: OceanicGradients.sea),
                ),
                Image.asset(
                  'assets/ui/Peta.png',
                  fit: BoxFit.cover,
                  alignment: Alignment.center,
                  opacity: const AlwaysStoppedAnimation(0.28),
                ),
                DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [
                        const Color(0xFF0A2458).withValues(alpha: 0.62),
                        const Color(0xFF08204D).withValues(alpha: 0.56),
                        const Color(0xFF06193E).withValues(alpha: 0.72),
                      ],
                    ),
                  ),
                ),
                CustomPaint(
                  painter: _StaticMaritimeMapPainter(
                    isOffline: widget.isOffline,
                    showRescueRoute: widget.showRescueRoute,
                    showWaveOverlay: widget.showWaveOverlay,
                    docked: widget.docked,
                  ),
                ),
              ],
            ),
          ),
          // Lightweight 60fps pulse-only overlay (zero computeMetrics allocations).
          RepaintBoundary(
            child: AnimatedBuilder(
              animation: _pulseController,
              builder: (context, _) {
                return CustomPaint(
                  painter: _PulseOverlayPainter(
                    pulse: _pulseController.value,
                    isOffline: widget.isOffline,
                    showRescueRoute: widget.showRescueRoute,
                    docked: widget.docked,
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

Offset _shipPosition(Size size, {required bool docked, required bool isOffline}) {
  if (docked) return Offset(size.width * 0.25, size.height * 0.36);
  if (isOffline) return Offset(size.width * 0.47, size.height * 0.58);
  return Offset(size.width * 0.49, size.height * 0.56);
}

class _StaticMaritimeMapPainter extends CustomPainter {
  _StaticMaritimeMapPainter({
    required this.isOffline,
    required this.showRescueRoute,
    required this.showWaveOverlay,
    required this.docked,
  });

  final bool isOffline;
  final bool showRescueRoute;
  final bool showWaveOverlay;
  final bool docked;

  @override
  void paint(Canvas canvas, Size size) {
    // Subtle dark landmass corner matching Cilacap coastline (top-left).
    final coast = Path()
      ..moveTo(0, 0)
      ..lineTo(size.width * 0.56, 0)
      ..cubicTo(
        size.width * 0.48,
        size.height * 0.22,
        size.width * 0.24,
        size.height * 0.28,
        0,
        size.height * 0.48,
      )
      ..close();
    canvas.drawPath(
      coast,
      Paint()..color = const Color(0xFF1E2D3D).withValues(alpha: 0.72),
    );

    // Subtle nautical grid lines.
    final gridPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.065)
      ..strokeWidth = 0.8;
    for (double x = 36; x < size.width; x += 56) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    for (double y = 36; y < size.height; y += 56) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    // Subtle bathymetry ripple lines along coast.
    final contourPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.0
      ..color = const Color(0xFF60A5FA).withValues(alpha: 0.22);
    for (var i = 0; i < 4; i++) {
      final offset = i * 16.0;
      final c = Path()
        ..moveTo(size.width * 0.56 + offset, 0)
        ..cubicTo(
          size.width * 0.49 + offset,
          size.height * 0.24,
          size.width * 0.26 + offset,
          size.height * 0.30 + offset * 0.5,
          0,
          size.height * 0.50 + offset,
        );
      canvas.drawPath(c, contourPaint);
    }

    // Fishing / Wave Zones.
    final zoneBCenter = Offset(size.width * 0.24, size.height * 0.69);
    final zoneACenter = Offset(
      size.width * (docked ? 0.57 : 0.61),
      size.height * (docked ? 0.60 : 0.79),
    );
    if (!docked) {
      _drawDashedOval(
        canvas,
        zoneBCenter,
        size.width * 0.17,
        size.height * 0.082,
        const Color(0xFF94A3B8),
        fillAlpha: showWaveOverlay ? 0.12 : 0.05,
      );
      _drawText(
        canvas,
        showWaveOverlay ? 'ZONA B\nWaspada' : 'ZONA B',
        zoneBCenter + Offset(0, showWaveOverlay ? 6 : 0),
        TextStyle(
          color: const Color(0xFFCBD5E1),
          fontSize: showWaveOverlay ? 9.5 : 10,
          fontWeight: FontWeight.w700,
          height: 1.25,
        ),
      );
      if (showWaveOverlay) {
        _drawPillLabel(
          canvas,
          '2,1 m',
          zoneBCenter - const Offset(0, 30),
          Colors.white,
          OceanicColors.navy,
          fontSize: 10.5,
        );
      }
    }

    _drawDashedOval(
      canvas,
      zoneACenter,
      size.width * 0.20,
      size.height * (docked ? 0.08 : 0.11),
      const Color(0xFF60A5FA),
      fillAlpha: 0.14,
    );
    _drawText(
      canvas,
      'ZONA A',
      zoneACenter + Offset(0, docked ? 0 : 14),
      const TextStyle(
        color: Color(0xFF7DD3FC),
        fontSize: 10,
        fontWeight: FontWeight.w700,
      ),
    );
    if (showWaveOverlay && !docked) {
      _drawPillLabel(
        canvas,
        '1,0 m',
        Offset(zoneACenter.dx + 44, zoneACenter.dy - 26),
        Colors.white,
        OceanicColors.navy,
        fontSize: 10.5,
      );
    }

    // Secondary buoy MA-01 visible in docked mode (Image 9).
    if (docked) {
      final ma01 = Offset(size.width * 0.35, size.height * 0.70);
      canvas.drawCircle(ma01, 15, Paint()..color = const Color(0xFF1E3A8A));
      canvas.drawCircle(
        ma01,
        15,
        Paint()
          ..color = Colors.white
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2.0,
      );
      final tp = Paint()
        ..color = Colors.white
        ..strokeWidth = 1.8
        ..strokeCap = StrokeCap.round;
      canvas.drawLine(Offset(ma01.dx, ma01.dy - 5), Offset(ma01.dx - 4, ma01.dy + 6), tp);
      canvas.drawLine(Offset(ma01.dx, ma01.dy - 5), Offset(ma01.dx + 4, ma01.dy + 6), tp);
      canvas.drawLine(Offset(ma01.dx - 5, ma01.dy + 6), Offset(ma01.dx + 5, ma01.dy + 6), tp);
      _drawPillLabel(
        canvas,
        'MA-01',
        Offset(ma01.dx, ma01.dy + 26),
        Colors.white,
        OceanicColors.navy,
        fontSize: 9.8,
      );
    }

    // Range circle around primary buoy MA-02.
    final buoyPos = Offset(size.width * 0.72, size.height * 0.38);
    final rangeRadius = size.width * 0.24;
    canvas.drawCircle(
      buoyPos,
      rangeRadius,
      Paint()..color = const Color(0xFF3B82F6).withValues(alpha: 0.08),
    );
    _drawDashedCircle(
      canvas,
      buoyPos,
      rangeRadius,
      const Color(0xFF93C5FD).withValues(alpha: 0.42),
    );

    // Primary buoy MA-02 circular white-bordered badge.
    canvas.drawCircle(buoyPos, 17, Paint()..color = const Color(0xFF1E3A8A));
    canvas.drawCircle(
      buoyPos,
      17,
      Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.4,
    );
    // Crisp tower glyph.
    final towerPaint = Paint()
      ..color = Colors.white
      ..strokeWidth = 2.0
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(Offset(buoyPos.dx, buoyPos.dy - 6), Offset(buoyPos.dx - 4.5, buoyPos.dy + 7), towerPaint);
    canvas.drawLine(Offset(buoyPos.dx, buoyPos.dy - 6), Offset(buoyPos.dx + 4.5, buoyPos.dy + 7), towerPaint);
    canvas.drawLine(Offset(buoyPos.dx - 6, buoyPos.dy + 7), Offset(buoyPos.dx + 6, buoyPos.dy + 7), towerPaint);
    canvas.drawLine(Offset(buoyPos.dx - 3, buoyPos.dy + 1), Offset(buoyPos.dx + 3, buoyPos.dy + 1), towerPaint);
    canvas.drawCircle(Offset(buoyPos.dx, buoyPos.dy - 7.5), 2.0, Paint()..color = Colors.white);

    _drawPillLabel(
      canvas,
      'MA-02',
      Offset(buoyPos.dx, buoyPos.dy + 31),
      Colors.white,
      OceanicColors.navy,
      fontSize: 10.2,
    );

    // Port pin (Pelabuhan Cilacap).
    final portPos = Offset(size.width * 0.16, size.height * 0.30);
    canvas.drawCircle(portPos, 13, Paint()..color = Colors.white);
    canvas.drawCircle(
      portPos,
      5.2,
      Paint()
        ..color = OceanicColors.navy
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.2,
    );
    _drawText(
      canvas,
      'Pelabuhan Cilacap',
      Offset(portPos.dx + 72, portPos.dy),
      const TextStyle(
        color: Colors.white,
        fontSize: 11,
        fontWeight: FontWeight.w700,
      ),
    );

    final shipPos = _shipPosition(size, docked: docked, isOffline: isOffline);
    if (showRescueRoute) {
      final targetPos = Offset(size.width * 0.78, size.height * 0.68);
      final rescuePath = Path()
        ..moveTo(shipPos.dx, shipPos.dy)
        ..quadraticBezierTo(
          size.width * 0.65,
          size.height * 0.55,
          targetPos.dx,
          targetPos.dy,
        );
      canvas.drawPath(
        rescuePath,
        Paint()
          ..color = OceanicColors.redBright
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3.2
          ..strokeCap = StrokeCap.round,
      );
      canvas.drawCircle(targetPos, 11, Paint()..color = OceanicColors.red);
      canvas.drawCircle(
        targetPos,
        11,
        Paint()
          ..color = Colors.white
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2,
      );
      _drawText(
        canvas,
        '!',
        targetPos,
        const TextStyle(
          color: Colors.white,
          fontSize: 12,
          fontWeight: FontWeight.w800,
        ),
      );
    } else if (!docked) {
      // Soft wake lines behind ship.
      final wakePaint = Paint()
        ..color = Colors.white.withValues(alpha: 0.22)
        ..strokeWidth = 1.6
        ..strokeCap = StrokeCap.round;
      canvas.drawLine(
        Offset(shipPos.dx - 16, shipPos.dy - 58),
        Offset(shipPos.dx - 3, shipPos.dy - 14),
        wakePaint,
      );
      canvas.drawLine(
        Offset(shipPos.dx - 24, shipPos.dy - 52),
        Offset(shipPos.dx - 7, shipPos.dy - 12),
        wakePaint,
      );

      // Glowing blue sailed track.
      final sailedPath = Path()
        ..moveTo(portPos.dx + 4, portPos.dy + 6)
        ..cubicTo(
          size.width * 0.30,
          size.height * 0.40,
          size.width * 0.45,
          size.height * 0.46,
          shipPos.dx,
          shipPos.dy,
        );
      canvas.drawPath(
        sailedPath,
        Paint()
          ..color = const Color(0xFF38BDF8).withValues(alpha: 0.36)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 10.0
          ..strokeCap = StrokeCap.round,
      );
      canvas.drawPath(
        sailedPath,
        Paint()
          ..color = const Color(0xFF7DD3FC)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3.2
          ..strokeCap = StrokeCap.round,
      );

      // Forward light-cone radar beam ahead of ship heading.
      final cone = Path()
        ..moveTo(shipPos.dx, shipPos.dy)
        ..lineTo(shipPos.dx + 58, shipPos.dy + 84)
        ..lineTo(shipPos.dx - 8, shipPos.dy + 98)
        ..close();
      canvas.drawPath(
        cone,
        Paint()
          ..shader = LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              const Color(0xFF60A5FA).withValues(alpha: 0.30),
              const Color(0xFF60A5FA).withValues(alpha: 0.0),
            ],
          ).createShader(Rect.fromLTWH(shipPos.dx - 20, shipPos.dy, 90, 100)),
      );

      // Dashed remaining path to Zona A glowing target dot.
      final remainingPath = Path()
        ..moveTo(shipPos.dx, shipPos.dy + 12)
        ..quadraticBezierTo(
          size.width * 0.49,
          size.height * 0.68,
          zoneACenter.dx - 4,
          zoneACenter.dy - 14,
        );
      _drawDashedPath(
        canvas,
        remainingPath,
        Colors.white.withValues(alpha: 0.90),
        strokeWidth: 2.6,
        dash: 5,
        gap: 7,
      );

      final dest = Offset(zoneACenter.dx - 4, zoneACenter.dy - 14);
      canvas.drawCircle(
        dest,
        9.5,
        Paint()..color = const Color(0xFF38BDF8).withValues(alpha: 0.45),
      );
      canvas.drawCircle(dest, 5.5, Paint()..color = const Color(0xFFBAE6FD));
    }

    // Main vessel marker (KM Samudra Jaya) with heading rotation.
    canvas.save();
    canvas.translate(shipPos.dx, shipPos.dy);
    canvas.rotate(docked ? 0.42 : 2.95);
    final shipScale = docked ? 1.38 : 1.0;
    canvas.scale(shipScale, shipScale);
    final shipPath = Path()
      ..moveTo(0, -19)
      ..cubicTo(9, -8, 10, 8, 7, 17)
      ..lineTo(-7, 17)
      ..cubicTo(-10, 8, -9, -8, 0, -19)
      ..close();
    canvas.drawPath(shipPath, Paint()..color = Colors.white);
    canvas.drawPath(
      shipPath,
      Paint()
        ..color = OceanicColors.navyDeep
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.9,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(-4, -3, 8, 9),
        const Radius.circular(2),
      ),
      Paint()..color = OceanicColors.navy,
    );
    canvas.restore();

    if (docked) {
      _drawPillLabel(
        canvas,
        '• Bersandar',
        Offset(shipPos.dx, shipPos.dy + 42),
        Colors.white,
        OceanicColors.navy,
        fontSize: 10.2,
      );
    }
  }

  void _drawDashedOval(
    Canvas canvas,
    Offset center,
    double rx,
    double ry,
    Color color, {
    double fillAlpha = 0.08,
  }) {
    final rect = Rect.fromCenter(center: center, width: rx * 2, height: ry * 2);
    canvas.drawOval(rect, Paint()..color = color.withValues(alpha: fillAlpha));
    _drawDashedPath(
      canvas,
      Path()..addOval(rect),
      color.withValues(alpha: 0.72),
      strokeWidth: 1.5,
    );
  }

  void _drawDashedCircle(Canvas canvas, Offset center, double radius, Color color) {
    final rect = Rect.fromCircle(center: center, radius: radius);
    _drawDashedPath(canvas, Path()..addOval(rect), color, strokeWidth: 1.2);
  }

  void _drawDashedPath(
    Canvas canvas,
    Path path,
    Color color, {
    double strokeWidth = 2,
    double dash = 6,
    double gap = 5,
  }) {
    final paint = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = strokeWidth
      ..strokeCap = StrokeCap.round;
    for (final metric in path.computeMetrics()) {
      double dist = 0;
      while (dist < metric.length) {
        final end = math.min(dist + dash, metric.length);
        canvas.drawPath(metric.extractPath(dist, end), paint);
        dist += dash + gap;
      }
    }
  }

  void _drawText(Canvas canvas, String text, Offset center, TextStyle style) {
    final tp = TextPainter(
      text: TextSpan(text: text, style: style),
      textAlign: TextAlign.center,
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, center - Offset(tp.width / 2, tp.height / 2));
  }

  void _drawPillLabel(
    Canvas canvas,
    String text,
    Offset center,
    Color bg,
    Color fg, {
    double fontSize = 10,
  }) {
    final tp = TextPainter(
      text: TextSpan(
        text: text,
        style: TextStyle(
          color: fg,
          fontSize: fontSize,
          fontWeight: FontWeight.w800,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    final rect = RRect.fromRectAndRadius(
      Rect.fromCenter(
        center: center,
        width: tp.width + 18,
        height: tp.height + 7,
      ),
      const Radius.circular(999),
    );
    canvas.drawRRect(rect, Paint()..color = bg);
    tp.paint(canvas, center - Offset(tp.width / 2, tp.height / 2));
  }

  @override
  bool shouldRepaint(covariant _StaticMaritimeMapPainter oldDelegate) {
    return oldDelegate.isOffline != isOffline ||
        oldDelegate.showRescueRoute != showRescueRoute ||
        oldDelegate.showWaveOverlay != showWaveOverlay ||
        oldDelegate.docked != docked;
  }
}

class _PulseOverlayPainter extends CustomPainter {
  _PulseOverlayPainter({
    required this.pulse,
    required this.isOffline,
    required this.showRescueRoute,
    required this.docked,
  });

  final double pulse;
  final bool isOffline;
  final bool showRescueRoute;
  final bool docked;

  @override
  void paint(Canvas canvas, Size size) {
    // Beacon MA-02 soft ripple.
    final buoyPos = Offset(size.width * 0.72, size.height * 0.38);
    canvas.drawCircle(
      buoyPos,
      19 + pulse * 26,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.6
        ..color = const Color(0xFF60A5FA).withValues(alpha: (1 - pulse) * 0.48),
    );

    if (showRescueRoute) {
      final targetPos = Offset(size.width * 0.78, size.height * 0.68);
      canvas.drawCircle(
        targetPos,
        14 + pulse * 24,
        Paint()
          ..color = OceanicColors.redBright.withValues(alpha: (1 - pulse) * 0.35),
      );
    }

    // Active vessel dark halo ring.
    final shipPos = _shipPosition(size, docked: docked, isOffline: isOffline);
    final haloColor =
        isOffline ? OceanicColors.amberBright : const Color(0xFF38BDF8);
    canvas.drawCircle(
      shipPos,
      docked ? 22 : 24 + pulse * 6,
      Paint()..color = haloColor.withValues(alpha: 0.22),
    );
  }

  @override
  bool shouldRepaint(covariant _PulseOverlayPainter oldDelegate) {
    return oldDelegate.pulse != pulse ||
        oldDelegate.isOffline != isOffline ||
        oldDelegate.showRescueRoute != showRescueRoute ||
        oldDelegate.docked != docked;
  }
}
