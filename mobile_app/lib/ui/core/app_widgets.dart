import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'brand_widgets.dart';
import 'oceanic_motion.dart';
import 'theme.dart';

class MaritimePageBg extends StatelessWidget {
  const MaritimePageBg({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final topInset = MediaQuery.paddingOf(context).top;
    final headerHeight = topInset + 168.0;

    return ColoredBox(
      color: const Color(0xFFF7F9FC),
      child: Stack(
        children: [
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            height: headerHeight,
            child: IgnorePointer(
              child: RepaintBoundary(
                child: CustomPaint(
                  painter: _OceanicWaveHeaderPainter(topInset: topInset),
                ),
              ),
            ),
          ),
          Positioned.fill(child: child),
        ],
      ),
    );
  }
}

class _OceanicWaveHeaderPainter extends CustomPainter {
  const _OceanicWaveHeaderPainter({required this.topInset});

  final double topInset;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final y1 = topInset + 96.0;
    final y2 = topInset + 148.0;

    // Upper wave path separating icy sky-blue band from mid pale-blue band.
    final upperWave = Path()
      ..moveTo(0, y1 + 4)
      ..cubicTo(
        w * 0.14,
        y1 - 12,
        w * 0.34,
        y1 + 10,
        w * 0.48,
        y1 - 8,
      )
      ..cubicTo(
        w * 0.62,
        y1 - 24,
        w * 0.84,
        y1 + 4,
        w,
        y1 - 18,
      );

    // Layer 2: Soft pale-blue mid wave flowing into #F7F9FC page background.
    final midBand = Path()
      ..moveTo(0, y1 - 2)
      ..lineTo(w, y1 - 22)
      ..lineTo(w, y2 - 6)
      ..cubicTo(
        w * 0.84,
        y2 + 12,
        w * 0.66,
        y2 - 20,
        w * 0.50,
        y2 - 6,
      )
      ..cubicTo(
        w * 0.30,
        y2 + 10,
        w * 0.14,
        y2 - 14,
        0,
        y2 + 8,
      )
      ..close();
    canvas.drawPath(midBand, Paint()..color = const Color(0xFFEAF2FC));

    // Layer 1: Top icy sky-blue band (clipped so sun glow stays inside the sky).
    final topBand = Path()
      ..moveTo(0, 0)
      ..lineTo(w, 0)
      ..lineTo(w, y1 - 18)
      ..cubicTo(
        w * 0.84,
        y1 + 4,
        w * 0.62,
        y1 - 24,
        w * 0.48,
        y1 - 8,
      )
      ..cubicTo(
        w * 0.34,
        y1 + 10,
        w * 0.14,
        y1 - 12,
        0,
        y1 + 4,
      )
      ..close();

    canvas.save();
    canvas.clipPath(topBand);
    canvas.drawRect(
      Rect.fromLTWH(0, 0, w, y1 + 30),
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFFD6EAF7), Color(0xFFDFEFF9)],
        ).createShader(Rect.fromLTWH(0, 0, w, y1 + 30)),
    );
    // Soft translucent white sun circle in the top-right corner.
    canvas.drawCircle(
      Offset(w * 0.86, topInset + 18),
      w * 0.165,
      Paint()..color = Colors.white.withValues(alpha: 0.60),
    );
    canvas.restore();

    // Subtle crisp steel-blue accent line along upper wave crest.
    canvas.drawPath(
      upperWave,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.4
        ..color = const Color(0xFFB5CCE4),
    );
  }

  @override
  bool shouldRepaint(covariant _OceanicWaveHeaderPainter oldDelegate) {
    return oldDelegate.topInset != topInset;
  }
}

class OceanicHeader extends StatelessWidget {
  const OceanicHeader({
    super.key,
    required this.title,
    this.subtitle,
    this.showBack = true,
    this.onBack,
    this.trailing,
  });

