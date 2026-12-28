import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/brand_widgets.dart';
import '../../core/oceanic_motion.dart';
import '../../core/theme.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  Timer? _navTimer;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1900),
    )..forward();

    _navTimer = Timer(const Duration(milliseconds: 2200), () {
      if (mounted) {
        context.go('/welcome');
      }
    });
  }

  @override
  void dispose() {
    _navTimer?.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: SafeArea(
        child: SizedBox.expand(
          child: GestureDetector(
            behavior: HitTestBehavior.opaque,
            onTap: () => context.go('/welcome'),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 28),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  const Spacer(flex: 24),
                  const StaggeredEntrance(
                    index: 0,
                    offsetY: 16,
                    duration: Duration(milliseconds: 520),
                    child: OceanicPulseRing(
                      color: OceanicColors.primary,
                      size: 224,
                      child: OceanicEmblem(size: 204),
                    ),
                  ),
                  const SizedBox(height: 10),
                  const StaggeredEntrance(
                    index: 1,
                    offsetY: 12,
                    duration: Duration(milliseconds: 460),
                    child: OceanicWordmark(width: 176),
                  ),
                  const SizedBox(height: 22),
                  const StaggeredEntrance(
                    index: 2,
                    offsetY: 10,
                    child: Text(
                      'CATAT · PANTAU · SELAMAT',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 0.6,
                        color: OceanicColors.textDark,
                      ),
                    ),
                  ),
                  const SizedBox(height: 6),
                  const StaggeredEntrance(
                    index: 3,
                    offsetY: 10,
                    child: Text(
                      'Pemantauan pelayaran dan hasil tangkapan',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 13.5,
                        color: OceanicColors.textSecondary,
                      ),
                    ),
                  ),
                  const Spacer(flex: 22),
                  AnimatedBuilder(
                    animation: _controller,
                    builder: (context, _) {
                      final progress = 0.25 + (0.75 * _controller.value);
                      return SizedBox(
                        width: 168,
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(99),
                          child: LinearProgressIndicator(
                            value: progress,
                            minHeight: 4.5,
                            backgroundColor: const Color(0xFFE2E8F0),
                            valueColor: const AlwaysStoppedAnimation<Color>(
                              OceanicColors.navyDark,
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                  const SizedBox(height: 14),
                  const Text(
                    'Menyiapkan data pelayaran...',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 12.5,
                      color: OceanicColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 36),
                  const Text(
                    'V.1.0',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 12.5,
                      color: OceanicColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 24),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
