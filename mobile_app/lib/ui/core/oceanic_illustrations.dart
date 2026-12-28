import 'dart:math' as math;

import 'package:flutter/material.dart';

import 'theme.dart';

/// 4-bar signal strength meter matching Figma Beranda & Live Map cards.
class SignalBarsMeter extends StatelessWidget {
  const SignalBarsMeter({
    super.key,
    required this.bars,
    required this.color,
    this.caption,
    this.inactiveColor = const Color(0xFFCBD5E1),
    this.barWidth = 4.5,
    this.maxHeight = 20,
    this.gap = 3,
  });

  /// Number of lit bars (1..4).
  final int bars;
  final Color color;
  final String? caption;
  final Color inactiveColor;
  final double barWidth;
  final double maxHeight;
  final double gap;

  @override
  Widget build(BuildContext context) {
    final heights = [0.36, 0.56, 0.78, 1.0];
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        Row(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.end,
          children: List.generate(4, (i) {
            final active = i < bars;
            return Padding(
              padding: EdgeInsets.only(right: i == 3 ? 0 : gap),
              child: Container(
                width: barWidth,
                height: maxHeight * heights[i],
                decoration: BoxDecoration(
                  color: active ? color : inactiveColor,
                  borderRadius: BorderRadius.circular(2.5),
                ),
              ),
            );
          }),
        ),
        if (caption != null) ...[
          const SizedBox(height: 3),
          Text(
            caption!,
            style: const TextStyle(
              fontSize: 10.5,
              fontWeight: FontWeight.w700,
              color: OceanicColors.navy,
            ),
          ),
        ],
      ],
    );
  }
}

/// Subtle translucent ocean waves inside blue hero banners.
class WaveBannerBackdrop extends StatelessWidget {
  const WaveBannerBackdrop({super.key, this.opacity = 0.14});

  final double opacity;

  @override
  Widget build(BuildContext context) {
    return CustomPaint(
      painter: _WaveBannerBackdropPainter(opacity: opacity),
    );
  }
}

class _WaveBannerBackdropPainter extends CustomPainter {
  const _WaveBannerBackdropPainter({required this.opacity});

  final double opacity;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    final circlePaint = Paint()..color = Colors.white.withValues(alpha: opacity * 0.45);
    canvas.drawCircle(Offset(w * 0.88, h * 0.15), h * 0.52, circlePaint);

    final wave1 = Path()
      ..moveTo(0, h * 0.74)
      ..cubicTo(w * 0.22, h * 0.58, w * 0.44, h * 0.90, w * 0.68, h * 0.70)
      ..cubicTo(w * 0.84, h * 0.56, w * 0.94, h * 0.64, w, h * 0.60)
      ..lineTo(w, h)
      ..lineTo(0, h)
      ..close();
    canvas.drawPath(
      wave1,
      Paint()..color = Colors.white.withValues(alpha: opacity * 0.55),
    );

    final wave2 = Path()
      ..moveTo(0, h * 0.86)
      ..cubicTo(w * 0.28, h * 0.72, w * 0.56, h * 0.98, w, h * 0.76)
      ..lineTo(w, h)
      ..lineTo(0, h)
      ..close();
    canvas.drawPath(
      wave2,
      Paint()..color = Colors.white.withValues(alpha: opacity * 0.75),
    );
  }

  @override
  bool shouldRepaint(covariant _WaveBannerBackdropPainter oldDelegate) =>
      oldDelegate.opacity != opacity;
}

/// Smooth area line chart used in Beranda, Tangkapan, and Live Map wave card.
class SmoothAreaLineChart extends StatelessWidget {
  const SmoothAreaLineChart({
    super.key,
    required this.values,
    this.labels = const [],
    this.lineColor = Colors.white,
    this.fillTopColor,
    this.fillBottomColor,
    this.highlightIndex,
    this.highlightDotColor = Colors.white,
    this.highlightRingColor,
    this.safeLimitRatio,
    this.safeLimitLabel,
    this.strokeWidth = 2.6,
    this.smooth = true,
    this.labelColor = const Color(0xFFBFDBFE),
    this.height = 78,
  });

  final List<double> values;
  final List<String> labels;
  final Color lineColor;
  final Color? fillTopColor;
  final Color? fillBottomColor;
  final int? highlightIndex;
  final Color highlightDotColor;
  final Color? highlightRingColor;
  final double? safeLimitRatio;
  final String? safeLimitLabel;
  final double strokeWidth;
  final bool smooth;
  final Color labelColor;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: height,
      width: double.infinity,
      child: CustomPaint(
        painter: _SmoothAreaLineChartPainter(
          values: values,
          labels: labels,
          lineColor: lineColor,
          fillTopColor: fillTopColor ?? lineColor.withValues(alpha: 0.28),
          fillBottomColor: fillBottomColor ?? lineColor.withValues(alpha: 0.02),
          highlightIndex: highlightIndex,
          highlightDotColor: highlightDotColor,
          highlightRingColor: highlightRingColor,
          safeLimitRatio: safeLimitRatio,
          safeLimitLabel: safeLimitLabel,
          strokeWidth: strokeWidth,
          smooth: smooth,
          labelColor: labelColor,
        ),
      ),
    );
  }
}

class _SmoothAreaLineChartPainter extends CustomPainter {
  const _SmoothAreaLineChartPainter({
    required this.values,
    required this.labels,
    required this.lineColor,
    required this.fillTopColor,
    required this.fillBottomColor,
    required this.highlightIndex,
    required this.highlightDotColor,
    required this.highlightRingColor,
    required this.safeLimitRatio,
    required this.safeLimitLabel,
    required this.strokeWidth,
    required this.smooth,
    required this.labelColor,
  });

  final List<double> values;
  final List<String> labels;
  final Color lineColor;
  final Color fillTopColor;
  final Color fillBottomColor;
  final int? highlightIndex;
  final Color highlightDotColor;
  final Color? highlightRingColor;
  final double? safeLimitRatio;
  final String? safeLimitLabel;
  final double strokeWidth;
  final bool smooth;
  final Color labelColor;

