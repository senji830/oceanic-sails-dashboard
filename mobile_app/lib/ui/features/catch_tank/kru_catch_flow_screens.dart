import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../data/seed_data.dart';
import '../../core/app_widgets.dart';
import '../../core/oceanic_illustrations.dart';
import '../../core/theme.dart';

/// Kru main tab screen: Tangkapan.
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
                                        flex: 10,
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
                        children: [
                          _LiquidTankCard(
                            label: 'Tangki 1',
                            kgLabel: '45 kg',
                            fillRatio: 0.45,
                            onTap: () => context.push('/tangki/1'),
                          ),
                          const SizedBox(width: 9),
                          _LiquidTankCard(
                            label: 'Tangki 2',
                            kgLabel: '28 kg',
                            fillRatio: 0.28,
                            onTap: () => context.push('/tangki/2'),
                          ),
                          const SizedBox(width: 9),
                          _LiquidTankCard(
                            label: 'Tangki 3',
                            kgLabel: '15 kg',
                            fillRatio: 0.15,
                            onTap: () => context.push('/tangki/3'),
                          ),
                          const SizedBox(width: 9),
                          _LiquidTankCard(
                            label: 'Tangki 4',
                            kgLabel: '40 kg',
                            fillRatio: 0.40,
                            active: true,
                            onTap: () => context.push('/tangki/4'),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),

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
                            onTap: () =>
                                context.push('/tangki/${tanks.length >= 3 ? 3 : 1}'),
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
    this.onTap,
  });

  final String label;
  final String kgLabel;
  final double fillRatio;
  final bool active;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Stack(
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
      ),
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

/// Tangkapan Baru (with vertical 6-tank picker sheet matching Image 1).
class KruSelectTankScreen extends StatefulWidget {
  const KruSelectTankScreen({super.key});

  @override
  State<KruSelectTankScreen> createState() => _KruSelectTankScreenState();
}

class _KruSelectTankScreenState extends State<KruSelectTankScreen> {
  int _selectedTank = 4;

  static double _tankFillPct(int num) => switch (num) {
        1 => 0.45,
        2 => 0.28,
        3 => 0.15,
        4 => 0.40,
        _ => 0.0,
      };

  static String _tankSummary(int num) {
    final pct = (_tankFillPct(num) * 100).round();
    final rem = 100 - pct;
    return pct == 0
        ? '0% terisi · Kosong'
        : '$pct% terisi · muat sekitar $rem kg lagi';
  }

