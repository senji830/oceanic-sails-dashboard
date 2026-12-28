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
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: widget.height,
      width: double.infinity,
      child: AnimatedBuilder(
        animation: _pulseController,
        builder: (context, _) {
          return CustomPaint(
            painter: _MaritimeMapPainter(
              pulse: _pulseController.value,
              isOffline: widget.isOffline,
              showRescueRoute: widget.showRescueRoute,
              showWaveOverlay: widget.showWaveOverlay,
              docked: widget.docked,
            ),
            child: const SizedBox.expand(),
          );
        },
      ),
    );
  }
}

class _MaritimeMapPainter extends CustomPainter {
  _MaritimeMapPainter({
    required this.pulse,
    required this.isOffline,
    required this.showRescueRoute,
    required this.showWaveOverlay,
    required this.docked,
  });

  final double pulse;
  final bool isOffline;
  final bool showRescueRoute;
  final bool showWaveOverlay;
  final bool docked;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final seaPaint = Paint()..shader = OceanicGradients.sea.createShader(rect);
    canvas.drawRect(rect, seaPaint);

    // Subtle nautical grid lines.
    final gridPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.055)
      ..strokeWidth = 1;
    for (double x = 36; x < size.width; x += 48) {
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), gridPaint);
    }
    for (double y = 40; y < size.height; y += 48) {
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    // Coastline landmass (Cilacap shore, top-left).
    final landPath = Path()
      ..moveTo(0, 0)
      ..lineTo(size.width * 0.56, 0)
      ..cubicTo(
        size.width * 0.49,
        size.height * 0.14,
        size.width * 0.37,
        size.height * 0.25,
        size.width * 0.24,
        size.height * 0.34,
      )
      ..cubicTo(
        size.width * 0.16,
        size.height * 0.41,
        size.width * 0.07,
        size.height * 0.50,
        0,
        size.height * 0.62,
      )
      ..close();
    canvas.drawPath(landPath, Paint()..color = const Color(0xFF182738));

    final depthStroke = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.4
      ..color = const Color(0xFF4D88C8).withValues(alpha: 0.32);
    final contour = Path()
      ..moveTo(size.width * 0.59, 0)
      ..cubicTo(
        size.width * 0.51,
        size.height * 0.15,
        size.width * 0.40,
        size.height * 0.26,
        size.width * 0.26,
        size.height * 0.36,
      )
      ..cubicTo(
        size.width * 0.18,
        size.height * 0.43,
        size.width * 0.08,
        size.height * 0.53,
        0,
        size.height * 0.66,
      );
    canvas.drawPath(contour, depthStroke);

    // Optional wave alert overlay for Zona B.
    final zoneBCenter = Offset(size.width * 0.22, size.height * 0.72);
    final zoneACenter = Offset(size.width * 0.63, size.height * 0.78);
    _drawDashedOval(
      canvas,
      zoneBCenter,
      size.width * 0.15,
      size.height * 0.09,
      showWaveOverlay ? OceanicColors.amberBright : const Color(0xFF94A3B8),
      fillAlpha: showWaveOverlay ? 0.16 : 0.04,
    );
    _drawText(
      canvas,
      showWaveOverlay ? 'ZONA B · 2,4m' : 'ZONA B',
      zoneBCenter,
      TextStyle(
        color: showWaveOverlay ? const Color(0xFFFDE68A) : const Color(0xFFCBD5E1),
        fontSize: 9.5,
        fontWeight: FontWeight.w700,
      ),
    );

    _drawDashedOval(
      canvas,
      zoneACenter,
      size.width * 0.20,
      size.height * 0.11,
      const Color(0xFF6CB6FF),
      fillAlpha: 0.11,
    );
    _drawText(
      canvas,
      showWaveOverlay ? 'ZONA A · 1,2m' : 'ZONA A',
      zoneACenter,
      const TextStyle(
        color: Color(0xFF93C5FD),
        fontSize: 10,
        fontWeight: FontWeight.w700,
      ),
    );

    // Buoy MA-02 position & range circle.
    final buoyPos = Offset(size.width * 0.72, size.height * 0.42);
    final rangeRadius = size.width * 0.23;
    canvas.drawCircle(
      buoyPos,
      rangeRadius,
      Paint()..color = const Color(0xFF3B82F6).withValues(alpha: 0.07),
    );
    _drawDashedCircle(
      canvas,
      buoyPos,
      rangeRadius,
      const Color(0xFF6CB6FF).withValues(alpha: 0.45),
    );

    // Animated beacon ripple.
    final rippleR = 16 + pulse * 30;
    canvas.drawCircle(
      buoyPos,
      rippleR,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2
        ..color = const Color(0xFF60A5FA).withValues(alpha: (1 - pulse) * 0.55),
    );

    // Port pin (Pelabuhan Cilacap).
    final portPos = Offset(size.width * 0.16, size.height * 0.36);
    canvas.drawCircle(portPos, 11, Paint()..color = Colors.white);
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
      'Pelabuhan Cilacap',
      Offset(portPos.dx + 68, portPos.dy),
      Colors.white.withValues(alpha: 0.92),
      OceanicColors.navy,
      fontSize: 9.5,
    );

    // Route lines & ship marker.
    final shipPos = docked
        ? Offset(size.width * 0.20, size.height * 0.40)
        : isOffline
            ? Offset(size.width * 0.46, size.height * 0.61)
            : Offset(size.width * 0.54, size.height * 0.56);

    if (showRescueRoute) {
      final targetPos = Offset(size.width * 0.78, size.height * 0.68);
      final rescuePaint = Paint()
        ..color = OceanicColors.redBright
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3.2
        ..strokeCap = StrokeCap.round;
      final p = Path()
        ..moveTo(shipPos.dx, shipPos.dy)
        ..quadraticBezierTo(
          size.width * 0.65,
          size.height * 0.53,
          targetPos.dx,
          targetPos.dy,
        );
      canvas.drawPath(p, rescuePaint);

      final evacPath = Path()
        ..moveTo(targetPos.dx, targetPos.dy)
        ..quadraticBezierTo(
          size.width * 0.45,
          size.height * 0.36,
          portPos.dx,
          portPos.dy,
        );
      _drawDashedPath(
        canvas,
        evacPath,
        const Color(0xFF4ADE80),
        strokeWidth: 2.2,
      );

      // Distress ship marker.
      final sosPulseR = 14 + pulse * 26;
      canvas.drawCircle(
        targetPos,
        sosPulseR,
        Paint()..color = OceanicColors.redBright.withValues(alpha: (1 - pulse) * 0.35),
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
      _drawPillLabel(
        canvas,
        'SOS · KPL-008',
        Offset(targetPos.dx - 10, targetPos.dy + 26),
        OceanicColors.red,
        Colors.white,
        fontSize: 9.2,
      );
    } else if (!docked) {
      final sailedPath = Path()
        ..moveTo(portPos.dx + 6, portPos.dy + 6)
        ..cubicTo(
          size.width * 0.28,
          size.height * 0.45,
          size.width * 0.40,
          size.height * 0.50,
          shipPos.dx,
          shipPos.dy,
        );
      canvas.drawPath(
        sailedPath,
        Paint()
          ..color = const Color(0xFF60A5FA)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3.8
          ..strokeCap = StrokeCap.round,
      );
      final remainingPath = Path()
        ..moveTo(shipPos.dx, shipPos.dy)
        ..quadraticBezierTo(
          size.width * 0.58,
          size.height * 0.67,
          zoneACenter.dx,
          zoneACenter.dy,
        );
      _drawDashedPath(canvas, remainingPath, Colors.white.withValues(alpha: 0.7));
    }

    // Buoy marker.
    canvas.drawCircle(buoyPos, 14, Paint()..color = const Color(0xFF1E3A8A));
    canvas.drawCircle(
      buoyPos,
      14,
      Paint()
        ..color = Colors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2,
    );
    canvas.drawLine(
      Offset(buoyPos.dx, buoyPos.dy - 6),
      Offset(buoyPos.dx, buoyPos.dy + 6),
      Paint()
        ..color = Colors.white
        ..strokeWidth = 2,
    );
    canvas.drawLine(
      Offset(buoyPos.dx - 5, buoyPos.dy + 6),
      Offset(buoyPos.dx + 5, buoyPos.dy + 6),
      Paint()
        ..color = Colors.white
        ..strokeWidth = 2,
    );
    _drawPillLabel(
      canvas,
      'MA-02',
      Offset(buoyPos.dx, buoyPos.dy + 25),
      Colors.white,
      OceanicColors.navy,
      fontSize: 9.2,
    );

    // Ship marker with halo.
    final haloColor = isOffline ? OceanicColors.amberBright : const Color(0xFF38BDF8);
    canvas.drawCircle(
      shipPos,
      docked ? 18 : 22 + pulse * 6,
      Paint()..color = haloColor.withValues(alpha: 0.24),
    );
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
        ..strokeWidth = 1.8,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(-3, -2, 6, 6), const Radius.circular(1.5)),
      Paint()..color = OceanicColors.navy,
    );
    canvas.restore();

    if (isOffline) {
      _drawPillLabel(
        canvas,
        'Posisi terakhir · 13.05',
        Offset(shipPos.dx, shipPos.dy + 28),
        OceanicColors.navyDeep.withValues(alpha: 0.9),
        const Color(0xFFFEF3C7),
        fontSize: 9.2,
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
    final path = Path()..addOval(rect);
    _drawDashedPath(canvas, path, color.withValues(alpha: 0.65), strokeWidth: 1.4);
  }

  void _drawDashedCircle(Canvas canvas, Offset center, double radius, Color color) {
    final rect = Rect.fromCircle(center: center, radius: radius);
    _drawDashedPath(canvas, Path()..addOval(rect), color, strokeWidth: 1.4);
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
        style: TextStyle(color: fg, fontSize: fontSize, fontWeight: FontWeight.w700),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    final rect = RRect.fromRectAndRadius(
      Rect.fromCenter(center: center, width: tp.width + 14, height: tp.height + 6),
      const Radius.circular(999),
    );
    canvas.drawRRect(rect, Paint()..color = bg);
    tp.paint(canvas, center - Offset(tp.width / 2, tp.height / 2));
  }

  @override
  bool shouldRepaint(covariant _MaritimeMapPainter oldDelegate) {
    return oldDelegate.pulse != pulse ||
        oldDelegate.isOffline != isOffline ||
        oldDelegate.showRescueRoute != showRescueRoute ||
        oldDelegate.showWaveOverlay != showWaveOverlay ||
        oldDelegate.docked != docked;
  }
}