  @override
  void paint(Canvas canvas, Size size) {
    if (values.length < 2) return;
    final hasLabels = labels.isNotEmpty;
    final bottomPad = hasLabels ? 18.0 : 4.0;
    final topPad = safeLimitLabel != null ? 16.0 : 8.0;
    const hPad = 4.0;
    final chartW = size.width - hPad * 2;
    final chartH = math.max(10.0, size.height - topPad - bottomPad);

    if (safeLimitRatio != null) {
      final safeY = topPad + chartH * (1 - safeLimitRatio!.clamp(0.0, 1.0));
      final dash = Paint()
        ..color = Colors.white.withValues(alpha: 0.36)
        ..strokeWidth = 1.0;
      for (double x = hPad; x < size.width - hPad; x += 8) {
        canvas.drawLine(Offset(x, safeY), Offset(math.min(x + 4, size.width - hPad), safeY), dash);
      }
      if (safeLimitLabel != null) {
        final tp = TextPainter(
          text: TextSpan(
            text: safeLimitLabel,
            style: TextStyle(
              color: Colors.white.withValues(alpha: 0.65),
              fontSize: 8.8,
              fontWeight: FontWeight.w500,
            ),
          ),
          textDirection: TextDirection.ltr,
        )..layout();
        tp.paint(canvas, Offset(size.width - tp.width - 2, math.max(0, safeY - 12)));
      }
    }

    final pts = <Offset>[];
    for (var i = 0; i < values.length; i++) {
      final x = hPad + (chartW * i / (values.length - 1));
      final y = topPad + chartH * (1 - values[i].clamp(0.0, 1.0));
      pts.add(Offset(x, y));
    }

    final linePath = Path()..moveTo(pts.first.dx, pts.first.dy);
    if (smooth) {
      for (var i = 0; i < pts.length - 1; i++) {
        final p0 = pts[i];
        final p1 = pts[i + 1];
        final cx = (p0.dx + p1.dx) / 2;
        linePath.cubicTo(cx, p0.dy, cx, p1.dy, p1.dx, p1.dy);
      }
    } else {
      for (var i = 1; i < pts.length; i++) {
        linePath.lineTo(pts[i].dx, pts[i].dy);
      }
    }

    final baseY = size.height - bottomPad;
    final areaPath = Path.from(linePath)
      ..lineTo(pts.last.dx, baseY)
      ..lineTo(pts.first.dx, baseY)
      ..close();

    canvas.drawPath(
      areaPath,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [fillTopColor, fillBottomColor],
        ).createShader(Rect.fromLTWH(0, topPad, size.width, chartH + 4)),
    );

    canvas.drawPath(
      linePath,
      Paint()
        ..color = lineColor
        ..style = PaintingStyle.stroke
        ..strokeWidth = strokeWidth
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );

    if (highlightIndex != null &&
        highlightIndex! >= 0 &&
        highlightIndex! < pts.length) {
      final hp = pts[highlightIndex!];
      if (highlightRingColor != null) {
        canvas.drawCircle(hp, 8, Paint()..color = highlightRingColor!);
      }
      canvas.drawCircle(hp, 4.2, Paint()..color = highlightDotColor);
    }

    if (hasLabels) {
      for (var i = 0; i < labels.length; i++) {
        final fx = labels.length == 1 ? 0.5 : i / (labels.length - 1);
        final tp = TextPainter(
          text: TextSpan(
            text: labels[i],
            style: TextStyle(
              color: labelColor,
              fontSize: 9.2,
              fontWeight: FontWeight.w500,
            ),
          ),
          textDirection: TextDirection.ltr,
        )..layout();
        final rawX = hPad + chartW * fx - tp.width / 2;
        tp.paint(
          canvas,
          Offset(rawX.clamp(0.0, math.max(0.0, size.width - tp.width)), size.height - 13),
        );
      }
    }
  }

  @override
  bool shouldRepaint(covariant _SmoothAreaLineChartPainter old) {
    return old.values != values ||
        old.highlightIndex != highlightIndex ||
        old.lineColor != lineColor;
  }
}

/// Crisp white/blue trawler boat illustration for blue PELAYARAN AKTIF banners.
class TrawlerBannerGraphic extends StatelessWidget {
  const TrawlerBannerGraphic({
    super.key,
    this.width = 112,
    this.height = 68,
  });

  final double width;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: width,
      height: height,
      child: CustomPaint(painter: _TrawlerBannerPainter()),
    );
  }
}

class _TrawlerBannerPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final sx = size.width / 120;
    final sy = size.height / 72;
    canvas.save();
    canvas.scale(sx, sy);

    // Subtle soft mast antenna + green beacon dot.
    final linePaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.72)
      ..strokeWidth = 1.6
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(const Offset(80, 10), const Offset(80, 26), linePaint);
    canvas.drawLine(const Offset(71, 16), const Offset(89, 16), linePaint);
    canvas.drawCircle(const Offset(80, 8), 3, Paint()..color = const Color(0xFF4ADE80));

    // Cabin / wheelhouse.
    final cabin = RRect.fromRectAndCorners(
      const Rect.fromLTWH(64, 24, 34, 24),
      topLeft: const Radius.circular(4),
      topRight: const Radius.circular(6),
    );
    canvas.drawRRect(cabin, Paint()..color = Colors.white);
    // Windows.
    final winPaint = Paint()..color = const Color(0xFF1448A8);
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(70, 31, 9, 8), const Radius.circular(2)),
      winPaint,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(83, 31, 9, 8), const Radius.circular(2)),
      winPaint,
    );

    // Boom / fishing crane line.
    canvas.drawLine(
      const Offset(24, 29),
      const Offset(66, 36),
      Paint()
        ..color = Colors.white.withValues(alpha: 0.45)
        ..strokeWidth = 1.4,
    );

    // Cargo fish boxes on deck.
    final boxPaint = Paint()..color = const Color(0xFFDBEAFE);
    for (final bx in [18.0, 33.0, 48.0]) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTWH(bx, 38, 12, 10), const Radius.circular(2)),
        boxPaint,
      );
    }

    // Main hull.
    final hull = Path()
      ..moveTo(6, 48)
      ..lineTo(116, 48)
      ..lineTo(106, 63)
      ..lineTo(16, 63)
      ..close();
    canvas.drawPath(hull, Paint()..color = const Color(0xFFEFF6FF));

    // Lower keel stripe.
    final keel = Path()
      ..moveTo(12, 56)
      ..lineTo(111, 56)
      ..lineTo(106, 63)
      ..lineTo(16, 63)
      ..close();
    canvas.drawPath(keel, Paint()..color = const Color(0xFF60A5FA).withValues(alpha: 0.72));

    // Gentle white water reflection line.
    canvas.drawLine(
      const Offset(10, 66),
      const Offset(112, 66),
      Paint()
        ..color = Colors.white.withValues(alpha: 0.35)
        ..strokeWidth = 1.8
        ..strokeCap = StrokeCap.round,
    );

    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Transparent cutaway tank graphic with floating ice cubes & fish (Detail Tangki).
class TankCutawayGraphic extends StatelessWidget {
  const TankCutawayGraphic({
    super.key,
    required this.fillRatio,
    required this.capacityLabel,
    this.width = 132,
    this.height = 178,
  });