  final String title;
  final String? subtitle;
  final bool showBack;
  final VoidCallback? onBack;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.fromLTRB(20, showBack ? 14 : 10, 20, 10),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          if (!showBack) ...[
            const OceanicHeaderWordmark(height: 21, white: false),
            const SizedBox(height: 8),
          ],
          Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              if (showBack) ...[
                Material(
                  color: Colors.white,
                  shape: const CircleBorder(),
                  elevation: 0,
                  child: InkWell(
                    onTap: onBack ??
                        () => context.canPop()
                            ? context.pop()
                            : context.go('/beranda'),
                    customBorder: const CircleBorder(),
                    child: Container(
                      width: 40,
                      height: 40,
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: OceanicColors.border),
                        boxShadow: OceanicShadows.soft,
                      ),
                      child: const Icon(
                        Icons.chevron_left_rounded,
                        color: OceanicColors.navy,
                        size: 24,
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
              ],
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      title,
                      style: TextStyle(
                        fontSize: showBack ? 17 : 21,
                        fontWeight: FontWeight.w700,
                        color: OceanicColors.navy,
                        height: 1.2,
                      ),
                    ),
                    if (subtitle != null && subtitle!.isNotEmpty) ...[
                      const SizedBox(height: 2),
                      Text(
                        subtitle!,
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: const TextStyle(
                          fontSize: 11.5,
                          color: OceanicColors.textSecondary,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              if (trailing != null) ...[
                const SizedBox(width: 8),
                trailing!,
              ],
            ],
          ),
        ],
      ),
    );
  }
}

class OceanicCard extends StatelessWidget {
  const OceanicCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.radius = 18,
    this.color = Colors.white,
    this.borderColor = OceanicColors.border,
    this.borderWidth = 1,
    this.onTap,
    this.accentLeftColor,
  });

  final Widget child;
  final EdgeInsetsGeometry padding;
  final double radius;
  final Color color;
  final Color borderColor;
  final double borderWidth;
  final VoidCallback? onTap;
  final Color? accentLeftColor;

  @override
  Widget build(BuildContext context) {
    final content = accentLeftColor == null
        ? Padding(padding: padding, child: child)
        : ClipRRect(
            borderRadius: BorderRadius.circular(radius),
            child: Stack(
              children: [
                Positioned(
                  top: 0,
                  bottom: 0,
                  left: 0,
                  child: Container(width: 5, color: accentLeftColor),
                ),
                Padding(padding: padding, child: child),
              ],
            ),
          );

    final inner = Container(
      decoration: BoxDecoration(
        color: color,
        borderRadius: BorderRadius.circular(radius),
        border: Border.all(color: borderColor, width: borderWidth),
        boxShadow: OceanicShadows.card,
      ),
      child: content,
    );

    if (onTap == null) return inner;
    return OceanicTapScale(
      onTap: onTap,
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(radius),
        child: InkWell(
          borderRadius: BorderRadius.circular(radius),
          onTap: onTap,
          child: inner,
        ),
      ),
    );
  }
}

class OceanicPill extends StatelessWidget {
  const OceanicPill({
    super.key,
    required this.label,
    required this.backgroundColor,
    required this.foregroundColor,
    this.borderColor,
    this.fontSize = 10.5,
    this.dotColor,
    this.padding = const EdgeInsets.symmetric(horizontal: 10, vertical: 4.5),
  });

  final String label;
  final Color backgroundColor;
  final Color foregroundColor;
  final Color? borderColor;
  final double fontSize;
  final Color? dotColor;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: padding,
      decoration: BoxDecoration(
        color: backgroundColor,
        borderRadius: BorderRadius.circular(999),
        border: borderColor != null ? Border.all(color: borderColor!) : null,
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (dotColor != null) ...[
            Container(
              width: 6,
              height: 6,
              decoration: BoxDecoration(shape: BoxShape.circle, color: dotColor),
            ),
            const SizedBox(width: 5),
          ],
          Text(
            label,
            style: TextStyle(
              fontSize: fontSize,
              fontWeight: FontWeight.w600,
              color: foregroundColor,
              height: 1.15,
            ),
          ),
        ],
      ),
    );
  }
}

