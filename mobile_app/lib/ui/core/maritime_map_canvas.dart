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
                Opacity(
                  opacity: 0.42,
                  child: Image.asset(
                    'assets/ui/Peta.png',
                    fit: BoxFit.cover,
                    alignment: Alignment.center,
                  ),
                ),
                // Soft deep-sea tint so nautical routes, buoys & labels stay crisp.
                DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [
                        const Color(0xFF0A2458).withValues(alpha: 0.48),
                        const Color(0xFF061A44).withValues(alpha: 0.36),
                        const Color(0xFF041333).withValues(alpha: 0.62),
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
  if (docked) return Offset(size.width * 0.24, size.height * 0.35);
  if (isOffline) return Offset(size.width * 0.48, size.height * 0.60);
  return Offset(size.width * 0.56, size.height * 0.56);
}

class _BuoySpec {
  const _BuoySpec(this.id, this.fx, this.fy, this.active, {this.primary = false});

  final String id;
  final double fx;
  final double fy;
  final bool active;
  final bool primary;
}

const _buoys = [
  _BuoySpec('MA-01', 0.24, 0.52, true),
  _BuoySpec('MA-02', 0.72, 0.40, true, primary: true),
  _BuoySpec('MA-03', 0.88, 0.58, true),
  _BuoySpec('MA-04', 0.14, 0.76, false),
  _BuoySpec('MA-05', 0.46, 0.82, true),
];

class _FleetSpec {
  const _FleetSpec(this.label, this.fx, this.fy, this.headingRad);

  final String label;
  final double fx;
  final double fy;
  final double headingRad;
}

