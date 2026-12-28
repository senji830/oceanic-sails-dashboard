import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class CatchSummaryScreen extends StatelessWidget {
  const CatchSummaryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final tanks = store.tanks;
    final filled = store.filledTankCount;
    final storedKg = store.totalStoredCatchKg;
    final assetRp = store.totalStoredAssetRp;
    final targetKg = store.targetTripKg;
    final remainingKg = (targetKg - storedKg).clamp(0, targetKg);

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Data Tangkapan',
                subtitle: 'KM Samudra Jaya · ID KPL-014 · Zona A & B',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Hero summary banner.
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          gradient: OceanicGradients.heroBlue,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                const Text(
                                  'ESTIMASI BERAT & TOTAL ASET',
                                  style: TextStyle(
                                    color: Color(0xFFCFE0FF),
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                    letterSpacing: 0.6,
                                  ),
                                ),
                                OceanicPill(
                                  label: '$filled / ${tanks.length} Tangki',
                                  backgroundColor:
                                      Colors.white.withValues(alpha: 0.18),
                                  foregroundColor: Colors.white,
                                  fontSize: 10,
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Text(
                              FormatHelper.rupiah(assetRp),
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 27,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Total tersimpan ${FormatHelper.numberDot(storedKg)} kg · Target ${FormatHelper.numberDot(targetKg)} kg',
                              style: const TextStyle(
                                color: Color(0xFFDBEAFE),
                                fontSize: 12,
                              ),
                            ),
                            const SizedBox(height: 12),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(99),
                              child: LinearProgressIndicator(
                                value: (storedKg / targetKg).clamp(0.0, 1.0),
                                minHeight: 7,
                                backgroundColor: Colors.white24,
                                valueColor: const AlwaysStoppedAnimation<Color>(
                                  Color(0xFF4ADE80),
                                ),
                              ),
                            ),
                            const SizedBox(height: 10),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  'Sisa target: ${FormatHelper.numberDot(remainingKg)} kg lagi',
                                  style: const TextStyle(
                                    color: Color(0xFFFDE047),
                                    fontSize: 11.2,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                const Text(
                                  'Proyeksi Rp 45.000.000',
                                  style: TextStyle(
                                    color: Colors.white70,
                                    fontSize: 11,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),

                      // Mini 3 stats.
                      Row(
                        children: [
                          _TankSummaryMini(
                            '${tanks.length} Tangki',
                            'Total Diangkut',
                          ),
                          const SizedBox(width: 8),
                          _TankSummaryMini(
                            '${tanks.length - filled} Kosong',
                            'Siap Diisi',
                          ),
                          const SizedBox(width: 8),
                          _TankSummaryMini(
                            '${FormatHelper.numberDot(storedKg)} kg',
                            'Berat Netto',
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),

                      const SectionHeader(
                        title: 'Daftar 6 Tangki Kapal',
                        actionLabel: 'Ketuk untuk detail',
                      ),
                      const SizedBox(height: 10),
                      GridView.builder(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        itemCount: tanks.length,
                        gridDelegate:
                            const SliverGridDelegateWithFixedCrossAxisCount(
                          crossAxisCount: 2,
                          crossAxisSpacing: 12,
                          mainAxisSpacing: 12,
                          childAspectRatio: 0.96,
                        ),
                        itemBuilder: (context, idx) {
                          final tank = tanks[idx];
                          final filled = tank.isFilled;
                          return OceanicCard(
                            color: filled
                                ? OceanicColors.greenSoft
                                : Colors.white,
                            borderColor: filled
                                ? OceanicColors.greenBorder
                                : OceanicColors.border,
                            padding: const EdgeInsets.all(14),
                            onTap: () => context.push('/tangki/${tank.number}'),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  mainAxisAlignment:
                                      MainAxisAlignment.spaceBetween,
                                  children: [
                                    Text(
                                      'Tangki ${tank.number}',
                                      style: const TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                    OceanicPill(
                                      label: filled ? 'Terisi' : 'Kosong',
                                      backgroundColor: filled
                                          ? OceanicColors.greenBg
                                          : const Color(0xFFF1F5F9),
                                      foregroundColor: filled
                                          ? OceanicColors.greenDark
                                          : OceanicColors.textSecondary,
                                      fontSize: 9.5,
                                      padding: const EdgeInsets.symmetric(
                                        horizontal: 8,
                                        vertical: 3,
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 10),
                                Center(
                                  child: _MiniTankGraphic(
                                    code: tank.code,
                                    ratio: tank.fillRatio,
                                    filled: filled,
                                  ),
                                ),
                                const Spacer(),
                                Text(
                                  filled
                                      ? '${tank.netKg} kg · ${tank.primarySpecies}'
                                      : 'Kosong',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                    color: filled
                                        ? OceanicColors.textPrimary
                                        : OceanicColors.textSecondary,
                                  ),
                                ),
                                Text(
                                  filled
                                      ? FormatHelper.rupiah(tank.totalAssetRp)
                                      : 'Maks. ${tank.capacityKg} kg',
                                  style: TextStyle(
                                    fontSize: 10.5,
                                    color: filled
                                        ? OceanicColors.greenDark
                                        : OceanicColors.textMuted,
                                    fontWeight: filled
                                        ? FontWeight.w600
                                        : FontWeight.w400,
                                  ),
                                ),
                              ],
                            ),
                          );
                        },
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

class _TankSummaryMini extends StatelessWidget {
  const _TankSummaryMini(this.value, this.label);

  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: OceanicCard(
        padding: const EdgeInsets.symmetric(vertical: 11, horizontal: 8),
        radius: 14,
        child: Column(
          children: [
            Text(
              value,
              style: const TextStyle(
                fontSize: 13.5,
                fontWeight: FontWeight.w700,
                color: OceanicColors.navy,
              ),
            ),
            Text(
              label,
              style: const TextStyle(
                fontSize: 10,
                color: OceanicColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MiniTankGraphic extends StatelessWidget {
  const _MiniTankGraphic({
    required this.code,
    required this.ratio,
    required this.filled,
  });

  final String code;
  final double ratio;
  final bool filled;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Container(
          width: 30,
          height: 6,
          decoration: BoxDecoration(
            color: filled ? OceanicColors.green : OceanicColors.textLight,
            borderRadius: BorderRadius.circular(3),
          ),
        ),
        Container(
          width: 72,
          height: 52,
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(11),
            border: Border.all(
              color: filled
                  ? OceanicColors.greenBorder
                  : OceanicColors.borderStrong,
              width: 1.4,
            ),
          ),
          clipBehavior: Clip.antiAlias,
          child: Stack(
            alignment: Alignment.center,
            children: [
              if (filled)
                Align(
                  alignment: Alignment.bottomCenter,
                  child: FractionallySizedBox(
                    heightFactor: ratio.clamp(0.2, 0.9),
                    widthFactor: 1,
                    child: Container(
                      color: OceanicColors.green.withValues(alpha: 0.22),
                    ),
                  ),
                ),
              Text(
                code,
                style: TextStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                  color: filled
                      ? OceanicColors.greenDark
                      : OceanicColors.textLight,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