  final double fillRatio;
  final String capacityLabel;
  final double width;
  final double height;

  @override
  Widget build(BuildContext context) {
    final pct = (fillRatio.clamp(0.0, 1.0) * 100).round();
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        SizedBox(
          width: width,
          height: height - 20,
          child: CustomPaint(
            painter: _TankCutawayPainter(
              fillRatio: fillRatio.clamp(0.05, 0.92),
              levelText: '$pct% terisi',
            ),
          ),
        ),
        const SizedBox(height: 6),
        Text(
          capacityLabel,
          style: const TextStyle(
            color: Color(0xFFDCEBFF),
            fontSize: 10.5,
            fontWeight: FontWeight.w600,
          ),
        ),
      ],
    );
  }
}

class _TankCutawayPainter extends CustomPainter {
  const _TankCutawayPainter({
    required this.fillRatio,
    required this.levelText,
  });

  final double fillRatio;
  final String levelText;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final bodyRect = RRect.fromRectAndRadius(
      Rect.fromLTWH(10, 10, w - 20, h - 14),
      const Radius.circular(18),
    );

    // Lid cap on top.
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(w / 2, 7), width: w * 0.44, height: 8),
        const Radius.circular(4),
      ),
      Paint()..color = Colors.white.withValues(alpha: 0.25),
    );

    // Translucent dark tank interior.
    canvas.drawRRect(
      bodyRect,
      Paint()..color = OceanicColors.navyDeep.withValues(alpha: 0.34),
    );

    // Clipped water + ice + fish contents.
    canvas.save();
    canvas.clipRRect(bodyRect);

    final innerTop = 10.0;
    final innerH = h - 14.0;
    final waterTopY = innerTop + innerH * (1 - fillRatio);

    final waterPath = Path()
      ..moveTo(10, waterTopY)
      ..lineTo(w - 10, waterTopY)
      ..lineTo(w - 10, h - 4)
      ..lineTo(10, h - 4)
      ..close();
    canvas.drawPath(
      waterPath,
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            const Color(0xFF38BDF8).withValues(alpha: 0.85),
            const Color(0xFF1D4ED8).withValues(alpha: 0.92),
          ],
        ).createShader(Rect.fromLTWH(10, waterTopY, w - 20, h - waterTopY)),
    );

    // Floating ice cubes near surface.
    final icePaint = Paint()..color = Colors.white.withValues(alpha: 0.88);
    final iceRects = [
      Rect.fromLTWH(24, waterTopY - 8, 22, 20),
      Rect.fromLTWH(56, waterTopY - 12, 24, 22),
      Rect.fromLTWH(88, waterTopY - 6, 20, 18),
    ];
    for (final r in iceRects) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(r, const Radius.circular(5)),
        icePaint,
      );
    }

    // Two stylized white-blue fish resting near tank bottom.
    _drawMiniFish(canvas, Offset(w * 0.36, h - 22), 20, flip: false);
    _drawMiniFish(canvas, Offset(w * 0.64, h - 22), 20, flip: true);

    canvas.restore();

    // Dashed level marker extending slightly outside tank.
    final dashPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.65)
      ..strokeWidth = 1.1;
    for (double x = 0; x < w; x += 8) {
      canvas.drawLine(
        Offset(x, waterTopY - 1),
        Offset(math.min(x + 4, w), waterTopY - 1),
        dashPaint,
      );
    }

    // Level caption above dashed line.
    final tp = TextPainter(
      text: TextSpan(
        text: levelText,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 9.8,
          fontWeight: FontWeight.w800,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    tp.paint(canvas, Offset((w - tp.width) / 2, math.max(18, waterTopY - 22)));

    // Crisp outer rim stroke.
    canvas.drawRRect(
      bodyRect,
      Paint()
        ..color = Colors.white.withValues(alpha: 0.38)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.0,
    );
  }

  void _drawMiniFish(Canvas canvas, Offset center, double r, {required bool flip}) {
    canvas.save();
    canvas.translate(center.dx, center.dy);
    if (flip) canvas.scale(-1, 1);

    final tail = Path()
      ..moveTo(r * 0.55, 0)
      ..lineTo(r * 1.15, -r * 0.42)
      ..lineTo(r * 1.05, 0)
      ..lineTo(r * 1.15, r * 0.42)
      ..close();
    canvas.drawPath(tail, Paint()..color = const Color(0xFFDBEAFE));

    final body = Path()
      ..moveTo(-r * 0.9, 0)
      ..quadraticBezierTo(-r * 0.1, -r * 0.52, r * 0.65, 0)
      ..quadraticBezierTo(-r * 0.1, r * 0.52, -r * 0.9, 0)
      ..close();
    canvas.drawPath(body, Paint()..color = Colors.white.withValues(alpha: 0.92));

    canvas.drawCircle(
      Offset(-r * 0.48, -r * 0.08),
      2.0,
      Paint()..color = OceanicColors.navy,
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _TankCutawayPainter old) =>
      old.fillRatio != fillRatio || old.levelText != levelText;
}

/// Camera viewfinder fish silhouette + horizontal glowing laser scan line.
class FishScannerViewfinderGraphic extends StatelessWidget {
  const FishScannerViewfinderGraphic({
    super.key,
    required this.scanProgress,
    this.width = 290,
    this.height = 178,
  });

  final double scanProgress;
  final double width;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: width,
      height: height,
      child: CustomPaint(
        painter: _FishScannerViewfinderPainter(scanProgress: scanProgress),
      ),
    );
  }
}

class _FishScannerViewfinderPainter extends CustomPainter {
  const _FishScannerViewfinderPainter({required this.scanProgress});

  final double scanProgress;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    // Thick white outer L-brackets.
    final cornerPaint = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3.2
      ..strokeCap = StrokeCap.round;
    const len = 26.0;
    canvas.drawPath(
      Path()
        ..moveTo(0, len)
        ..lineTo(0, 0)
        ..lineTo(len, 0),
      cornerPaint,
    );
    canvas.drawPath(
      Path()
        ..moveTo(w - len, 0)
        ..lineTo(w, 0)
        ..lineTo(w, len),
      cornerPaint,
    );
    canvas.drawPath(
      Path()
        ..moveTo(0, h - len)
        ..lineTo(0, h)
        ..lineTo(len, h),
      cornerPaint,
    );
    canvas.drawPath(
      Path()
        ..moveTo(w - len, h)
        ..lineTo(w, h)
        ..lineTo(w, h - len),
      cornerPaint,
    );