const _nearbyFleet = [
  _FleetSpec('KM Bahari 07', 0.32, 0.50, 2.1),
  _FleetSpec('KM Mutiara', 0.80, 0.62, 1.3),
];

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
    // Subtle nautical grid lines.
    final gridPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.06)
      ..strokeWidth = 0.8;
    for (double x = 40; x < size.width; x += 56) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    for (double y = 40; y < size.height; y += 56) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    // Subtle coordinate ticks along left/top margins.
    const coordStyle = TextStyle(
      color: Color(0x88BFDBFE),
      fontSize: 8.5,
      fontWeight: FontWeight.w600,
    );
    _drawText(canvas, "7°30'S", Offset(28, size.height * 0.25), coordStyle);
    _drawText(canvas, "7°41'S", Offset(28, size.height * 0.56), coordStyle);
    _drawText(canvas, "7°55'S", Offset(28, size.height * 0.82), coordStyle);

    // Subtle bathymetry depth curve near shore.
    final contour = Path()
      ..moveTo(size.width * 0.58, 0)
      ..cubicTo(
        size.width * 0.48,
        size.height * 0.16,
        size.width * 0.36,
        size.height * 0.26,
        size.width * 0.18,
        size.height * 0.38,
      );
    canvas.drawPath(
      contour,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.2
        ..color = const Color(0xFF60A5FA).withValues(alpha: 0.28),
    );

    // Fishing / wave zones.
    final zoneBCenter = Offset(size.width * 0.24, size.height * 0.69);
    final zoneACenter = Offset(size.width * 0.66, size.height * 0.77);
    _drawDashedOval(
      canvas,
      zoneBCenter,
      size.width * 0.16,
      size.height * 0.085,
      showWaveOverlay ? OceanicColors.amberBright : const Color(0xFF94A3B8),
      fillAlpha: showWaveOverlay ? 0.20 : 0.06,
    );
    _drawText(
      canvas,
      showWaveOverlay ? 'ZONA B · 2,4 m' : 'ZONA B',
      zoneBCenter,
      TextStyle(
        color: showWaveOverlay ? const Color(0xFFFDE68A) : const Color(0xFFE2E8F0),
        fontSize: 9.2,
        fontWeight: FontWeight.w700,
      ),
    );

    _drawDashedOval(
      canvas,
      zoneACenter,
      size.width * 0.19,
      size.height * 0.10,
      const Color(0xFF6CB6FF),
      fillAlpha: 0.13,
    );
    _drawText(
      canvas,
      showWaveOverlay ? 'ZONA A · 1,2 m' : 'ZONA A',
      zoneACenter,
      const TextStyle(
        color: Color(0xFFBAE6FD),
        fontSize: 9.5,
        fontWeight: FontWeight.w700,
      ),
    );

    // Range circle around primary buoy MA-02.
    final buoyPos = Offset(size.width * 0.72, size.height * 0.40);
    final rangeRadius = size.width * 0.22;
    canvas.drawCircle(
      buoyPos,
      rangeRadius,
      Paint()..color = const Color(0xFF3B82F6).withValues(alpha: 0.09),
    );
    _drawDashedCircle(
      canvas,
      buoyPos,
      rangeRadius,
      const Color(0xFF93C5FD).withValues(alpha: 0.48),
    );

    // Draw all 5 Mercusuar Apung.
    for (final b in _buoys) {
      final pos = Offset(size.width * b.fx, size.height * b.fy);
      if (b.primary) {
        canvas.drawCircle(pos, 13, Paint()..color = const Color(0xFF1E3A8A));
        canvas.drawCircle(
          pos,
          13,
          Paint()
            ..color = Colors.white
            ..style = PaintingStyle.stroke
            ..strokeWidth = 2,
        );
        canvas.drawLine(
          Offset(pos.dx, pos.dy - 5.5),
          Offset(pos.dx, pos.dy + 5.5),
          Paint()
            ..color = Colors.white
            ..strokeWidth = 2,
        );
        canvas.drawLine(
          Offset(pos.dx - 4.5, pos.dy + 5.5),
          Offset(pos.dx + 4.5, pos.dy + 5.5),
          Paint()
            ..color = Colors.white
            ..strokeWidth = 2,
        );
        _drawPillLabel(
          canvas,
          b.id,
          Offset(pos.dx, pos.dy + 23),
          Colors.white,
          OceanicColors.navy,
          fontSize: 9,
        );
      } else {
        final dotColor = b.active ? const Color(0xFF22C55E) : OceanicColors.red;
        canvas.drawCircle(pos, 8.5, Paint()..color = const Color(0xFF0F172A));
        canvas.drawCircle(pos, 5.5, Paint()..color = dotColor);
        canvas.drawCircle(
          pos,
          8.5,
          Paint()
            ..color = Colors.white.withValues(alpha: 0.85)
            ..style = PaintingStyle.stroke
            ..strokeWidth = 1.4,
        );
        _drawPillLabel(
          canvas,
          b.active ? b.id : '${b.id} (Off)',
          Offset(pos.dx, pos.dy + 17),
          b.active
              ? OceanicColors.navyDeep.withValues(alpha: 0.84)
              : OceanicColors.red.withValues(alpha: 0.90),
          Colors.white,
          fontSize: 8.2,
        );
      }
    }

    // Port pin (Pelabuhan Cilacap).
    final portPos = Offset(size.width * 0.19, size.height * 0.31);
    canvas.drawCircle(portPos, 10, Paint()..color = Colors.white);
    canvas.drawCircle(
      portPos,
      4.5,
      Paint()
        ..color = OceanicColors.navy
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2,
    );
    _drawPillLabel(
      canvas,
      'PPS Cilacap',
      Offset(portPos.dx + 52, portPos.dy),
      Colors.white.withValues(alpha: 0.95),
      OceanicColors.navy,
      fontSize: 9.2,
    );

    // Other fleet vessels (context).
    if (!showRescueRoute) {
      for (final f in _nearbyFleet) {
        final fp = Offset(size.width * f.fx, size.height * f.fy);
        canvas.save();
        canvas.translate(fp.dx, fp.dy);
        canvas.rotate(f.headingRad);
        final mini = Path()
          ..moveTo(0, -8)
          ..lineTo(5, 7)
          ..lineTo(-5, 7)
          ..close();
        canvas.drawPath(mini, Paint()..color = const Color(0xFF93C5FD));
        canvas.drawPath(
          mini,
          Paint()
            ..color = OceanicColors.navyDeep
            ..style = PaintingStyle.stroke
            ..strokeWidth = 1.1,
        );
        canvas.restore();
        _drawText(
          canvas,
          f.label,
          Offset(fp.dx, fp.dy - 14),
          const TextStyle(
            color: Color(0xFFDCEBFF),
            fontSize: 8.2,
            fontWeight: FontWeight.w600,
          ),
        );
      }
    }

    // Primary route lines & ship marker.
    final shipPos = _shipPosition(size, docked: docked, isOffline: isOffline);
    if (showRescueRoute) {
      final targetPos = Offset(size.width * 0.78, size.height * 0.68);
      final rescuePath = Path()
        ..moveTo(shipPos.dx, shipPos.dy)
        ..quadraticBezierTo(
          size.width * 0.65,
          size.height * 0.53,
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
      final evacPath = Path()
        ..moveTo(targetPos.dx, targetPos.dy)
        ..quadraticBezierTo(
          size.width * 0.45,
          size.height * 0.36,
          portPos.dx,
          portPos.dy,
        );
      _drawDashedPath(canvas, evacPath, const Color(0xFF4ADE80), strokeWidth: 2.2);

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
      _drawPillLabel(
        canvas,
        'SOS · KPL-008',
        Offset(targetPos.dx - 10, targetPos.dy + 25),
        OceanicColors.red,
        Colors.white,
        fontSize: 9,
      );
    } else if (!docked) {
      final sailedPath = Path()
        ..moveTo(portPos.dx + 4, portPos.dy + 4)
        ..cubicTo(
          size.width * 0.30,
          size.height * 0.42,
          size.width * 0.42,
          size.height * 0.48,
          shipPos.dx,
          shipPos.dy,
        );
      canvas.drawPath(
        sailedPath,
        Paint()
          ..color = const Color(0xFF38BDF8)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3.6
          ..strokeCap = StrokeCap.round,
      );
      // Waypoint markers along sailed track.
      for (final wp in [
        Offset(size.width * 0.32, size.height * 0.41),
        Offset(size.width * 0.44, size.height * 0.49),
      ]) {
        canvas.drawCircle(wp, 3.8, Paint()..color = Colors.white);
        canvas.drawCircle(wp, 2.0, Paint()..color = const Color(0xFF0284C7));
      }

      final remainingPath = Path()
        ..moveTo(shipPos.dx, shipPos.dy)
        ..quadraticBezierTo(
          size.width * 0.61,
          size.height * 0.67,
          zoneACenter.dx,
          zoneACenter.dy,
        );
      _drawDashedPath(canvas, remainingPath, Colors.white.withValues(alpha: 0.78));
    }

    // Main vessel marker (KM Samudra Jaya).
    canvas.save();
    canvas.translate(shipPos.dx, shipPos.dy);
    canvas.rotate(docked ? 0 : 0.75);
    final shipPath = Path()
      ..moveTo(0, -14)
      ..cubicTo(7, -6, 8, 6, 5, 13)
      ..lineTo(-5, 13)
      ..cubicTo(-8, 6, -7, -6, 0, -14)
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
        const Rect.fromLTWH(-3, -2, 6, 6),
        const Radius.circular(1.5),
      ),
      Paint()..color = OceanicColors.navy,
    );
    canvas.restore();

    _drawPillLabel(
      canvas,
      isOffline ? 'Posisi terakhir · 13.05' : 'KM Samudra Jaya',
      Offset(shipPos.dx, shipPos.dy + 26),
      isOffline
          ? OceanicColors.navyDeep.withValues(alpha: 0.92)
          : const Color(0xFF0C4A6E).withValues(alpha: 0.92),
      isOffline ? const Color(0xFFFEF3C7) : Colors.white,
      fontSize: 8.8,
    );

    // Compact compass rose (top-right inner margin, visible when not under chips).
    if (!showRescueRoute) {
      final cc = Offset(size.width - 34, size.height * 0.25);
      canvas.drawCircle(
        cc,
        15,
        Paint()..color = OceanicColors.navyDeep.withValues(alpha: 0.55),
      );
      canvas.drawCircle(
        cc,
        15,
        Paint()
          ..color = Colors.white.withValues(alpha: 0.28)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1,
      );
      final north = Path()
        ..moveTo(cc.dx, cc.dy - 9)
        ..lineTo(cc.dx + 3.5, cc.dy)
        ..lineTo(cc.dx - 3.5, cc.dy)
        ..close();
      canvas.drawPath(north, Paint()..color = const Color(0xFFF87171));
      final south = Path()
        ..moveTo(cc.dx, cc.dy + 9)
        ..lineTo(cc.dx + 3.5, cc.dy)
        ..lineTo(cc.dx - 3.5, cc.dy)
        ..close();
      canvas.drawPath(south, Paint()..color = Colors.white70);
      _drawText(
        canvas,
        'U',
        Offset(cc.dx, cc.dy - 21),
        const TextStyle(
          color: Colors.white,
          fontSize: 8.5,
          fontWeight: FontWeight.w800,
        ),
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
      color.withValues(alpha: 0.7),
      strokeWidth: 1.4,
    );
  }

  void _drawDashedCircle(Canvas canvas, Offset center, double radius, Color color) {
    final rect = Rect.fromCircle(center: center, radius: radius);
    _drawDashedPath(canvas, Path()..addOval(rect), color, strokeWidth: 1.3);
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
          fontWeight: FontWeight.w700,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    final rect = RRect.fromRectAndRadius(
      Rect.fromCenter(
        center: center,
        width: tp.width + 12,
        height: tp.height + 5,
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
    // Beacon MA-02 ripple.
    final buoyPos = Offset(size.width * 0.72, size.height * 0.40);
    canvas.drawCircle(
      buoyPos,
      15 + pulse * 28,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.8
        ..color = const Color(0xFF60A5FA).withValues(alpha: (1 - pulse) * 0.55),
    );

    // SOS target ripple.
    if (showRescueRoute) {
      final targetPos = Offset(size.width * 0.78, size.height * 0.68);
      canvas.drawCircle(
        targetPos,
        14 + pulse * 24,
        Paint()
          ..color = OceanicColors.redBright.withValues(alpha: (1 - pulse) * 0.35),
      );
    }

    // Active vessel halo.
    final shipPos = _shipPosition(size, docked: docked, isOffline: isOffline);
    final haloColor =
        isOffline ? OceanicColors.amberBright : const Color(0xFF38BDF8);
    canvas.drawCircle(
      shipPos,
      docked ? 18 : 21 + pulse * 5,
      Paint()..color = haloColor.withValues(alpha: 0.24),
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
