import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../data/seed_data.dart';
import '../../core/app_widgets.dart';
import '../../core/oceanic_illustrations.dart';
import '../../core/theme.dart';

/// Kru main tab screen: Tangkapan (Image 14).
class KruCatchOverviewScreen extends StatelessWidget {
  const KruCatchOverviewScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final tanks = store.tanks;

    return MaritimePageBg(
      child: SafeArea(
        bottom: false,
        child: Column(
          children: [
            const Padding(
              padding: EdgeInsets.fromLTRB(20, 12, 20, 8),
              child: Align(
                alignment: Alignment.centerLeft,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Tangkapan',
                      style: TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w800,
                        color: OceanicColors.navy,
                        height: 1.15,
                      ),
                    ),
                    SizedBox(height: 2),
                    Text(
                      'KM Samudra Jaya · Hari ke-2',
                      style: TextStyle(
                        fontSize: 12,
                        color: OceanicColors.textSecondary,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 6, 20, 102),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Blue Hero Card with smooth white area line chart.
                    ClipRRect(
                      borderRadius: BorderRadius.circular(22),
                      child: Container(
                        width: double.infinity,
                        decoration: BoxDecoration(
                          gradient: OceanicGradients.heroBlue,
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Stack(
                          children: [
                            const Positioned.fill(
                              child: WaveBannerBackdrop(opacity: 0.14),
                            ),
                            Padding(
                              padding: const EdgeInsets.fromLTRB(18, 16, 18, 14),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    crossAxisAlignment: CrossAxisAlignment.end,
                                    children: [
                                      Expanded(
                                        flex: 11,
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            const Text(
                                              'TANGKAPAN SAYA',
                                              style: TextStyle(
                                                color: Color(0xFFCFE0FF),
                                                fontSize: 9.8,
                                                fontWeight: FontWeight.w700,
                                                letterSpacing: 0.5,
                                              ),
                                            ),
                                            const SizedBox(height: 4),
                                            const FittedBox(
                                              fit: BoxFit.scaleDown,
                                              alignment: Alignment.centerLeft,
                                              child: Row(
                                                crossAxisAlignment:
                                                    CrossAxisAlignment.baseline,
                                                textBaseline:
                                                    TextBaseline.alphabetic,
                                                children: [
                                                  Text(
                                                    '128',
                                                    style: TextStyle(
                                                      color: Colors.white,
                                                      fontSize: 36,
                                                      fontWeight: FontWeight.w800,
                                                      height: 1.0,
                                                    ),
                                                  ),
                                                  SizedBox(width: 4),
                                                  Text(
                                                    'kg',
                                                    style: TextStyle(
                                                      color: Color(0xFFDCEBFF),
                                                      fontSize: 15,
                                                      fontWeight: FontWeight.w600,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                            const SizedBox(height: 8),
                                            Container(
                                              padding:
                                                  const EdgeInsets.symmetric(
                                                horizontal: 9,
                                                vertical: 4,
                                              ),
                                              decoration: BoxDecoration(
                                                color: Colors.white
                                                    .withValues(alpha: 0.18),
                                                borderRadius:
                                                    BorderRadius.circular(99),
                                              ),
                                              child: const Text(
                                                '▲ 24 kg hari ini',
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                                style: TextStyle(
                                                  color: Colors.white,
                                                  fontSize: 10,
                                                  fontWeight: FontWeight.w700,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                      const SizedBox(width: 10),
                                      Expanded(
                                        flex: 11,
                                        child: SmoothAreaLineChart(
                                          values: const [
                                            0.20,
                                            0.32,
                                            0.28,
                                            0.54,
                                            0.64,
                                            0.82,
                                          ],
                                          highlightIndex: 5,
                                          highlightRingColor:
                                              Colors.white.withValues(alpha: 0.30),
                                          height: 76,
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 12),
                                  Divider(
                                    height: 1,
                                    color: Colors.white.withValues(alpha: 0.22),
                                  ),
                                  const SizedBox(height: 10),
                                  Row(
                                    children: [
                                      const _CatchHeroStat('5', 'Tangkapan'),
                                      _vWhiteHairline(),
                                      const _CatchHeroStat('25,6 kg', 'Rata-rata'),
                                      _vWhiteHairline(),
                                      const _CatchHeroStat('42,5 kg', 'Terberat'),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 18),

                    // Muatan Kapal header + 4 horizontal liquid-wave tank cards.
                    const Row(
                      children: [
                        Expanded(
                          child: Text(
                            'Muatan Kapal',
                            style: TextStyle(
                              fontSize: 14.5,
                              fontWeight: FontWeight.w800,
                              color: OceanicColors.textDark,
                            ),
                          ),
                        ),
                        Text(
                          '128 / 600 kg',
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w700,
                            color: OceanicColors.primary,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    SizedBox(
                      height: 138,
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        children: const [
                          _LiquidTankCard(
                            label: 'Tangki 1',
                            kgLabel: '45 kg',
                            fillRatio: 0.52,
                          ),
                          SizedBox(width: 9),
                          _LiquidTankCard(
                            label: 'Tangki 2',
                            kgLabel: '28 kg',
                            fillRatio: 0.34,
                          ),
                          SizedBox(width: 9),
                          _LiquidTankCard(
                            label: 'Tangki 3',
                            kgLabel: '15 kg',
                            fillRatio: 0.20,
                          ),
                          SizedBox(width: 9),
                          _LiquidTankCard(
                            label: 'Tangki 4',
                            kgLabel: '40 kg',
                            fillRatio: 0.44,
                            active: true,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),

                    // Riwayat Pelayaran Ini.
                    SectionHeader(
                      title: 'Riwayat Pelayaran Ini',
                      actionLabel: 'Lihat semua',
                      onAction: () => store.selectMainTab(4),
                    ),
                    const SizedBox(height: 10),
                    OceanicCard(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 6,
                      ),
                      child: Column(
                        children: [
                          _CatchHistoryRow(
                            species: 'Cakalang',
                            meta: '42,5 kg · Tangki 4',
                            status: 'Pending',
                            time: '14.32',
                            pending: true,
                            onTap: () => context.push('/tangkapan-kru/hasil-ai'),
                          ),
                          const Divider(height: 1, color: OceanicColors.divider),
                          _CatchHistoryRow(
                            species: 'Tongkol',
                            meta: '31,0 kg · Tangki 3',
                            status: 'Terkirim',
                            time: '11.05',
                            pending: false,
                            onTap: () => context.push('/tangki/${tanks.first.number}'),
                          ),
                          const Divider(height: 1, color: OceanicColors.divider),
                          _CatchHistoryRow(
                            species: 'Cakalang',
                            meta: '27,5 kg · Tangki 2',
                            status: 'Terkirim',
                            time: '08.40',
                            pending: false,
                            onTap: () => context.push('/tangki/2'),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),

                    // Navy pill + Tambah Tangkapan button with left white circle +.
                    Container(
                      width: double.infinity,
                      height: 54,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(27),
                        boxShadow: OceanicShadows.button,
                      ),
                      child: ElevatedButton(
                        onPressed: () => context.push('/tangkapan-kru'),
                        style: ElevatedButton.styleFrom(
                          backgroundColor: OceanicColors.navy,
                          foregroundColor: Colors.white,
                          elevation: 0,
                          padding: const EdgeInsets.symmetric(horizontal: 14),
                          shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(27),
                          ),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 34,
                              height: 34,
                              decoration: const BoxDecoration(
                                color: Colors.white,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.add_rounded,
                                color: OceanicColors.navy,
                                size: 22,
                              ),
                            ),
                            const Expanded(
                              child: Text(
                                'Tambah Tangkapan',
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: 14.5,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ),
                            const SizedBox(width: 34),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _vWhiteHairline() {
    return Container(
      width: 1,
      height: 26,
      color: Colors.white.withValues(alpha: 0.24),
    );
  }
}

class _CatchHeroStat extends StatelessWidget {
  const _CatchHeroStat(this.value, this.label);

  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        children: [
          Text(
            value,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 13.8,
              fontWeight: FontWeight.w800,
            ),
          ),
          Text(
            label,
            style: const TextStyle(
              color: Color(0xFFDBEAFE),
              fontSize: 9.8,
            ),
          ),
        ],
      ),
    );
  }
}

class _LiquidTankCard extends StatelessWidget {
  const _LiquidTankCard({
    required this.label,
    required this.kgLabel,
    required this.fillRatio,
    this.active = false,
  });

  final String label;
  final String kgLabel;
  final double fillRatio;
  final bool active;

  @override
  Widget build(BuildContext context) {
    return Stack(
      clipBehavior: Clip.none,
      alignment: Alignment.topCenter,
      children: [
        Container(
          width: 82,
          margin: const EdgeInsets.only(top: 8),
          padding: const EdgeInsets.fromLTRB(8, 12, 8, 10),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(
              color: active ? OceanicColors.primary : OceanicColors.border,
              width: active ? 2.0 : 1.0,
            ),
            boxShadow: OceanicShadows.soft,
          ),
          child: Column(
            children: [
              Expanded(
                child: LiquidTankIcon(
                  fillRatio: fillRatio,
                  width: 52,
                  height: 62,
                  borderRadius: 12,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 10.6,
                  fontWeight: FontWeight.w800,
                  color: OceanicColors.textDark,
                ),
              ),
              Text(
                kgLabel,
                style: const TextStyle(
                  fontSize: 10.2,
                  fontWeight: FontWeight.w700,
                  color: OceanicColors.primary,
                ),
              ),
            ],
          ),
        ),
        if (active)
          Positioned(
            top: 0,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
              decoration: BoxDecoration(
                color: OceanicColors.primary,
                borderRadius: BorderRadius.circular(99),
              ),
              child: const Text(
                'AKTIF',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 8.2,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.4,
                ),
              ),
            ),
          ),
      ],
    );
  }
}

class _CatchHistoryRow extends StatelessWidget {
  const _CatchHistoryRow({
    required this.species,
    required this.meta,
    required this.status,
    required this.time,
    required this.pending,
    required this.onTap,
  });

  final String species;
  final String meta;
  final String status;
  final String time;
  final bool pending;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 10),
        child: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: const BoxDecoration(
                color: Color(0xFFEAF2FE),
                shape: BoxShape.circle,
              ),
              child: const Icon(
                Icons.set_meal_rounded,
                color: OceanicColors.primary,
                size: 20,
              ),
            ),
            const SizedBox(width: 11),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    species,
                    style: const TextStyle(
                      fontSize: 13.2,
                      fontWeight: FontWeight.w800,
                      color: OceanicColors.textDark,
                    ),
                  ),
                  Text(
                    meta,
                    style: const TextStyle(
                      fontSize: 11,
                      color: OceanicColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                OceanicPill(
                  label: status,
                  backgroundColor:
                      pending ? OceanicColors.amberBg : OceanicColors.greenBg,
                  foregroundColor:
                      pending ? OceanicColors.amberDark : OceanicColors.greenDark,
                  fontSize: 9.8,
                ),
                const SizedBox(height: 3),
                Text(
                  time,
                  style: const TextStyle(
                    fontSize: 10,
                    color: OceanicColors.textLight,
                    fontWeight: FontWeight.w500,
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

/// 19-tangkapan-pilih-tangki -> Updated to Figma Image 15 `Tangkapan Baru`.
class KruSelectTankScreen extends StatefulWidget {
  const KruSelectTankScreen({super.key});

  @override
  State<KruSelectTankScreen> createState() => _KruSelectTankScreenState();
}

class _KruSelectTankScreenState extends State<KruSelectTankScreen> {
  int _selectedTank = 4;

  void _pickTankSheet(BuildContext context) {
    final store = AppScope.of(context);
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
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
            const Text(
              'Pilih Tangki Penyimpanan',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w800,
                color: OceanicColors.navy,
              ),
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 10,
              runSpacing: 10,
              children: store.tanks.map((tank) {
                final selected = _selectedTank == tank.number;
                return GestureDetector(
                  onTap: () {
                    setState(() => _selectedTank = tank.number);
                    Navigator.of(ctx).pop();
                  },
                  child: Container(
                    width: (MediaQuery.sizeOf(context).width - 60) / 3,
                    padding: const EdgeInsets.symmetric(vertical: 12),
                    decoration: BoxDecoration(
                      color: selected
                          ? OceanicColors.blueSurface
                          : const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: selected
                            ? OceanicColors.primary
                            : OceanicColors.border,
                        width: selected ? 2 : 1,
                      ),
                    ),
                    child: Column(
                      children: [
                        Text(
                          'Tangki ${tank.number}',
                          style: const TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w800,
                            color: OceanicColors.navy,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          tank.isFilled ? '${tank.netKg} kg' : 'Kosong',
                          style: const TextStyle(
                            fontSize: 10.5,
                            color: OceanicColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 10),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    GestureDetector(
                      onTap: () => context.canPop()
                          ? context.pop()
                          : context.go('/beranda'),
                      child: Container(
                        width: 38,
                        height: 38,
                        margin: const EdgeInsets.only(right: 10, top: 2),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          shape: BoxShape.circle,
                          border: Border.all(color: OceanicColors.border),
                          boxShadow: OceanicShadows.soft,
                        ),
                        child: const Icon(
                          Icons.chevron_left_rounded,
                          color: OceanicColors.navy,
                          size: 22,
                        ),
                      ),
                    ),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'Tangkapan Baru',
                            style: TextStyle(
                              fontSize: 20,
                              fontWeight: FontWeight.w800,
                              color: OceanicColors.navy,
                              height: 1.15,
                            ),
                          ),
                          SizedBox(height: 2),
                          Text(
                            'Catat hasil tangkapan pelayaran ini',
                            style: TextStyle(
                              fontSize: 11.2,
                              color: OceanicColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const OceanicPill(
                      label: 'Hari ke-2',
                      backgroundColor: OceanicColors.greenBg,
                      foregroundColor: OceanicColors.greenDark,
                      dotColor: OceanicColors.green,
                    ),
                  ],
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Blue ticket banner with side semicircle notches & dashed divider.
                      const _ActiveVoyageTicketBanner(),
                      const SizedBox(height: 16),

                      // Two side-by-side locked Lokasi & Waktu cards.
                      const Row(
                        children: [
                          Expanded(
                            child: _LockedMetaCard(
                              icon: Icons.location_on_outlined,
                              label: 'Lokasi',
                              value: 'Zona A',
                              subtitle: '8,7612° S · 108,9921° E',
                            ),
                          ),
                          SizedBox(width: 10),
                          Expanded(
                            child: _LockedMetaCard(
                              icon: Icons.schedule_rounded,
                              label: 'Waktu',
                              value: '14.32',
                              subtitle: '6 Des · otomatis',
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),

                      // Tangki section header + auto-selected card with Ganti pill.
                      const Row(
                        children: [
                          Expanded(
                            child: Text(
                              'Tangki',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w800,
                                color: OceanicColors.textDark,
                              ),
                            ),
                          ),
                          Text(
                            'Tempat ikan disimpan',
                            style: TextStyle(
                              fontSize: 11,
                              color: OceanicColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 10),
                      OceanicCard(
                        padding: const EdgeInsets.all(14),
                        child: Row(
                          children: [
                            const LiquidTankIcon(
                              fillRatio: 0.44,
                              width: 44,
                              height: 54,
                              borderRadius: 10,
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'Dipilih otomatis',
                                    style: TextStyle(
                                      fontSize: 10.2,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.primary,
                                    ),
                                  ),
                                  Text(
                                    'Tangki $_selectedTank',
                                    style: const TextStyle(
                                      fontSize: 15.5,
                                      fontWeight: FontWeight.w800,
                                      color: OceanicColors.navy,
                                    ),
                                  ),
                                  const Text(
                                    '40% terisi · muat sekitar 60 kg lagi',
                                    style: TextStyle(
                                      fontSize: 10.6,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            GestureDetector(
                              onTap: () => _pickTankSheet(context),
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 14,
                                  vertical: 7,
                                ),
                                decoration: BoxDecoration(
                                  color: OceanicColors.blueSoft,
                                  borderRadius: BorderRadius.circular(99),
                                ),
                                child: const Text(
                                  'Ganti',
                                  style: TextStyle(
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w700,
                                    color: OceanicColors.primary,
                                  ),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 22),

                      OceanicPrimaryButton(
                        label: 'Pindai Ikan',
                        icon: Icons.camera_alt_outlined,
                        height: 52,
                        onPressed: () {
                          store.catchDraft.tankNumber = _selectedTank;
                          context.push('/tangkapan-kru/foto-ai');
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

class _ActiveVoyageTicketBanner extends StatelessWidget {
  const _ActiveVoyageTicketBanner();

  @override
  Widget build(BuildContext context) {
    return Stack(
      alignment: Alignment.center,
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(22),
          child: Container(
            width: double.infinity,
            decoration: BoxDecoration(
              gradient: OceanicGradients.heroBlue,
              boxShadow: OceanicShadows.button,
            ),
            child: Stack(
              children: [
                const Positioned.fill(child: WaveBannerBackdrop(opacity: 0.14)),
                Padding(
                  padding: const EdgeInsets.fromLTRB(18, 16, 18, 16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'PELAYARAN AKTIF',
                                  style: TextStyle(
                                    color: Color(0xFFCFE0FF),
                                    fontSize: 9.8,
                                    fontWeight: FontWeight.w700,
                                    letterSpacing: 0.6,
                                  ),
                                ),
                                SizedBox(height: 6),
                                Text(
                                  'KM Samudra Jaya',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 19,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                                SizedBox(height: 2),
                                Text(
                                  'Cilacap > Zona A',
                                  style: TextStyle(
                                    color: Color(0xFFDBEAFE),
                                    fontSize: 12,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          TrawlerBannerGraphic(width: 108, height: 64),
                        ],
                      ),
                      const SizedBox(height: 14),
                      // Dashed ticket divider line.
                      LayoutBuilder(
                        builder: (ctx, c) => Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: List.generate(
                            (c.maxWidth / 10).floor(),
                            (_) => Container(
                              width: 5,
                              height: 1.4,
                              color: Colors.white.withValues(alpha: 0.34),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      const Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Berangkat',
                                  style: TextStyle(
                                    color: Color(0xFFCFE0FF),
                                    fontSize: 9.6,
                                  ),
                                ),
                                Text(
                                  '5 Des · 05.30',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 12.2,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Hari',
                                  style: TextStyle(
                                    color: Color(0xFFCFE0FF),
                                    fontSize: 9.6,
                                  ),
                                ),
                                Text(
                                  'ke-2',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 12.2,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Kru',
                                  style: TextStyle(
                                    color: Color(0xFFCFE0FF),
                                    fontSize: 9.6,
                                  ),
                                ),
                                Text(
                                  '6 orang',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 12.2,
                                    fontWeight: FontWeight.w800,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        // Left & right ticket cutout semicircles.
        Positioned(
          left: -10,
          bottom: 54,
          child: Container(
            width: 20,
            height: 20,
            decoration: const BoxDecoration(
              color: Color(0xFFF7F9FC),
              shape: BoxShape.circle,
            ),
          ),
        ),
        Positioned(
          right: -10,
          bottom: 54,
          child: Container(
            width: 20,
            height: 20,
            decoration: const BoxDecoration(
              color: Color(0xFFF7F9FC),
              shape: BoxShape.circle,
            ),
          ),
        ),
      ],
    );
  }
}

class _LockedMetaCard extends StatelessWidget {
  const _LockedMetaCard({
    required this.icon,
    required this.label,
    required this.value,
    required this.subtitle,
  });

  final IconData icon;
  final String label;
  final String value;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return OceanicCard(
      padding: const EdgeInsets.all(13),
      radius: 16,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                width: 30,
                height: 30,
                decoration: const BoxDecoration(
                  color: Color(0xFFEAF2FE),
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, size: 15, color: OceanicColors.navy),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      label,
                      style: const TextStyle(
                        fontSize: 10,
                        color: OceanicColors.textSecondary,
                      ),
                    ),
                    Text(
                      value,
                      style: const TextStyle(
                        fontSize: 13.5,
                        fontWeight: FontWeight.w800,
                        color: OceanicColors.navy,
                      ),
                    ),
                  ],
                ),
              ),
              const Icon(
                Icons.lock_outline_rounded,
                size: 14,
                color: OceanicColors.textLight,
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            subtitle,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 9.8,
              color: OceanicColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}

/// 20-tangkapan-input (Langkah 1 dari 3) - retained for direct route.
class KruCatchInputScreen extends StatefulWidget {
  const KruCatchInputScreen({super.key});

  @override
  State<KruCatchInputScreen> createState() => _KruCatchInputScreenState();
}

class _KruCatchInputScreenState extends State<KruCatchInputScreen> {
  final _speciesCtrl = TextEditingController(text: 'Cakalang');
  final _weightCtrl = TextEditingController(text: '12');
  String _selectedChip = 'Cakalang';

  @override
  void dispose() {
    _speciesCtrl.dispose();
    _weightCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final tankNum = store.catchDraft.tankNumber;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              OceanicHeader(
                title: 'Tangki $tankNum',
                subtitle: 'Input manual jenis dan berat ikan',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Jenis ikan',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            TextField(
                              controller: _speciesCtrl,
                              decoration: const InputDecoration(
                                hintText: 'Cari atau pilih jenis ikan',
                                prefixIcon: Icon(Icons.search_rounded),
                              ),
                            ),
                            const SizedBox(height: 12),
                            Wrap(
                              spacing: 8,
                              runSpacing: 8,
                              children: SeedData.commonSpecies.map((sp) {
                                final active = _selectedChip == sp;
                                return ChoiceChip(
                                  label: Text(sp),
                                  selected: active,
                                  selectedColor: OceanicColors.navy,
                                  backgroundColor: OceanicColors.blueSurface,
                                  labelStyle: TextStyle(
                                    color: active
                                        ? Colors.white
                                        : OceanicColors.navy,
                                    fontWeight: FontWeight.w600,
                                    fontSize: 12,
                                  ),
                                  onSelected: (_) {
                                    setState(() {
                                      _selectedChip = sp;
                                      if (sp != 'Lainnya') {
                                        _speciesCtrl.text = sp;
                                      }
                                    });
                                  },
                                );
                              }).toList(),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Berat (kg)',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            TextField(
                              controller: _weightCtrl,
                              keyboardType: TextInputType.number,
                              style: const TextStyle(
                                fontSize: 22,
                                fontWeight: FontWeight.w800,
                                color: OceanicColors.navy,
                              ),
                              decoration: const InputDecoration(
                                suffixText: 'kg',
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 22),
                      OceanicPrimaryButton(
                        label: 'Lanjut ke Pindai AI',
                        icon: Icons.camera_alt_rounded,
                        onPressed: () {
                          final w = int.tryParse(_weightCtrl.text.trim()) ?? 12;
                          final sp = _speciesCtrl.text.trim().isEmpty
                              ? 'Cakalang'
                              : _speciesCtrl.text.trim();
                          store.catchDraft
                            ..species = sp
                            ..aiDetectedSpecies = sp
                            ..weightKg = w.clamp(1, 300)
                            ..aiConfidence = 98;
                          context.push('/tangkapan-kru/foto-ai');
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

/// 21-tangkapan-foto-ai
class KruAiCameraScreen extends StatefulWidget {
  const KruAiCameraScreen({super.key});

  @override
  State<KruAiCameraScreen> createState() => _KruAiCameraScreenState();
}

class _KruAiCameraScreenState extends State<KruAiCameraScreen> {
  bool _flashOn = false;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    return Scaffold(
      backgroundColor: const Color(0xFF0A1424),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 14, 20, 22),
          child: Column(
            children: [
              Row(
                children: [
                  IconButton(
                    onPressed: () => context.pop(),
                    icon: const Icon(
                      Icons.chevron_left_rounded,
                      color: Colors.white,
                      size: 30,
                    ),
                  ),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          'Pindai Ikan AI',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 15.5,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        Text(
                          'AI Scanner Aktif',
                          style: TextStyle(
                            color: Color(0xFF86EFAC),
                            fontSize: 11.5,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () => setState(() => _flashOn = !_flashOn),
                    icon: Icon(
                      _flashOn
                          ? Icons.flash_on_rounded
                          : Icons.flash_off_rounded,
                      color: _flashOn ? const Color(0xFFFDE047) : Colors.white70,
                      size: 18,
                    ),
                    label: Text(
                      'Flash',
                      style: TextStyle(
                        color: _flashOn ? const Color(0xFFFDE047) : Colors.white,
                        fontSize: 12,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Expanded(
                child: Container(
                  width: double.infinity,
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [Color(0xFF0E2340), Color(0xFF193C6A)],
                    ),
                    borderRadius: BorderRadius.circular(26),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: 0.16),
                    ),
                  ),
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      Positioned(
                        top: 16,
                        child: OceanicPill(
                          label: 'KAMERA · FOKUS OK',
                          backgroundColor: Colors.black.withValues(alpha: 0.45),
                          foregroundColor: const Color(0xFF86EFAC),
                          dotColor: const Color(0xFF4ADE80),
                        ),
                      ),
                      Container(
                        width: 240,
                        height: 220,
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.circular(22),
                          border: Border.all(
                            color: const Color(0xFF60A5FA),
                            width: 2.5,
                          ),
                        ),
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Icon(
                              Icons.set_meal_rounded,
                              size: 86,
                              color: Colors.white.withValues(alpha: 0.72),
                            ),
                            const SizedBox(height: 10),
                            Text(
                              'Tangki ${store.catchDraft.tankNumber} · ${store.catchDraft.species}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.w700,
                                fontSize: 13.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const Positioned(
                        bottom: 22,
                        left: 20,
                        right: 20,
                        child: Column(
                          children: [
                            Text(
                              'Letakkan ikan di dalam bingkai',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            SizedBox(height: 4),
                            Text(
                              'Pastikan cahaya cukup dan ikan terlihat jelas.',
                              textAlign: TextAlign.center,
                              style: TextStyle(
                                color: Colors.white70,
                                fontSize: 11.5,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 22),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  TextButton.icon(
                    onPressed: () {
                      store.catchDraft
                        ..hasPhoto = true
                        ..aiDetectedSpecies = 'Cakalang'
                        ..aiConfidence = 98;
                      context.push('/tangkapan-kru/hasil-ai');
                    },
                    icon: const Icon(
                      Icons.photo_library_outlined,
                      color: Colors.white,
                    ),
                    label: const Text(
                      'Galeri',
                      style: TextStyle(color: Colors.white),
                    ),
                  ),
                  GestureDetector(
                    onTap: () {
                      store.catchDraft
                        ..hasPhoto = true
                        ..aiDetectedSpecies = 'Cakalang'
                        ..aiConfidence = 98;
                      context.push('/tangkapan-kru/hasil-ai');
                    },
                    child: Container(
                      width: 72,
                      height: 72,
                      padding: const EdgeInsets.all(5),
                      decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: Colors.white, width: 3),
                      ),
                      child: Container(
                        decoration: const BoxDecoration(
                          shape: BoxShape.circle,
                          color: Colors.white,
                        ),
                      ),
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () => setState(() {}),
                    icon: const Icon(
                      Icons.cameraswitch_outlined,
                      color: Colors.white,
                    ),
                    label: const Text(
                      'Ganti',
                      style: TextStyle(color: Colors.white),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 22-tangkapan-hasil-ai -> Updated to Figma Images 6 & 7 `Hasil Pindai AI`.
class KruAiResultScreen extends StatefulWidget {
  const KruAiResultScreen({super.key});

  @override
  State<KruAiResultScreen> createState() => _KruAiResultScreenState();
}

class _KruAiResultScreenState extends State<KruAiResultScreen> {
  String? _overrideSpecies;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final draft = store.catchDraft;
    final selectedSpecies = _overrideSpecies ?? 'Cakalang';
    final confidence = draft.aiConfidence >= 95 ? draft.aiConfidence : 98;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              // Header: Back circle, Hasil Pindai AI / subtitle, Share circle right.
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
                child: Row(
                  children: [
                    GestureDetector(
                      onTap: () => context.canPop()
                          ? context.pop()
                          : context.go('/beranda'),
                      child: Container(
                        width: 38,
                        height: 38,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          shape: BoxShape.circle,
                          border: Border.all(color: OceanicColors.border),
                          boxShadow: OceanicShadows.soft,
                        ),
                        child: const Icon(
                          Icons.chevron_left_rounded,
                          color: OceanicColors.navy,
                          size: 22,
                        ),
                      ),
                    ),
                    Expanded(
                      child: Column(
                        children: [
                          const Text(
                            'Hasil Pindai AI',
                            style: TextStyle(
                              fontSize: 17.5,
                              fontWeight: FontWeight.w800,
                              color: OceanicColors.navy,
                            ),
                          ),
                          Text(
                            'Tangki ${draft.tankNumber} · dimasukkan manual 14.32',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: const TextStyle(
                              fontSize: 10.6,
                              color: OceanicColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    GestureDetector(
                      onTap: () => showOceanicSnack(
                        context,
                        'Ringkasan hasil pindai AI siap dibagikan.',
                      ),
                      child: Container(
                        width: 38,
                        height: 38,
                        decoration: BoxDecoration(
                          color: Colors.white,
                          shape: BoxShape.circle,
                          border: Border.all(color: OceanicColors.border),
                          boxShadow: OceanicShadows.soft,
                        ),
                        child: const Icon(
                          Icons.ios_share_rounded,
                          color: OceanicColors.navy,
                          size: 18,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Blue active voyage banner with trawler graphic.
                      ClipRRect(
                        borderRadius: BorderRadius.circular(20),
                        child: Container(
                          width: double.infinity,
                          padding: const EdgeInsets.fromLTRB(16, 14, 14, 14),
                          decoration: BoxDecoration(
                            gradient: OceanicGradients.heroBlue,
                            boxShadow: OceanicShadows.button,
                          ),
                          child: const Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Row(
                                      children: [
                                        Icon(
                                          Icons.circle,
                                          size: 6,
                                          color: Color(0xFF4ADE80),
                                        ),
                                        SizedBox(width: 5),
                                        Text(
                                          'PELAYARAN AKTIF',
                                          style: TextStyle(
                                            color: Color(0xFFCFE0FF),
                                            fontSize: 9.2,
                                            fontWeight: FontWeight.w700,
                                            letterSpacing: 0.5,
                                          ),
                                        ),
                                      ],
                                    ),
                                    SizedBox(height: 5),
                                    Text(
                                      'KM Samudra Jaya',
                                      style: TextStyle(
                                        color: Colors.white,
                                        fontSize: 17.5,
                                        fontWeight: FontWeight.w800,
                                      ),
                                    ),
                                    Text(
                                      'Cilacap > Zona A',
                                      style: TextStyle(
                                        color: Color(0xFFDBEAFE),
                                        fontSize: 11.2,
                                      ),
                                    ),
                                    SizedBox(height: 2),
                                    Text(
                                      '5 Des · 05.30 · Hari ke-2 · Kru 6 orang',
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        color: Color(0xFFBFDBFE),
                                        fontSize: 9.4,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              SizedBox(width: 6),
                              TrawlerBannerGraphic(width: 98, height: 60),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Main white AI Result card.
                      OceanicCard(
                        padding: const EdgeInsets.all(14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const FishScanFrame(
                              lengthLabel: '42 cm',
                              height: 174,
                            ),
                            const SizedBox(height: 14),
                            Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      GestureDetector(
                                        onTap: () => _pickSpeciesSheet(context),
                                        child: Text(
                                          selectedSpecies,
                                          style: const TextStyle(
                                            fontSize: 20,
                                            fontWeight: FontWeight.w800,
                                            color: OceanicColors.navy,
                                          ),
                                        ),
                                      ),
                                      const Text(
                                        'Katsuwonus pelamis',
                                        style: TextStyle(
                                          fontSize: 11.2,
                                          fontStyle: FontStyle.italic,
                                          color: OceanicColors.textSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const OceanicPill(
                                  label: '1 hari di es',
                                  backgroundColor: OceanicColors.blueSoft,
                                  foregroundColor: OceanicColors.primary,
                                  fontSize: 9.8,
                                ),
                                const SizedBox(width: 6),
                                const OceanicPill(
                                  label: 'Segar · A',
                                  backgroundColor: OceanicColors.greenBg,
                                  foregroundColor: OceanicColors.greenDark,
                                  fontSize: 9.8,
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                const Expanded(
                                  child: Text(
                                    'Keyakinan AI',
                                    style: TextStyle(
                                      fontSize: 11.2,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                ),
                                Text(
                                  '$confidence%',
                                  style: const TextStyle(
                                    fontSize: 11.8,
                                    fontWeight: FontWeight.w800,
                                    color: OceanicColors.greenDark,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 5),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(99),
                              child: LinearProgressIndicator(
                                value: confidence / 100,
                                minHeight: 5.5,
                                backgroundColor: const Color(0xFFE2E8F0),
                                valueColor: const AlwaysStoppedAnimation<Color>(
                                  Color(0xFF059669),
                                ),
                              ),
                            ),
                            const SizedBox(height: 14),
                            // 3x2 clean stat grid with hairline dividers.
                            const Row(
                              children: [
                                _AiGridStat('12,4 kg', 'Berat'),
                                _AiVDivider(),
                                _AiGridStat('42 cm', 'Panjang'),
                                _AiVDivider(),
                                _AiGridStat('18 cm', 'Lingkar'),
                              ],
                            ),
                            const Padding(
                              padding: EdgeInsets.symmetric(vertical: 10),
                              child: Divider(
                                height: 1,
                                color: OceanicColors.divider,
                              ),
                            ),
                            const Row(
                              children: [
                                _AiGridStat(
                                  '92',
                                  'Kesegaran',
                                  valueColor: OceanicColors.greenDark,
                                ),
                                _AiVDivider(),
                                _AiGridStat('2,5 thn', 'Umur estimasi'),
                                _AiVDivider(),
                                _AiGridStat('Rp 148.000', 'Harga estimasi'),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),

                      // SUMBER / TUJUAN Card.
                      OceanicCard(
                        padding: const EdgeInsets.all(14),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    children: [
                                      const LiquidTankIcon(
                                        fillRatio: 0.44,
                                        width: 28,
                                        height: 32,
                                        borderRadius: 7,
                                      ),
                                      const SizedBox(width: 10),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            const Text(
                                              'SUMBER',
                                              style: TextStyle(
                                                fontSize: 8.8,
                                                fontWeight: FontWeight.w700,
                                                color: OceanicColors.textMuted,
                                              ),
                                            ),
                                            Text(
                                              'Tangki ${draft.tankNumber} · masuk manual 14.32',
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                              style: const TextStyle(
                                                fontSize: 11.4,
                                                fontWeight: FontWeight.w800,
                                                color: OceanicColors.textDark,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 10),
                                  const Row(
                                    children: [
                                      SizedBox(
                                        width: 28,
                                        height: 28,
                                        child: DecoratedBox(
                                          decoration: BoxDecoration(
                                            color: Color(0xFFEAF2FE),
                                            shape: BoxShape.circle,
                                          ),
                                          child: Icon(
                                            Icons.language_rounded,
                                            size: 16,
                                            color: OceanicColors.primary,
                                          ),
                                        ),
                                      ),
                                      SizedBox(width: 10),
                                      Expanded(
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              'TUJUAN',
                                              style: TextStyle(
                                                fontSize: 8.8,
                                                fontWeight: FontWeight.w700,
                                                color: OceanicColors.textMuted,
                                              ),
                                            ),
                                            Text(
                                              'Web Admin · menunggu verifikasi',
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                              style: TextStyle(
                                                fontSize: 11.4,
                                                fontWeight: FontWeight.w800,
                                                color: OceanicColors.textDark,
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            const OceanicPill(
                              label: 'Siap kirim',
                              backgroundColor: OceanicColors.greenBg,
                              foregroundColor: OceanicColors.greenDark,
                              fontSize: 9.8,
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              // Bottom action buttons: Pindai Lagi | Kirim ke Admin.
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 16),
                child: Row(
                  children: [
                    Expanded(
                      flex: 10,
                      child: OceanicSecondaryButton(
                        label: 'Pindai Lagi',
                        icon: Icons.camera_alt_outlined,
                        height: 48,
                        onPressed: () => context.pop(),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      flex: 12,
                      child: OceanicPrimaryButton(
                        label: 'Kirim ke Admin',
                        icon: Icons.send_rounded,
                        color: OceanicColors.primary,
                        height: 48,
                        onPressed: () {
                          draft.species = selectedSpecies;
                          store.saveCatchDraft();
                          context.go('/tangkapan-kru/tersimpan');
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

  void _pickSpeciesSheet(BuildContext context) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 14, 20, 24),
        child: Wrap(
          spacing: 8,
          runSpacing: 8,
          children: ['Cakalang', 'Tongkol', 'Tenggiri', 'Kembung'].map((sp) {
            return ChoiceChip(
              label: Text(sp),
              selected: (_overrideSpecies ?? 'Cakalang') == sp,
              selectedColor: OceanicColors.navy,
              labelStyle: TextStyle(
                color: (_overrideSpecies ?? 'Cakalang') == sp
                    ? Colors.white
                    : OceanicColors.navy,
                fontWeight: FontWeight.w700,
              ),
              onSelected: (_) {
                setState(() => _overrideSpecies = sp);
                Navigator.of(ctx).pop();
              },
            );
          }).toList(),
        ),
      ),
    );
  }
}

class _AiGridStat extends StatelessWidget {
  const _AiGridStat(
    this.value,
    this.label, {
    this.valueColor = OceanicColors.navy,
  });

  final String value;
  final String label;
  final Color valueColor;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        children: [
          Text(
            value,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: TextStyle(
              fontSize: 13.5,
              fontWeight: FontWeight.w800,
              color: valueColor,
            ),
          ),
          const SizedBox(height: 1),
          Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 9.8,
              color: OceanicColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}

class _AiVDivider extends StatelessWidget {
  const _AiVDivider();

  @override
  Widget build(BuildContext context) {
    return Container(width: 1, height: 28, color: OceanicColors.divider);
  }
}

/// 23-tangkapan-ringkasan
class KruCatchSavedScreen extends StatelessWidget {
  const KruCatchSavedScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final draft = store.catchDraft;
    final matched = draft.species == draft.aiDetectedSpecies;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: SizedBox.expand(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(22, 26, 22, 26),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  const Spacer(),
                  Container(
                    width: 82,
                    height: 82,
                    decoration: BoxDecoration(
                      color: OceanicColors.greenBg,
                      shape: BoxShape.circle,
                      border: Border.all(
                        color: OceanicColors.greenBorder,
                        width: 3,
                      ),
                    ),
                    child: const Icon(
                      Icons.check_rounded,
                      color: OceanicColors.greenDark,
                      size: 46,
                    ),
                  ),
                  const SizedBox(height: 18),
                  Text(
                    'Tangki ${draft.tankNumber} tersimpan',
                    style: const TextStyle(
                      fontSize: 22,
                      fontWeight: FontWeight.w800,
                      color: OceanicColors.navy,
                    ),
                  ),
                  const SizedBox(height: 6),
                  const Text(
                    'Disimpan di ponsel dan dikirim otomatis\nsaat terhubung ke mercusuar.',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 12.8,
                      color: OceanicColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 12),
                  const OceanicPill(
                    label: 'Pending Sync',
                    backgroundColor: OceanicColors.amberBg,
                    foregroundColor: OceanicColors.amberDark,
                    dotColor: OceanicColors.amber,
                  ),
                  const SizedBox(height: 22),
                  OceanicCard(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Ringkasan tangki',
                          style: TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: OceanicColors.textPrimary,
                          ),
                        ),
                        const SizedBox(height: 6),
                        InfoKeyValueRow(
                          label: 'Tangki',
                          value: 'Tangki #0${draft.tankNumber}',
                        ),
                        InfoKeyValueRow(
                          label: 'Jenis Ikan',
                          value: draft.species,
                        ),
                        InfoKeyValueRow(
                          label: 'Berat Tercatat',
                          value: '${draft.weightKg} kg',
                        ),
                        InfoKeyValueRow(
                          label: 'Verifikasi AI',
                          value: matched ? 'AI sesuai' : 'Dikoreksi kru',
                        ),
                        InfoKeyValueRow(
                          label: 'Tangki Terisi',
                          value:
                              '${store.filledTankCount} dari ${store.tanks.length} tangki',
                          showDivider: false,
                        ),
                      ],
                    ),
                  ),
                  const Spacer(),
                  OceanicPrimaryButton(
                    label: 'Lihat Riwayat Kru',
                    onPressed: () => context.go('/riwayat'),
                  ),
                  const SizedBox(height: 10),
                  OceanicSecondaryButton(
                    label: 'Catat Tangki Lain',
                    onPressed: () => context.go('/tangkapan-kru'),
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