    // Inner dashed rounded bounding box.
    final boxRect = RRect.fromRectAndRadius(
      Rect.fromLTRB(4, 24, w - 4, h - 24),
      const Radius.circular(14),
    );
    final dashPaint = Paint()
      ..color = const Color(0xFF7DD3FC).withValues(alpha: 0.72)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.6;
    for (final metric in (Path()..addRRect(boxRect)).computeMetrics()) {
      double d = 0;
      while (d < metric.length) {
        final end = math.min(d + 5, metric.length);
        canvas.drawPath(metric.extractPath(d, end), dashPaint);
        d += 10;
      }
    }

    // Silhouette fish inside bounding box.
    final cx = w / 2;
    final cy = h / 2;
    final bw = w * 0.76;
    final bh = h * 0.42;
    final fishFill = Paint()..color = const Color(0xFF93B3CB).withValues(alpha: 0.85);

    // Dorsal fin.
    final fin = Path()
      ..moveTo(cx - bw * 0.08, cy - bh * 0.62)
      ..quadraticBezierTo(cx + bw * 0.04, cy - bh * 0.96, cx + bw * 0.16, cy - bh * 0.62)
      ..close();
    canvas.drawPath(fin, fishFill);

    // Tail fin.
    final tail = Path()
      ..moveTo(cx + bw * 0.25, cy)
      ..lineTo(cx + bw * 0.50, cy - bh * 0.66)
      ..lineTo(cx + bw * 0.44, cy)
      ..lineTo(cx + bw * 0.50, cy + bh * 0.66)
      ..close();
    canvas.drawPath(tail, fishFill);

    // Main body.
    final body = Path()
      ..moveTo(cx - bw * 0.48, cy)
      ..cubicTo(
        cx - bw * 0.26,
        cy - bh * 0.96,
        cx + bw * 0.12,
        cy - bh * 0.82,
        cx + bw * 0.32,
        cy,
      )
      ..cubicTo(
        cx + bw * 0.12,
        cy + bh * 0.82,
        cx - bw * 0.26,
        cy + bh * 0.96,
        cx - bw * 0.48,
        cy,
      )
      ..close();
    canvas.drawPath(body, fishFill);

    // Gill line & eye.
    canvas.drawArc(
      Rect.fromCenter(center: Offset(cx - bw * 0.28, cy), width: bw * 0.16, height: bh * 0.72),
      -math.pi * 0.34,
      math.pi * 0.68,
      false,
      Paint()
        ..color = const Color(0xFF0E2B4D).withValues(alpha: 0.45)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.0,
    );
    canvas.drawCircle(
      Offset(cx - bw * 0.34, cy - bh * 0.10),
      5.0,
      Paint()..color = const Color(0xFF0E2B4D).withValues(alpha: 0.65),
    );

    // Glowing horizontal scan laser beam.
    final beamY = 34 + (h - 68) * scanProgress.clamp(0.0, 1.0);
    canvas.drawRect(
      Rect.fromLTWH(4, beamY - 14, w - 8, 28),
      Paint()
        ..shader = LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            const Color(0xFF60A5FA).withValues(alpha: 0.0),
            const Color(0xFF60A5FA).withValues(alpha: 0.32),
            const Color(0xFF60A5FA).withValues(alpha: 0.0),
          ],
        ).createShader(Rect.fromLTWH(4, beamY - 14, w - 8, 28)),
    );
    canvas.drawLine(
      Offset(4, beamY),
      Offset(w - 4, beamY),
      Paint()
        ..color = const Color(0xFF7DD3FC)
        ..strokeWidth = 2.2
        ..strokeCap = StrokeCap.round,
    );
  }

  @override
  bool shouldRepaint(covariant _FishScannerViewfinderPainter old) =>
      old.scanProgress != scanProgress;
}

/// Vertical 6-tank picker bottom sheet matching Figma Image 1 (`Pilih Tangki`).
Future<int?> showTankPickerSheet({
  required BuildContext context,
  required int initialTank,
}) {
  return showModalBottomSheet<int>(
    context: context,
    isScrollControlled: true,
    backgroundColor: Colors.transparent,
    builder: (ctx) => _TankPickerSheetContent(initialTank: initialTank),
  );
}

class _TankPickerSheetContent extends StatefulWidget {
  const _TankPickerSheetContent({required this.initialTank});

  final int initialTank;

  @override
  State<_TankPickerSheetContent> createState() => _TankPickerSheetContentState();
}

class _TankPickerSheetContentState extends State<_TankPickerSheetContent> {
  late int _selected = widget.initialTank;