class OceanicPrimaryButton extends StatelessWidget {
  const OceanicPrimaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.color = OceanicColors.navy,
    this.icon,
    this.height = 50,
    this.enabled = true,
  });

  final String label;
  final VoidCallback? onPressed;
  final Color color;
  final IconData? icon;
  final double height;
  final bool enabled;

  @override
  Widget build(BuildContext context) {
    final active = enabled && onPressed != null;
    return Container(
      width: double.infinity,
      height: height,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(height / 2),
        boxShadow: active ? OceanicShadows.button : null,
      ),
      child: ElevatedButton(
        onPressed: active ? onPressed : null,
        style: ElevatedButton.styleFrom(
          backgroundColor: color,
          foregroundColor: Colors.white,
          disabledBackgroundColor: OceanicColors.borderStrong,
          disabledForegroundColor: Colors.white70,
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(height / 2),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon != null) ...[
              Icon(icon, size: 18),
              const SizedBox(width: 8),
            ],
            Flexible(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w700,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class OceanicSecondaryButton extends StatelessWidget {
  const OceanicSecondaryButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.foregroundColor = OceanicColors.navy,
    this.borderColor = OceanicColors.borderStrong,
    this.icon,
    this.height = 48,
  });

  final String label;
  final VoidCallback? onPressed;
  final Color foregroundColor;
  final Color borderColor;
  final IconData? icon;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: double.infinity,
      height: height,
      child: OutlinedButton(
        onPressed: onPressed,
        style: OutlinedButton.styleFrom(
          backgroundColor: Colors.white,
          foregroundColor: foregroundColor,
          side: BorderSide(color: borderColor, width: 1.25),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(height / 2),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          mainAxisSize: MainAxisSize.min,
          children: [
            if (icon != null) ...[
              Icon(icon, size: 18),
              const SizedBox(width: 8),
            ],
            Flexible(
              child: Text(
                label,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class SectionHeader extends StatelessWidget {
  const SectionHeader({
    super.key,
    required this.title,
    this.actionLabel,
    this.onAction,
  });

  final String title;
  final String? actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(
            title,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.w700,
              color: OceanicColors.textPrimary,
            ),
          ),
        ),
        if (actionLabel != null) ...[
          const SizedBox(width: 8),
          GestureDetector(
            onTap: onAction,
            child: Text(
              actionLabel!,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
                color: OceanicColors.primary,
              ),
            ),
          ),
        ],
      ],
    );
  }
}

class InfoKeyValueRow extends StatelessWidget {
  const InfoKeyValueRow({
    super.key,
    required this.label,
    required this.value,
    this.valueColor = OceanicColors.textPrimary,
    this.showDivider = true,
  });

  final String label;
  final String value;
  final Color valueColor;
  final bool showDivider;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 10),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                flex: 5,
                child: Text(
                  label,
                  style: const TextStyle(
                    fontSize: 12,
                    color: OceanicColors.textSecondary,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                flex: 6,
                child: Text(
                  value,
                  textAlign: TextAlign.right,
                  style: TextStyle(
                    fontSize: 12.2,
                    fontWeight: FontWeight.w700,
                    color: valueColor,
                  ),
                ),
              ),
            ],
          ),
        ),
        if (showDivider) const Divider(height: 1, color: OceanicColors.divider),
      ],
    );
  }
}

class FloatingSosFab extends StatelessWidget {
  const FloatingSosFab({
    super.key,
    required this.onTap,
    this.showHoldHint = true,
    this.animatePulse = true,
  });

  final VoidCallback onTap;
  final bool showHoldHint;
  final bool animatePulse;

  @override
  Widget build(BuildContext context) {
    final badge = Container(
      width: 46,
      height: 46,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: OceanicColors.red,
        border: Border.all(color: Colors.white, width: 2.5),
        boxShadow: const [
          BoxShadow(
            color: Color(0x44DC2626),
            blurRadius: 8,
            offset: Offset(0, 3),
          ),
        ],
      ),
      child: const Text(
        'SOS',
        style: TextStyle(
          color: Colors.white,
          fontSize: 11.5,
          fontWeight: FontWeight.w800,
          letterSpacing: 0.5,
        ),
      ),
    );

    final circle = animatePulse
        ? OceanicPulseRing(
            color: OceanicColors.red,
            size: 58,
            child: badge,
          )
        : Container(
            width: 56,
            height: 56,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: OceanicColors.red.withValues(alpha: 0.14),
            ),
            child: badge,
          );

    return OceanicTapScale(
      onTap: onTap,
      pressedScale: 0.92,
      child: GestureDetector(
        onTap: onTap,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            circle,
            if (showHoldHint) ...[
              const SizedBox(height: 1),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 2),
                decoration: BoxDecoration(
                  color: const Color(0xFF7F1D1D),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: const Text(
                  'Tahan 3 dtk',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 8.5,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

void showOceanicSnack(BuildContext context, String message, {bool isError = false}) {
  ScaffoldMessenger.of(context)
    ..clearSnackBars()
    ..showSnackBar(
      SnackBar(
        content: Text(
          message,
          style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600),
        ),
        backgroundColor: isError ? OceanicColors.red : OceanicColors.navy,
        behavior: SnackBarBehavior.floating,
        margin: const EdgeInsets.fromLTRB(16, 0, 16, 20),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
    );
}