  Future<void> _openTankSheet(BuildContext context) async {
    final chosen = await showTankPickerSheet(
      context: context,
      initialTank: _selectedTank,
    );
    if (chosen != null && mounted) {
      setState(() => _selectedTank = chosen);
    }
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
                      const _ActiveVoyageTicketBanner(),
                      const SizedBox(height: 16),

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
                            LiquidTankIcon(
                              fillRatio: _tankFillPct(_selectedTank),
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
                                  Text(
                                    _tankSummary(_selectedTank),
                                    style: const TextStyle(
                                      fontSize: 10.6,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            GestureDetector(
                              onTap: () => _openTankSheet(context),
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

/// Input manual jenis & berat ikan (dipanggil dari Tambah Muatan Detail Tangki).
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

/// Pindai Tangkapan camera viewfinder matching Figma Image 2.
class KruAiCameraScreen extends StatefulWidget {
  const KruAiCameraScreen({super.key});

  @override
  State<KruAiCameraScreen> createState() => _KruAiCameraScreenState();
}

class _KruAiCameraScreenState extends State<KruAiCameraScreen>
    with SingleTickerProviderStateMixin {
  bool _flashOn = false;
  late final AnimationController _scanCtrl;

  @override
  void initState() {
    super.initState();
    _scanCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2200),
      value: 0.48,
    )..repeat(reverse: true);
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (MediaQuery.disableAnimationsOf(context)) {
      _scanCtrl.stop();
      _scanCtrl.value = 0.48;
    } else if (!_scanCtrl.isAnimating) {
      _scanCtrl.repeat(reverse: true);
    }
  }

  @override
  void dispose() {
    _scanCtrl.dispose();
    super.dispose();
  }

  void _capture(BuildContext context) {
    final store = AppScope.of(context);
    store.catchDraft
      ..hasPhoto = true
      ..aiDetectedSpecies = 'Cakalang'
      ..aiConfidence = 98;
    context.push('/tangkapan-kru/hasil-ai');
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final tankNum = store.catchDraft.tankNumber;

    return Scaffold(
      backgroundColor: const Color(0xFF0A203A),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              Color(0xFF0D233D),
              Color(0xFF0E2B4D),
              Color(0xFF08203A),
            ],
          ),
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(20, 14, 20, 26),
            child: Column(
              children: [
                // Top Bar: X circle | Pindai Tangkapan + Tangki pill | Flash circle.
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _CamCircleBtn(
                      icon: Icons.close_rounded,
                      onTap: () => context.canPop()
                          ? context.pop()
                          : context.go('/beranda'),
                    ),
                    Expanded(
                      child: Column(
                        children: [
                          const Padding(
                            padding: EdgeInsets.only(top: 6),
                            child: Text(
                              'Pindai Tangkapan',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 16.5,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                          ),
                          const SizedBox(height: 10),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 14,
                              vertical: 6,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(99),
                            ),
                            child: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Icon(
                                  Icons.inventory_2_outlined,
                                  size: 14,
                                  color: Colors.white,
                                ),
                                const SizedBox(width: 6),
                                Text(
                                  'Tangki $tankNum',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 11.8,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    _CamCircleBtn(
                      icon: _flashOn
                          ? Icons.flash_on_rounded
                          : Icons.bolt_rounded,
                      iconColor: _flashOn ? const Color(0xFFFDE047) : Colors.white,
                      onTap: () => setState(() => _flashOn = !_flashOn),
                    ),
                  ],
                ),

                const Spacer(flex: 2),
                const Text(
                  'Cahaya cukup',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                const SizedBox(height: 16),

                // Viewfinder with fish silhouette + animated horizontal scan laser.
                RepaintBoundary(
                  child: AnimatedBuilder(
                    animation: _scanCtrl,
                    builder: (ctx, _) => FishScannerViewfinderGraphic(
                      scanProgress: _scanCtrl.value,
                      width: (MediaQuery.sizeOf(context).width - 64)
                          .clamp(240.0, 320.0),
                      height: 224,
                    ),
                  ),
                ),

                const Spacer(flex: 4),

                // Bottom controls: Galeri | double-ring shutter | Bantuan.
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: [
                    Semantics(
                      label: 'Galeri',
                      button: true,
                      child: _CamCircleBtn(
                        icon: Icons.photo_outlined,
                        size: 46,
                        onTap: () => _capture(context),
                      ),
                    ),
                    GestureDetector(
                      onTap: () => _capture(context),
                      child: Container(
                        width: 78,
                        height: 78,
                        padding: const EdgeInsets.all(6),
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          border: Border.all(color: Colors.white, width: 3.2),
                        ),
                        child: Container(
                          decoration: const BoxDecoration(
                            shape: BoxShape.circle,
                            color: Colors.white,
                          ),
                        ),
                      ),
                    ),
                    _CamCircleBtn(
                      icon: Icons.help_outline_rounded,
                      size: 46,
                      onTap: () => showOceanicSnack(
                        context,
                        'Posisikan satu ikan di tengah kotak putus-putus dengan cahaya cukup.',
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                GestureDetector(
                  onTap: () => _capture(context),
                  child: const Text(
                    'Ketuk untuk memindai',
                    style: TextStyle(
                      color: Color(0xFF93C5FD),
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _CamCircleBtn extends StatelessWidget {
  const _CamCircleBtn({
    required this.icon,
    required this.onTap,
    this.size = 42,
    this.iconColor = Colors.white,
  });

  final IconData icon;
  final VoidCallback onTap;
  final double size;
  final Color iconColor;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: size,
        height: size,
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.14),
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white.withValues(alpha: 0.25)),
        ),
        child: Icon(icon, color: iconColor, size: 21),
      ),
    );
  }
}

/// Hasil Pindai AI (varian scan otomatis kamera sesuai Figma Image 3).
class KruAiResultScreen extends StatefulWidget {
  const KruAiResultScreen({super.key});

  @override
  State<KruAiResultScreen> createState() => _KruAiResultScreenState();
}

class _KruAiResultScreenState extends State<KruAiResultScreen> {
  String? _overrideSpecies;

  static double _tankFillPct(int num) => switch (num) {
        1 => 0.45,
        2 => 0.28,
        3 => 0.15,
        4 => 0.40,
        _ => 0.0,
      };

  static String _tankSummary(int num) {
    final pct = (_tankFillPct(num) * 100).round();
    final rem = 100 - pct;
    return pct == 0
        ? '0% terisi · Kosong'
        : '$pct% terisi · muat sekitar $rem kg lagi';
  }

  Future<void> _openTankSheet(BuildContext context) async {
    final store = AppScope.of(context);
    final chosen = await showTankPickerSheet(
      context: context,
      initialTank: store.catchDraft.tankNumber,
    );
    if (chosen != null && mounted) {
      setState(() => store.catchDraft.tankNumber = chosen);
    }
  }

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
              // Header: Back circle, Hasil Pindai AI / Identifikasi otomatis · 1 objek.
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 10),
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
                            'Hasil Pindai AI',
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w800,
                              color: OceanicColors.navy,
                            ),
                          ),
                          Text(
                            'Identifikasi otomatis · 1 objek',
                            style: TextStyle(
                              fontSize: 11,
                              color: OceanicColors.textSecondary,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 40),
                  ],
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 18, 20, 20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Soft green banner: 1 ikan terdeteksi oleh AI.
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 12,
                        ),
                        decoration: BoxDecoration(
                          color: OceanicColors.greenSoft,
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: OceanicColors.greenBorder),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 28,
                              height: 28,
                              decoration: const BoxDecoration(
                                color: Color(0xFF059669),
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.check_rounded,
                                size: 17,
                                color: Colors.white,
                              ),
                            ),
                            const SizedBox(width: 11),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    '1 ikan terdeteksi oleh AI',
                                    style: TextStyle(
                                      fontSize: 12.8,
                                      fontWeight: FontWeight.w800,
                                      color: OceanicColors.greenDeep,
                                    ),
                                  ),
                                  Text(
                                    'Keyakinan $confidence% · menunggu verifikasi kru',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontSize: 10.6,
                                      color: OceanicColors.greenDark,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            OceanicPill(
                              label: '$confidence%',
                              backgroundColor: OceanicColors.greenBg,
                              foregroundColor: OceanicColors.greenDark,
                              fontSize: 10.6,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),

                      // White Fish Card with FishScanFrame + 3 soft pills.
                      OceanicCard(
                        padding: const EdgeInsets.all(14),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const FishScanFrame(
                              lengthLabel: '42 cm',
                              height: 172,
                            ),
                            const SizedBox(height: 14),
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Expanded(
                                  child: GestureDetector(
                                    onTap: () => _pickSpeciesSheet(context),
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          selectedSpecies,
                                          style: const TextStyle(
                                            fontSize: 21,
                                            fontWeight: FontWeight.w800,
                                            color: OceanicColors.navy,
                                          ),
                                        ),
                                        const Text(
                                          'Katsuwonus pelamis',
                                          style: TextStyle(
                                            fontSize: 11.4,
                                            fontStyle: FontStyle.italic,
                                            color: OceanicColors.textSecondary,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 14,
                                    vertical: 6,
                                  ),
                                  decoration: BoxDecoration(
                                    color: OceanicColors.greenSoft,
                                    borderRadius: BorderRadius.circular(99),
                                    border: Border.all(
                                      color: OceanicColors.greenBorder,
                                    ),
                                  ),
                                  child: const Text(
                                    'Segar · A',
                                    style: TextStyle(
                                      fontSize: 11.2,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.greenDark,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 10),
                            Wrap(
                              spacing: 7,
                              runSpacing: 6,
                              children: [
                                _SoftTagPill('AI $confidence%'),
                                const _SoftTagPill('Tanpa cacat'),
                                const _SoftTagPill('Suhu 2°C'),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Row of 4 color-accented metric cards (Image 3).
                      const Row(
                        children: [
                          _AiColorMetricCard(
                            barColor: Color(0xFF1D4ED8),
                            value: '12,4 kg',
                            label: 'Berat',
                          ),
                          SizedBox(width: 8),
                          _AiColorMetricCard(
                            barColor: Color(0xFF38BDF8),
                            value: '42 cm',
                            label: 'Panjang',
                          ),
                          SizedBox(width: 8),
                          _AiColorMetricCard(
                            barColor: Color(0xFF059669),
                            value: '92',
                            label: 'Kesegaran',
                          ),
                          SizedBox(width: 8),
                          _AiColorMetricCard(
                            barColor: Color(0xFFF59E0B),
                            value: '2°C',
                            label: 'Suhu',
                          ),
                        ],
                      ),
                      const SizedBox(height: 14),

                      // TUJUAN PENYIMPANAN card with Ganti -> vertical 6-tank sheet.
                      OceanicCard(
                        padding: const EdgeInsets.all(14),
                        child: Row(
                          children: [
                            LiquidTankIcon(
                              fillRatio: _tankFillPct(draft.tankNumber),
                              width: 40,
                              height: 48,
                              borderRadius: 9,
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'TUJUAN PENYIMPANAN',
                                    style: TextStyle(
                                      fontSize: 9.2,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.textMuted,
                                      letterSpacing: 0.4,
                                    ),
                                  ),
                                  Text(
                                    'Tangki ${draft.tankNumber}',
                                    style: const TextStyle(
                                      fontSize: 15,
                                      fontWeight: FontWeight.w800,
                                      color: OceanicColors.navy,
                                    ),
                                  ),
                                  Text(
                                    _tankSummary(draft.tankNumber),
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
                            const SizedBox(width: 8),
                            GestureDetector(
                              onTap: () => _openTankSheet(context),
                              child: Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 14,
                                  vertical: 7,
                                ),
                                decoration: BoxDecoration(
                                  color: Colors.white,
                                  borderRadius: BorderRadius.circular(99),
                                  border: Border.all(
                                    color: OceanicColors.blueBorder,
                                  ),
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
                    ],
                  ),
                ),
              ),
              // Bottom action row: Pindai Lagi | Simpan ke Tangki.
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 16),
                child: Row(
                  children: [
                    Expanded(
                      flex: 10,
                      child: OceanicSecondaryButton(
                        label: 'Pindai Lagi',
                        icon: Icons.camera_alt_outlined,
                        height: 50,
                        onPressed: () => context.pop(),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      flex: 13,
                      child: OceanicPrimaryButton(
                        label: 'Simpan ke Tangki',
                        icon: Icons.check_rounded,
                        color: OceanicColors.primary,
                        height: 50,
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

class _SoftTagPill extends StatelessWidget {
  const _SoftTagPill(this.label);

  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 5),
      decoration: BoxDecoration(
        color: const Color(0xFFF1F5FB),
        borderRadius: BorderRadius.circular(99),
      ),
      child: Text(
        label,
        style: const TextStyle(
          fontSize: 10.2,
          fontWeight: FontWeight.w600,
          color: OceanicColors.textBody,
        ),
      ),
    );
  }
}

class _AiColorMetricCard extends StatelessWidget {
  const _AiColorMetricCard({
    required this.barColor,
    required this.value,
    required this.label,
  });

  final Color barColor;
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: OceanicColors.border),
          boxShadow: OceanicShadows.soft,
        ),
        child: Column(
          children: [
            Container(
              width: 24,
              height: 3.2,
              decoration: BoxDecoration(
                color: barColor,
                borderRadius: BorderRadius.circular(99),
              ),
            ),
            const SizedBox(height: 10),
            FittedBox(
              fit: BoxFit.scaleDown,
              child: Text(
                value,
                style: const TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w800,
                  color: OceanicColors.navy,
                ),
              ),
            ),
            const SizedBox(height: 2),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 9.6,
                color: OceanicColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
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