  static const _items = [
    (number: 1, pct: 0.45, subtitle: '45% terisi Â· Terisi sebagian'),
    (number: 2, pct: 0.28, subtitle: '28% terisi Â· Terisi sebagian'),
    (number: 3, pct: 0.15, subtitle: '15% terisi Â· Terisi sedikit'),
    (number: 4, pct: 0.40, subtitle: '40% terisi Â· Tangki aktif'),
    (number: 5, pct: 0.00, subtitle: '0% terisi Â· Kosong'),
    (number: 6, pct: 0.00, subtitle: '0% terisi Â· Kosong'),
  ];

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: EdgeInsets.fromLTRB(
        20,
        12,
        20,
        18 + MediaQuery.paddingOf(context).bottom,
      ),
      decoration: const BoxDecoration(
        color: Color(0xFFF6F9FE),
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 46,
            height: 4.5,
            decoration: BoxDecoration(
              color: const Color(0xFFD0DCEB),
              borderRadius: BorderRadius.circular(99),
            ),
          ),
          const SizedBox(height: 16),
          const Row(
            children: [
              Expanded(
                child: Text(
                  'Pilih Tangki',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                    color: OceanicColors.navy,
                  ),
                ),
              ),
              Text(
                'Isi saat ini',
                style: TextStyle(
                  fontSize: 11.2,
                  color: OceanicColors.textSecondary,
                ),
              ),
            ],
          ),
          const SizedBox(height: 14),
          ..._items.map((item) {
            final active = _selected == item.number;
            return Padding(
              padding: const EdgeInsets.only(bottom: 9),
              child: InkWell(
                onTap: () => setState(() => _selected = item.number),
                borderRadius: BorderRadius.circular(16),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(
                      color: active ? OceanicColors.primary : OceanicColors.border,
                      width: active ? 2.0 : 1.0,
                    ),
                  ),
                  child: Row(
                    children: [
                      LiquidTankIcon(
                        fillRatio: item.pct,
                        width: 30,
                        height: 36,
                        borderRadius: 7,
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Tangki ${item.number}',
                              style: const TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w800,
                                color: OceanicColors.textDark,
                              ),
                            ),
                            Text(
                              item.subtitle,
                              style: const TextStyle(
                                fontSize: 10.6,
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                          ],
                        ),
                      ),
                      Container(
                        width: 24,
                        height: 24,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: active ? OceanicColors.primary : Colors.white,
                          border: Border.all(
                            color: active
                                ? OceanicColors.primary
                                : const Color(0xFFB6C5D8),
                            width: 1.6,
                          ),
                        ),
                        child: active
                            ? const Icon(
                                Icons.check_rounded,
                                size: 15,
                                color: Colors.white,
                              )
                            : null,
                      ),
                    ],
                  ),
                ),
              ),
            );
          }),
          const SizedBox(height: 8),
          Container(
            width: double.infinity,
            height: 50,
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(25),
              gradient: const LinearGradient(
                colors: [Color(0xFF1E3A8A), Color(0xFF1D6EF2)],
              ),
            ),
            child: ElevatedButton(
              onPressed: () => Navigator.of(context).pop(_selected),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.transparent,
                shadowColor: Colors.transparent,
                foregroundColor: Colors.white,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(25),
                ),
              ),
              child: Text(
                'Pilih Tangki $_selected',
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Side-view illustrated vessel with 4 dotted telemetry callout pills (Image 10).
class VesselTelemetryDiagram extends StatelessWidget {
  const VesselTelemetryDiagram({
    super.key,
    this.fuelText = '68%',
    this.iceText = '2,1 ton',
    this.engineText = 'Normal',
    this.signalText = 'Kuat',
  });

  final String fuelText;
  final String iceText;
  final String engineText;
  final String signalText;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 204,
      width: double.infinity,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        gradient: const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFFF3F8FF), Color(0xFFE2EEFC)],
        ),
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(20),
        child: Stack(
          children: [
            Positioned.fill(
              child: CustomPaint(painter: _VesselDiagramPainter()),
            ),
            Positioned(
              left: 12,
              top: 12,
              child: _DiagramCallout(
                icon: Icons.local_gas_station_rounded,
                label: 'BBM',
                value: fuelText,
              ),
            ),
            Positioned(
              right: 12,
              top: 12,
              child: _DiagramCallout(
                icon: Icons.ac_unit_rounded,
                label: 'Es',
                value: iceText,
              ),
            ),
            Positioned(
              left: 12,
              bottom: 12,
              child: _DiagramCallout(
                icon: Icons.settings_rounded,
                label: 'Mesin',
                value: engineText,
              ),
            ),
            Positioned(
              right: 12,
              bottom: 12,
              child: _DiagramCallout(
                icon: Icons.signal_cellular_alt_rounded,
                label: 'Sinyal MA-02',
                value: signalText,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DiagramCallout extends StatelessWidget {
  const _DiagramCallout({
    required this.icon,
    required this.label,
    required this.value,
  });

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.fromLTRB(6, 5, 11, 5),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.94),
        borderRadius: BorderRadius.circular(99),
        boxShadow: const [
          BoxShadow(
            color: Color(0x140F172A),
            blurRadius: 10,
            offset: Offset(0, 3),
          ),
        ],
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 26,
            height: 26,
            decoration: const BoxDecoration(
              color: OceanicColors.blueSoft,
              shape: BoxShape.circle,
            ),
            child: Icon(icon, size: 14, color: OceanicColors.primary),
          ),
          const SizedBox(width: 7),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                label,
                style: const TextStyle(
                  fontSize: 9.2,
                  color: OceanicColors.textSecondary,
                  height: 1.1,
                ),
              ),
              Text(
                value,
                style: const TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                  color: OceanicColors.navy,
                  height: 1.15,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _VesselDiagramPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    // Soft glowing horizon circle behind cabin.
    canvas.drawCircle(
      Offset(w * 0.72, h * 0.44),
      h * 0.34,
      Paint()..color = Colors.white.withValues(alpha: 0.55),
    );

    // Upper light wave behind hull.
    final bgWave = Path()
      ..moveTo(0, h * 0.62)
      ..cubicTo(w * 0.25, h * 0.54, w * 0.50, h * 0.68, w * 0.75, h * 0.58)
      ..cubicTo(w * 0.88, h * 0.54, w * 0.96, h * 0.60, w, h * 0.58)
      ..lineTo(w, h)
      ..lineTo(0, h)
      ..close();
    canvas.drawPath(bgWave, Paint()..color = const Color(0xFFB5D2F8));

    // Dotted leader lines from callout corners to boat systems.
    _drawDottedLine(canvas, Offset(w * 0.23, h * 0.22), Offset(w * 0.20, h * 0.58));
    _drawDottedLine(canvas, Offset(w * 0.84, h * 0.24), Offset(w * 0.68, h * 0.56));
    _drawDottedLine(canvas, Offset(w * 0.24, h * 0.78), Offset(w * 0.34, h * 0.66));
    _drawDottedLine(canvas, Offset(w * 0.78, h * 0.78), Offset(w * 0.62, h * 0.30));

    // Vessel centered horizontally.
    final ox = (w - 220) / 2;
    const oy = 32.0;
    canvas.save();
    canvas.translate(ox, oy);

    // Mast & antenna.
    final mastPaint = Paint()
      ..color = OceanicColors.navy
      ..strokeWidth = 2.6
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(const Offset(146, 8), const Offset(146, 48), mastPaint);
    canvas.drawLine(const Offset(134, 18), const Offset(158, 18), mastPaint);
    canvas.drawCircle(const Offset(146, 7), 3.4, Paint()..color = const Color(0xFF22C55E));

    // Crane boom & rigging cables.
    final cablePaint = Paint()
      ..color = const Color(0xFF64748B)
      ..strokeWidth = 1.2;
    canvas.drawLine(const Offset(146, 20), const Offset(36, 48), cablePaint);
    canvas.drawLine(const Offset(146, 20), const Offset(196, 68), cablePaint);
    canvas.drawLine(
      const Offset(24, 38),
      const Offset(60, 74),
      Paint()
        ..color = OceanicColors.navy
        ..strokeWidth = 3
        ..strokeCap = StrokeCap.round,
    );

    // Wheelhouse cabin.
    canvas.drawRRect(
      RRect.fromRectAndCorners(
        const Rect.fromLTWH(116, 46, 62, 42),
        topLeft: const Radius.circular(6),
        topRight: const Radius.circular(10),
      ),
      Paint()..color = Colors.white,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(122, 54, 16, 14), const Radius.circular(3)),
      Paint()..color = OceanicColors.navy,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(146, 54, 16, 14), const Radius.circular(3)),
      Paint()..color = OceanicColors.navy,
    );
    // Roof lip.
    canvas.drawRRect(
      RRect.fromRectAndRadius(const Rect.fromLTWH(112, 42, 68, 7), const Radius.circular(3)),
      Paint()..color = const Color(0xFF93C5FD),
    );

    // Deck crates (fish tanks / ice).
    for (final cx in [28.0, 50.0, 72.0]) {
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTWH(cx, 70, 18, 12), const Radius.circular(3)),
        Paint()..color = const Color(0xFFDBEAFE),
      );
      canvas.drawRRect(
        RRect.fromRectAndRadius(Rect.fromLTWH(cx, 70, 18, 12), const Radius.circular(3)),
        Paint()
          ..color = OceanicColors.primary.withValues(alpha: 0.45)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.2,
      );
    }

    // Hull body.
    final hull = Path()
      ..moveTo(8, 86)
      ..lineTo(212, 86)
      ..lineTo(194, 114)
      ..lineTo(22, 114)
      ..close();
    canvas.drawPath(hull, Paint()..color = const Color(0xFFF8FAFC));

    // Navy hull stripe.
    final hullStripe = Path()
      ..moveTo(14, 96)
      ..lineTo(205, 96)
      ..lineTo(194, 114)
      ..lineTo(22, 114)
      ..close();
    canvas.drawPath(hullStripe, Paint()..color = OceanicColors.navy);

    // Soft light-blue keel band.
    final keel = Path()
      ..moveTo(12, 90)
      ..lineTo(209, 90)
      ..lineTo(206, 95)
      ..lineTo(14, 95)
      ..close();
    canvas.drawPath(keel, Paint()..color = OceanicColors.primary.withValues(alpha: 0.7));

    canvas.restore();

    // Foreground water waves.
    final fgWave = Path()
      ..moveTo(0, h * 0.70)
      ..cubicTo(w * 0.24, h * 0.62, w * 0.46, h * 0.76, w * 0.72, h * 0.68)
      ..cubicTo(w * 0.86, h * 0.64, w * 0.94, h * 0.72, w, h * 0.66)
      ..lineTo(w, h)
      ..lineTo(0, h)
      ..close();
    canvas.drawPath(fgWave, Paint()..color = const Color(0xFF7CB2F5));

    // Crisp ripple highlights.
    final ripplePaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.55)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..strokeCap = StrokeCap.round;
    canvas.drawArc(
      Rect.fromCenter(center: Offset(w * 0.22, h * 0.76), width: 38, height: 10),
      math.pi * 1.1,
      math.pi * 0.8,
      false,
      ripplePaint,
    );
    canvas.drawArc(
      Rect.fromCenter(center: Offset(w * 0.66, h * 0.76), width: 42, height: 10),
      math.pi * 1.1,
      math.pi * 0.8,
      false,
      ripplePaint,
    );
  }

  void _drawDottedLine(Canvas canvas, Offset a, Offset b) {
    final total = (b - a).distance;
    const step = 6.0;
    final dir = (b - a) / total;
    final paint = Paint()
      ..color = const Color(0xFF94A3B8)
      ..strokeWidth = 1.1;
    for (double d = 0; d < total; d += step) {
      final p1 = a + dir * d;
      final p2 = a + dir * math.min(d + 2.6, total);
      canvas.drawLine(p1, p2, paint);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Pale-blue AI fish scan frame with 4 corner brackets & length ruler (Images 6, 7).
class FishScanFrame extends StatelessWidget {
  const FishScanFrame({
    super.key,
    required this.lengthLabel,
    this.height = 178,
  });

  final String lengthLabel;
  final double height;

  @override
  Widget build(BuildContext context) {
    return Container(
      height: height,
      width: double.infinity,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        gradient: const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFFF0F7FF), Color(0xFFDDEBFB)],
        ),
      ),
      child: Stack(
        alignment: Alignment.center,
        children: [
          Positioned.fill(
            child: CustomPaint(painter: _FishScanPainter()),
          ),
          Positioned(
            bottom: 18,
            left: 34,
            right: 34,
            child: Row(
              children: [
                Container(width: 2, height: 12, color: const Color(0xFF60A5FA)),
                const Expanded(
                  child: Divider(height: 1.5, thickness: 1.5, color: Color(0xFF60A5FA)),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(99),
                    boxShadow: OceanicShadows.soft,
                  ),
                  child: Text(
                    lengthLabel,
                    style: const TextStyle(
                      fontSize: 10.5,
                      fontWeight: FontWeight.w800,
                      color: OceanicColors.navy,
                    ),
                  ),
                ),
                const Expanded(
                  child: Divider(height: 1.5, thickness: 1.5, color: Color(0xFF60A5FA)),
                ),
                Container(width: 2, height: 12, color: const Color(0xFF60A5FA)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _FishScanPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // 4 viewfinder corner brackets.
    final cornerPaint = Paint()
      ..color = const Color(0xFF64748B).withValues(alpha: 0.45)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2.6
      ..strokeCap = StrokeCap.round;
    const pad = 16.0;
    const len = 24.0;
    // Top-left.
    canvas.drawPath(
      Path()
        ..moveTo(pad, pad + len)
        ..lineTo(pad, pad)
        ..lineTo(pad + len, pad),
      cornerPaint,
    );
    // Top-right.
    canvas.drawPath(
      Path()
        ..moveTo(size.width - pad - len, pad)
        ..lineTo(size.width - pad, pad)
        ..lineTo(size.width - pad, pad + len),
      cornerPaint,
    );
    // Bottom-left.
    canvas.drawPath(
      Path()
        ..moveTo(pad, size.height - pad - len)
        ..lineTo(pad, size.height - pad)
        ..lineTo(pad + len, size.height - pad),
      cornerPaint,
    );
    // Bottom-right.
    canvas.drawPath(
      Path()
        ..moveTo(size.width - pad - len, size.height - pad)
        ..lineTo(size.width - pad, size.height - pad)
        ..lineTo(size.width - pad, size.height - pad - len),
      cornerPaint,
    );

    // Stylized clean fish vector centered slightly above ruler.
    final cx = size.width / 2;
    final cy = size.height * 0.45;
    final bodyW = math.min(size.width * 0.44, 152.0);
    final bodyH = bodyW * 0.36;

    // Tail fin.
    final tail = Path()
      ..moveTo(cx + bodyW * 0.36, cy)
      ..lineTo(cx + bodyW * 0.68, cy - bodyH * 0.72)
      ..lineTo(cx + bodyW * 0.62, cy)
      ..lineTo(cx + bodyW * 0.68, cy + bodyH * 0.72)
      ..close();
    canvas.drawPath(
      tail,
      Paint()..color = const Color(0xFF7CB5F9),
    );

    // Body.
    final body = Path()
      ..moveTo(cx - bodyW * 0.56, cy)
      ..cubicTo(
        cx - bodyW * 0.32,
        cy - bodyH * 1.15,
        cx + bodyW * 0.14,
        cy - bodyH * 0.92,
        cx + bodyW * 0.42,
        cy,
      )
      ..cubicTo(
        cx + bodyW * 0.14,
        cy + bodyH * 0.92,
        cx - bodyW * 0.32,
        cy + bodyH * 1.15,
        cx - bodyW * 0.56,
        cy,
      )
      ..close();
    canvas.drawPath(
      body,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF9AC8FA), Color(0xFFCDE4FC)],
        ).createShader(Rect.fromCenter(center: Offset(cx, cy), width: bodyW, height: bodyH * 2)),
    );

    // Gill line.
    canvas.drawArc(
      Rect.fromCenter(center: Offset(cx - bodyW * 0.32, cy), width: bodyW * 0.24, height: bodyH * 1.0),
      -math.pi * 0.32,
      math.pi * 0.64,
      false,
      Paint()
        ..color = Colors.white.withValues(alpha: 0.75)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.0,
    );

    // Eye.
    canvas.drawCircle(
      Offset(cx - bodyW * 0.38, cy - bodyH * 0.12),
      5.5,
      Paint()..color = Colors.white,
    );
    canvas.drawCircle(
      Offset(cx - bodyW * 0.39, cy - bodyH * 0.12),
      3.0,
      Paint()..color = OceanicColors.navy,
    );
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Liquid-fill rounded tank widget matching Figma Tangkapan & Tangkapan Baru.
class LiquidTankIcon extends StatelessWidget {
  const LiquidTankIcon({
    super.key,
    required this.fillRatio,
    this.width = 48,
    this.height = 58,
    this.borderRadius = 11,
  });

  final double fillRatio;
  final double width;
  final double height;
  final double borderRadius;

  @override
  Widget build(BuildContext context) {
    final isEmpty = fillRatio <= 0.01;
    return Container(
      width: width,
      height: height,
      decoration: BoxDecoration(
        color: isEmpty ? const Color(0xFFEFF3F8) : const Color(0xFFEDF2F9),
        borderRadius: BorderRadius.circular(borderRadius),
      ),
      child: isEmpty
          ? null
          : ClipRRect(
              borderRadius: BorderRadius.circular(borderRadius),
              child: CustomPaint(
                painter: _LiquidTankPainter(fillRatio: fillRatio.clamp(0.08, 0.92)),
              ),
            ),
    );
  }
}

class _LiquidTankPainter extends CustomPainter {
  const _LiquidTankPainter({required this.fillRatio});

  final double fillRatio;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    final topY = h * (1 - fillRatio);

    final backWave = Path()
      ..moveTo(0, topY + 2)
      ..quadraticBezierTo(w * 0.25, topY - 4, w * 0.5, topY + 1)
      ..quadraticBezierTo(w * 0.75, topY + 6, w, topY)
      ..lineTo(w, h)
      ..lineTo(0, h)
      ..close();
    canvas.drawPath(backWave, Paint()..color = const Color(0xFF60A5FA));

    final frontWave = Path()
      ..moveTo(0, topY + 5)
      ..quadraticBezierTo(w * 0.3, topY + 9, w * 0.55, topY + 4)
      ..quadraticBezierTo(w * 0.8, topY - 1, w, topY + 3)
      ..lineTo(w, h)
      ..lineTo(0, h)
      ..close();
    canvas.drawPath(
      frontWave,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF3B82F6), Color(0xFF0A6CFF)],
        ).createShader(Rect.fromLTWH(0, topY, w, h - topY)),
    );
  }

  @override
  bool shouldRepaint(covariant _LiquidTankPainter old) =>
      old.fillRatio != fillRatio;
}

