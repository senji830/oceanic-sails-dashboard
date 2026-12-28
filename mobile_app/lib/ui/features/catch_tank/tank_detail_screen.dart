import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/oceanic_illustrations.dart';
import '../../core/theme.dart';

class TankDetailScreen extends StatelessWidget {
  const TankDetailScreen({super.key, required this.tankNumber});

  final int tankNumber;

  void _showAssetSheet(BuildContext context, TankRecord tank) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(22, 14, 22, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: OceanicColors.borderStrong,
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
            ),
            const SizedBox(height: 14),
            Text(
              'Estimasi Aset · Tangki #0${tank.number}',
              style: const TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w800,
                color: OceanicColors.navy,
              ),
            ),
            const SizedBox(height: 10),
            InfoKeyValueRow(
              label: 'Total Aset Ikan',
              value: FormatHelper.rupiah(tank.totalAssetRp),
              valueColor: OceanicColors.greenDark,
            ),
            InfoKeyValueRow(
              label: 'Grade Kualitas',
              value: tank.grade,
            ),
            InfoKeyValueRow(
              label: 'Alat Tangkap',
              value: tank.gear,
            ),
            InfoKeyValueRow(
              label: 'Koordinat',
              value: tank.coordinates,
            ),
            InfoKeyValueRow(
              label: 'Dicatat Oleh',
              value: tank.recordedBy,
              showDivider: false,
            ),
            const SizedBox(height: 14),
            OceanicPrimaryButton(
              label: 'Tutup',
              height: 44,
              onPressed: () => Navigator.of(ctx).pop(),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final tank = store.tankByNumber(tankNumber);
    final isDemoTank4 = tank.number == 4;

    final pct = isDemoTank4 ? 40 : (tank.fillRatio * 100).round().clamp(0, 100);
    final capacityKg = isDemoTank4 ? 100 : tank.capacityKg;
    final fishKg = isDemoTank4 ? 25 : tank.netKg;
    final iceKg = isDemoTank4 ? 10 : tank.iceKg;
    final waterL = isDemoTank4 ? 5 : tank.waterKg;
    final totalKg = fishKg + iceKg + waterL;
    final tempLabel = isDemoTank4 ? '2°C' : '${FormatHelper.decimalComma(tank.tempC)}°C';

    final safeTotal = totalKg == 0 ? 1 : totalKg;
    final fishPct = ((fishKg / safeTotal) * 100).round();
    final icePct = ((iceKg / safeTotal) * 100).round();
    final waterPct = (100 - fishPct - icePct).clamp(0, 100);

    final fishItems = isDemoTank4
        ? const [
            (name: 'Cakalang', meta: '16 kg · Kesegaran 92'),
            (name: 'Tongkol', meta: '9 kg · Kesegaran 88'),
          ]
        : tank.lines
            .map(
              (l) => (
                name: l.species,
                meta: '${l.weightKg} kg · ${FormatHelper.rupiah(l.pricePerKg)}/kg',
              ),
            )
            .toList();

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              // Header: Back circle, Detail Tangki / KM Samudra Jaya · Hari ke-2, More circle right.
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
                child: Row(
                  children: [
                    GestureDetector(
                      onTap: () => context.canPop()
                          ? context.pop()
                          : context.go('/beranda'),
                      child: Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: Colors.white,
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
                    const Expanded(
                      child: Column(
                        children: [
                          Text(
                            'Detail Tangki',
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                              color: OceanicColors.navy,
                            ),
                          ),
                          Text(
                            'KM Samudra Jaya · Hari ke-2',
                            style: TextStyle(
                              fontSize: 11,
                              color: OceanicColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    GestureDetector(
                      onTap: () => _showAssetSheet(context, tank),
                      child: Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          shape: BoxShape.circle,
                          border: Border.all(color: OceanicColors.border),
                          boxShadow: OceanicShadows.soft,
                        ),
                        child: const Icon(
                          Icons.more_horiz_rounded,
                          color: OceanicColors.navy,
                          size: 22,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Blue Hero Card with TankCutawayGraphic (Image 4).
                      ClipRRect(
                        borderRadius: BorderRadius.circular(24),
                        child: Container(
                          width: double.infinity,
                          decoration: BoxDecoration(
                            gradient: OceanicGradients.heroBlue,
                            boxShadow: OceanicShadows.button,
                          ),
                          child: Stack(
                            children: [
                              const Positioned.fill(
                                child: WaveBannerBackdrop(opacity: 0.12),
                              ),
                              Padding(
                                padding: const EdgeInsets.fromLTRB(18, 18, 16, 18),
                                child: Row(
                                  crossAxisAlignment: CrossAxisAlignment.center,
                                  children: [
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 10,
                                              vertical: 4,
                                            ),
                                            decoration: BoxDecoration(
                                              color: Colors.white
                                                  .withValues(alpha: 0.16),
                                              borderRadius:
                                                  BorderRadius.circular(99),
                                            ),
                                            child: Text(
                                              'TANGKI ${tank.number} · ${tank.isFilled || isDemoTank4 ? "AKTIF" : "KOSONG"}',
                                              style: const TextStyle(
                                                color: Color(0xFFDCEBFF),
                                                fontSize: 9.2,
                                                fontWeight: FontWeight.w700,
                                                letterSpacing: 0.4,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(height: 10),
                                          Text(
                                            '$pct%',
                                            style: const TextStyle(
                                              color: Colors.white,
                                              fontSize: 44,
                                              fontWeight: FontWeight.w800,
                                              height: 1.0,
                                            ),
                                          ),
                                          const SizedBox(height: 4),
                                          Text(
                                            '$totalKg kg terisi dari $capacityKg kg kapasitas',
                                            maxLines: 2,
                                            style: const TextStyle(
                                              color: Color(0xFFDBEAFE),
                                              fontSize: 10.6,
                                            ),
                                          ),
                                          const SizedBox(height: 14),
                                          _HeroDotRow(
                                            dotColor: const Color(0xFF7DD3FC),
                                            label: 'Ikan segar',
                                            value: '$fishKg kg',
                                          ),
                                          _HeroDotRow(
                                            dotColor: const Color(0xFFEFF6FF),
                                            label: 'Es balok',
                                            value: '$iceKg kg',
                                          ),
                                          _HeroDotRow(
                                            dotColor: const Color(0xFF60A5FA),
                                            label: 'Air',
                                            value: '$waterL L',
                                          ),
                                          _HeroDotRow(
                                            dotColor: const Color(0xFFFBBF24),
                                            label: 'Suhu',
                                            value: tempLabel,
                                            showDivider: false,
                                          ),
                                        ],
                                      ),
                                    ),
                                    const SizedBox(width: 10),
                                    TankCutawayGraphic(
                                      fillRatio: pct / 100.0,
                                      capacityLabel: 'Kapasitas $capacityKg kg',
                                      width: 130,
                                      height: 196,
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 16),

                      // Komposisi Muatan stacked bar card.
                      OceanicCard(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                const Expanded(
                                  child: Text(
                                    'Komposisi Muatan',
                                    style: TextStyle(
                                      fontSize: 14.5,
                                      fontWeight: FontWeight.w800,
                                      color: OceanicColors.textDark,
                                    ),
                                  ),
                                ),
                                Text(
                                  'Total $totalKg kg',
                                  style: const TextStyle(
                                    fontSize: 11.5,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(99),
                              child: SizedBox(
                                height: 12,
                                child: Row(
                                  children: [
                                    if (fishPct > 0)
                                      Expanded(
                                        flex: fishPct,
                                        child: Container(
                                          color: const Color(0xFF1D4ED8),
                                        ),
                                      ),
                                    if (icePct > 0)
                                      Expanded(
                                        flex: icePct,
                                        child: Container(
                                          color: const Color(0xFF7DD3FC),
                                        ),
                                      ),
                                    if (waterPct > 0)
                                      Expanded(
                                        flex: waterPct,
                                        child: Container(
                                          color: const Color(0xFFDBEAFE),
                                        ),
                                      ),
                                  ],
                                ),
                              ),
                            ),
                            const SizedBox(height: 14),
                            _LegendRow(
                              color: const Color(0xFF1D4ED8),
                              label: 'Ikan segar',
                              value: '$fishKg kg · $fishPct%',
                            ),
                            const SizedBox(height: 10),
                            _LegendRow(
                              color: const Color(0xFF7DD3FC),
                              label: 'Es balok',
                              value: '$iceKg kg · $icePct%',
                            ),
                            const SizedBox(height: 10),
                            _LegendRow(
                              color: const Color(0xFF38BDF8),
                              label: 'Air pendingin',
                              value: '$waterL L · $waterPct%',
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Jenis Ikan dalam Tangki card.
                      OceanicCard(
                        padding: const EdgeInsets.all(16),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                const Expanded(
                                  child: Text(
                                    'Jenis Ikan dalam Tangki',
                                    style: TextStyle(
                                      fontSize: 14.5,
                                      fontWeight: FontWeight.w800,
                                      color: OceanicColors.textDark,
                                    ),
                                  ),
                                ),
                                Text(
                                  '${fishItems.length} jenis',
                                  style: const TextStyle(
                                    fontSize: 11.5,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 10),
                            if (fishItems.isEmpty)
                              const Padding(
                                padding: EdgeInsets.symmetric(vertical: 8),
                                child: Text(
                                  'Belum ada ikan tersimpan pada tangki ini.',
                                  style: TextStyle(
                                    fontSize: 12,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              )
                            else
                              ...List.generate(fishItems.length, (i) {
                                final item = fishItems[i];
                                return Column(
                                  children: [
                                    Padding(
                                      padding: const EdgeInsets.symmetric(
                                        vertical: 8,
                                      ),
                                      child: Row(
                                        children: [
                                          Container(
                                            width: 40,
                                            height: 40,
                                            decoration: const BoxDecoration(
                                              color: Color(0xFFEAF2FE),
                                              shape: BoxShape.circle,
                                            ),
                                            child: const Icon(
                                              Icons.set_meal_rounded,
                                              size: 20,
                                              color: Color(0xFF7CB5F9),
                                            ),
                                          ),
                                          const SizedBox(width: 12),
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment:
                                                  CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  item.name,
                                                  style: const TextStyle(
                                                    fontSize: 13.5,
                                                    fontWeight: FontWeight.w800,
                                                    color: OceanicColors.textDark,
                                                  ),
                                                ),
                                                Text(
                                                  item.meta,
                                                  style: const TextStyle(
                                                    fontSize: 11,
                                                    color: OceanicColors
                                                        .textSecondary,
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),
                                          Container(
                                            padding: const EdgeInsets.symmetric(
                                              horizontal: 14,
                                              vertical: 6,
                                            ),
                                            decoration: BoxDecoration(
                                              color: OceanicColors.greenSoft,
                                              borderRadius:
                                                  BorderRadius.circular(99),
                                              border: Border.all(
                                                color: OceanicColors.greenBorder,
                                              ),
                                            ),
                                            child: const Text(
                                              'Segar',
                                              style: TextStyle(
                                                fontSize: 10.6,
                                                fontWeight: FontWeight.w700,
                                                color: OceanicColors.greenDark,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    if (i < fishItems.length - 1)
                                      const Divider(
                                        height: 1,
                                        color: OceanicColors.divider,
                                      ),
                                  ],
                                );
                              }),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              // Bottom action buttons: Pindai | + Tambah Muatan.
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 16),
                child: Row(
                  children: [
                    Expanded(
                      flex: 9,
                      child: OceanicSecondaryButton(
                        label: 'Pindai',
                        icon: Icons.camera_alt_outlined,
                        height: 48,
                        onPressed: () {
                          store.catchDraft.tankNumber = tank.number;
                          context.push('/tangkapan-kru/foto-ai');
                        },
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      flex: 14,
                      child: OceanicPrimaryButton(
                        label: 'Tambah Muatan',
                        icon: Icons.add_rounded,
                        color: OceanicColors.primary,
                        height: 48,
                        onPressed: () {
                          store.catchDraft.tankNumber = tank.number;
                          context.push('/tangkapan-kru/input');
                        },
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _HeroDotRow extends StatelessWidget {
  const _HeroDotRow({
    required this.dotColor,
    required this.label,
    required this.value,
    this.showDivider = true,
  });

  final Color dotColor;
  final String label;
  final String value;
  final bool showDivider;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 5),
          child: Row(
            children: [
              Container(
                width: 8,
                height: 8,
                decoration: BoxDecoration(
                  color: dotColor,
                  shape: BoxShape.circle,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  label,
                  style: const TextStyle(
                    color: Color(0xFFDBEAFE),
                    fontSize: 11,
                  ),
                ),
              ),
              Text(
                value,
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 12.2,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ],
          ),
        ),
        if (showDivider)
          Divider(
            height: 1,
            color: Colors.white.withValues(alpha: 0.16),
          ),
      ],
    );
  }
}

class _LegendRow extends StatelessWidget {
  const _LegendRow({
    required this.color,
    required this.label,
    required this.value,
  });

  final Color color;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Container(
          width: 9,
          height: 9,
          decoration: BoxDecoration(color: color, shape: BoxShape.circle),
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            label,
            style: const TextStyle(
              fontSize: 12.2,
              color: OceanicColors.textBody,
            ),
          ),
        ),
        Text(
          value,
          style: const TextStyle(
            fontSize: 12.2,
            fontWeight: FontWeight.w800,
            color: OceanicColors.navy,
          ),
        ),
      ],
    );
  }
}