/// Soft glowing sun and white cloud badge for Cuaca & Gelombang hero banner.
class SunCloudBadge extends StatelessWidget {
  const SunCloudBadge({super.key, this.width = 108, this.height = 76});

  final double width;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: width,
      height: height,
      child: CustomPaint(painter: _SunCloudPainter()),
    );
  }
}

class _SunCloudPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    final sunCenter = Offset(w * 0.56, h * 0.36);
    canvas.drawCircle(
      sunCenter,
      w * 0.31,
      Paint()
        ..shader = RadialGradient(
          colors: [
            const Color(0xFFFFF7CD).withValues(alpha: 0.72),
            const Color(0xFFFFF7CD).withValues(alpha: 0.0),
          ],
        ).createShader(Rect.fromCircle(center: sunCenter, radius: w * 0.31)),
    );
    canvas.drawCircle(
      sunCenter,
      w * 0.21,
      Paint()..color = const Color(0xFFFFF3C4),
    );

    final cloud = Path()
      ..moveTo(w * 0.14, h * 0.74)
      ..cubicTo(w * 0.08, h * 0.56, w * 0.28, h * 0.44, w * 0.46, h * 0.52)
      ..cubicTo(w * 0.56, h * 0.38, w * 0.80, h * 0.40, w * 0.84, h * 0.58)
      ..cubicTo(w * 0.96, h * 0.60, w * 0.94, h * 0.76, w * 0.78, h * 0.76)
      ..lineTo(w * 0.20, h * 0.76)
      ..close();
    canvas.drawPath(cloud, Paint()..color = Colors.white);
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Route progress slider `Cilacap --- [boat] --- Zona A` (Images 9 & 10).
class RouteBoatProgressSlider extends StatelessWidget {
  const RouteBoatProgressSlider({
    super.key,
    required this.progress,
    required this.statusLabel,
    this.startLabel = 'Cilacap',
    this.endLabel = 'Zona A',
  });

  final double progress;
  final String statusLabel;
  final String startLabel;
  final String endLabel;

  @override
  Widget build(BuildContext context) {
    final p = progress.clamp(0.05, 0.95);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              startLabel,
              style: const TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: OceanicColors.navy,
              ),
            ),
            Text(
              endLabel,
              style: const TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: OceanicColors.navy,
              ),
            ),
          ],
        ),
        const SizedBox(height: 6),
        LayoutBuilder(
          builder: (context, constraints) {
            final trackW = constraints.maxWidth;
            final markerX = (trackW * p).clamp(16.0, trackW - 16.0);
            return SizedBox(
              height: 30,
              child: Stack(
                alignment: Alignment.centerLeft,
                children: [
                  Positioned(
                    left: 8,
                    right: 8,
                    child: Container(height: 2.5, color: const Color(0xFFDCE4F0)),
                  ),
                  Positioned(
                    left: 8,
                    width: math.max(0, markerX - 8),
                    child: Container(height: 2.5, color: OceanicColors.primary),
                  ),
                  Positioned(
                    left: 0,
                    child: Container(
                      width: 11,
                      height: 11,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        shape: BoxShape.circle,
                        border: Border.all(color: OceanicColors.primary, width: 2.2),
                      ),
                    ),
                  ),
                  Positioned(
                    right: 0,
                    child: Container(
                      width: 11,
                      height: 11,
                      decoration: BoxDecoration(
                        color: Colors.white,
                        shape: BoxShape.circle,
                        border: Border.all(color: const Color(0xFF94A3B8), width: 2.0),
                      ),
                    ),
                  ),
                  Positioned(
                    left: markerX - 14,
                    child: Container(
                      width: 28,
                      height: 28,
                      decoration: BoxDecoration(
                        color: OceanicColors.primary,
                        shape: BoxShape.circle,
                        border: Border.all(color: Colors.white, width: 2),
                        boxShadow: OceanicShadows.soft,
                      ),
                      child: const Icon(
                        Icons.sailing_rounded,
                        color: Colors.white,
                        size: 14,
                      ),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
        const SizedBox(height: 3),
        Align(
          alignment: Alignment(p * 2 - 1, 0),
          child: Text(
            statusLabel,
            style: const TextStyle(
              fontSize: 10.5,
              fontWeight: FontWeight.w700,
              color: OceanicColors.primary,
            ),
          ),
        ),
      ],
    );
  }
}

/// Blurred mini QR box with centered lock circle (Pelayaran Image 4).
class BlurredQrPreviewBox extends StatelessWidget {
  const BlurredQrPreviewBox({super.key, this.size = 80});

  final double size;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: const Color(0xFFEEF2F9),
        borderRadius: BorderRadius.circular(14),
      ),
      child: Stack(
        alignment: Alignment.center,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(14),
            child: CustomPaint(
              size: Size.square(size),
              painter: _SoftQrPainter(),
            ),
          ),
          Container(
            width: 34,
            height: 34,
            decoration: BoxDecoration(
              color: Colors.white,
              shape: BoxShape.circle,
              boxShadow: OceanicShadows.soft,
            ),
            child: const Icon(
              Icons.lock_outline_rounded,
              size: 18,
              color: OceanicColors.navy,
            ),
          ),
        ],
      ),
    );
  }
}

class _SoftQrPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final cell = size.width / 7;
    final dark = Paint()..color = const Color(0xFF94A3B8).withValues(alpha: 0.34);
    final darker = Paint()..color = OceanicColors.navy.withValues(alpha: 0.24);
    const pattern = [
      [1, 1, 0, 1, 0, 1, 1],
      [1, 0, 1, 0, 1, 0, 1],
      [0, 1, 1, 1, 0, 1, 0],
      [1, 0, 0, 0, 1, 0, 1],
      [1, 1, 0, 1, 0, 1, 1],
      [1, 0, 1, 0, 1, 0, 0],
      [0, 1, 1, 0, 1, 1, 1],
    ];
    for (var r = 0; r < 7; r++) {
      for (var c = 0; c < 7; c++) {
        if (pattern[r][c] == 1) {
          final isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
          canvas.drawRRect(
            RRect.fromRectAndRadius(
              Rect.fromLTWH(c * cell + 2, r * cell + 2, cell - 4, cell - 4),
              const Radius.circular(2.5),
            ),
            isCorner ? darker : dark,
          );
        }
      }
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Floating PiP dark mini-map widget shown in Beranda (Image 8).
class FloatingLiveMiniMap extends StatelessWidget {
  const FloatingLiveMiniMap({
    super.key,
    required this.onTap,
    this.caption = '6,2 kn Â· 8 km',
  });

  final VoidCallback onTap;
  final String caption;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 112,
        height: 138,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(18),
          gradient: const LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [Color(0xFF0A244D), Color(0xFF163D77)],
          ),
          border: Border.all(color: Colors.white, width: 2),
          boxShadow: const [
            BoxShadow(
              color: Color(0x30091936),
              blurRadius: 16,
              offset: Offset(0, 6),
            ),
          ],
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(16),
          child: Stack(
            children: [
              Positioned.fill(
                child: CustomPaint(painter: _MiniMapRoutePainter()),
              ),
              Positioned(
                top: 8,
                left: 8,
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 6,
                      height: 6,
                      decoration: const BoxDecoration(
                        color: Color(0xFF4ADE80),
                        shape: BoxShape.circle,
                      ),
                    ),
                    const SizedBox(width: 4),
                    const Text(
                      'LIVE',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 8.5,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.4,
                      ),
                    ),
                  ],
                ),
              ),
              Positioned(
                top: 6,
                right: 6,
                child: Container(
                  width: 22,
                  height: 22,
                  decoration: BoxDecoration(
                    color: OceanicColors.navyDeep.withValues(alpha: 0.65),
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.open_in_full_rounded,
                    color: Colors.white,
                    size: 12,
                  ),
                ),
              ),
              Positioned(
                left: 7,
                right: 7,
                bottom: 7,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 4),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(99),
                  ),
                  child: Text(
                    caption,
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 9.2,
                      fontWeight: FontWeight.w800,
                      color: OceanicColors.navy,
                    ),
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

class _MiniMapRoutePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;

    final track = Path()
      ..moveTo(w * 0.08, h * 0.14)
      ..cubicTo(w * 0.34, h * 0.32, w * 0.56, h * 0.52, w * 0.86, h * 0.88);
    canvas.drawPath(
      track,
      Paint()
        ..color = const Color(0xFF38BDF8).withValues(alpha: 0.40)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 6
        ..strokeCap = StrokeCap.round,
    );
    canvas.drawPath(
      track,
      Paint()
        ..color = const Color(0xFF60A5FA)
        ..style = PaintingStyle.stroke
        ..strokeWidth = 2.6
        ..strokeCap = StrokeCap.round,
    );

    // Subtle forward cone beam.
    final center = Offset(w * 0.52, h * 0.52);
    final cone = Path()
      ..moveTo(center.dx, center.dy)
      ..lineTo(center.dx + 22, center.dy + 34)
      ..lineTo(center.dx - 6, center.dy + 38)
      ..close();
    canvas.drawPath(
      cone,
      Paint()..color = const Color(0xFF93C5FD).withValues(alpha: 0.22),
    );

    // Small boat icon.
    canvas.save();
    canvas.translate(center.dx, center.dy);
    canvas.rotate(-0.35);
    final hull = Path()
      ..moveTo(0, -10)
      ..lineTo(5, 8)
      ..lineTo(-5, 8)
      ..close();
    canvas.drawPath(hull, Paint()..color = Colors.white);
    canvas.drawPath(
      hull,
      Paint()
        ..color = OceanicColors.navy
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.2,
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

