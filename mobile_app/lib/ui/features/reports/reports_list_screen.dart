import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class ReportsListScreen extends StatefulWidget {
  const ReportsListScreen({super.key});

  @override
  State<ReportsListScreen> createState() => _ReportsListScreenState();
}

class _ReportsListScreenState extends State<ReportsListScreen> {
  CatchReportStatus _tab = CatchReportStatus.perluPengesahan;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final all = store.reports;
    final pendingCount =
        all.where((r) => r.status == CatchReportStatus.perluPengesahan).length;
    final sentCount =
        all.where((r) => r.status == CatchReportStatus.terkirim).length;
    final rejectedCount =
        all.where((r) => r.status == CatchReportStatus.ditolak).length;
    final totalKg = all.fold<int>(0, (s, r) => s + r.totalKg);
    final filtered = all.where((r) => r.status == _tab).toList();

    return MaritimePageBg(
      child: SafeArea(
        bottom: false,
        child: Column(
          children: [
            OceanicHeader(
              title: 'Laporan',
              subtitle: 'KM Samudra Jaya · Pengesahan Nahkoda',
              showBack: false,
              trailing: OceanicPill(
                label: '$pendingCount Menunggu',
                backgroundColor: OceanicColors.amberBg,
                foregroundColor: OceanicColors.amberDark,
                borderColor: OceanicColors.amberBorder,
              ),
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 96),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Hero Summary Banner.
                    Container(
                      width: double.infinity,
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        gradient: OceanicGradients.heroBlue,
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: OceanicShadows.button,
                      ),
                      child: Column(
                        children: [
                          Row(
                            children: [
                              const Expanded(
                                child: Text(
                                  'RINGKASAN LAPORAN PELAYARAN',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: Color(0xFFCFE0FF),
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                    letterSpacing: 0.6,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              Container(
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 10,
                                  vertical: 3,
                                ),
                                decoration: BoxDecoration(
                                  color: const Color(0xFF1D4ED8),
                                  borderRadius: BorderRadius.circular(99),
                                ),
                                child: const Text(
                                  'Des 2026',
                                  style: TextStyle(
                                    color: Colors.white,
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              _ReportHeroBox(
                                '$pendingCount',
                                'Perlu Sah',
                                'Menunggu PIN',
                                const Color(0xFFFDE047),
                              ),
                              const SizedBox(width: 8),
                              _ReportHeroBox(
                                '$sentCount',
                                'Terkirim',
                                'Disahkan',
                                const Color(0xFF86EFAC),
                              ),
                              const SizedBox(width: 8),
                              _ReportHeroBox(
                                '$totalKg kg',
                                'Total Ikan',
                                '${all.length} Pelayaran',
                                Colors.white,
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Quick shortcut to Modal Operasional (2682:712).
                    OceanicCard(
                      color: OceanicColors.blueSurface,
                      borderColor: OceanicColors.blueBorder,
                      padding: const EdgeInsets.all(13),
                      onTap: () => context.push('/keuangan'),
                      child: const Row(
                        children: [
                          Icon(
                            Icons.account_balance_wallet_rounded,
                            color: OceanicColors.navy,
                          ),
                          SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Modal Operasional & Biaya Pelayaran',
                                  style: TextStyle(
                                    fontSize: 12.8,
                                    fontWeight: FontWeight.w700,
                                    color: OceanicColors.navy,
                                  ),
                                ),
                                Text(
                                  'Rp 442.600.000 · 8 kategori · catat pengeluaran',
                                  style: TextStyle(
                                    fontSize: 11,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Icon(
                            Icons.chevron_right_rounded,
                            color: OceanicColors.navy,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Filter tabs.
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          _FilterChipTab(
                            label: 'Perlu pengesahan ($pendingCount)',
                            active: _tab == CatchReportStatus.perluPengesahan,
                            onTap: () => setState(
                              () => _tab = CatchReportStatus.perluPengesahan,
                            ),
                          ),
                          const SizedBox(width: 8),
                          _FilterChipTab(
                            label: 'Terkirim ($sentCount)',
                            active: _tab == CatchReportStatus.terkirim,
                            onTap: () => setState(
                              () => _tab = CatchReportStatus.terkirim,
                            ),
                          ),
                          const SizedBox(width: 8),
                          _FilterChipTab(
                            label: 'Ditolak ($rejectedCount)',
                            active: _tab == CatchReportStatus.ditolak,
                            onTap: () => setState(
                              () => _tab = CatchReportStatus.ditolak,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    const SectionHeader(
                      title: 'Daftar Laporan Tangkapan',
                      actionLabel: 'Urutan Terbaru',
                    ),
                    const SizedBox(height: 10),
                    if (filtered.isEmpty)
                      const OceanicCard(
                        child: Center(
                          child: Padding(
                            padding: EdgeInsets.symmetric(vertical: 20),
                            child: Text(
                              'Belum ada laporan pada kategori ini.',
                              style: TextStyle(
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                          ),
                        ),
                      )
                    else
                      ...filtered.map((rep) {
                        final pending =
                            rep.status == CatchReportStatus.perluPengesahan;
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: OceanicCard(
                            accentLeftColor: pending
                                ? OceanicColors.amberBright
                                : OceanicColors.green,
                            borderColor: pending
                                ? OceanicColors.amberBorder
                                : OceanicColors.border,
                            onTap: () {
                              store.selectReport(rep.id);
                              context.push('/laporan/${rep.id}');
                            },
                            child: Column(
                              children: [
                                Row(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Container(
                                      width: 42,
                                      height: 42,
                                      decoration: BoxDecoration(
                                        color: pending
                                            ? OceanicColors.amberBg
                                            : OceanicColors.greenBg,
                                        borderRadius: BorderRadius.circular(12),
                                      ),
                                      child: Icon(
                                        pending
                                            ? Icons.description_outlined
                                            : Icons.check_rounded,
                                        color: pending
                                            ? OceanicColors.amberDark
                                            : OceanicColors.greenDark,
                                      ),
                                    ),
                                    const SizedBox(width: 11),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Row(
                                            children: [
                                              Expanded(
                                                child: Text(
                                                  rep.title,
                                                  style: const TextStyle(
                                                    fontSize: 13.5,
                                                    fontWeight: FontWeight.w700,
                                                    color: OceanicColors
                                                        .textPrimary,
                                                  ),
                                                ),
                                              ),
                                              OceanicPill(
                                                label: pending
                                                    ? 'Perlu pengesahan'
                                                    : 'Terkirim',
                                                backgroundColor: pending
                                                    ? OceanicColors.amberBg
                                                    : OceanicColors.greenBg,
                                                foregroundColor: pending
                                                    ? OceanicColors.amberDark
                                                    : OceanicColors.greenDark,
                                                fontSize: 9.5,
                                                padding:
                                                    const EdgeInsets.symmetric(
                                                  horizontal: 8,
                                                  vertical: 3,
                                                ),
                                              ),
                                            ],
                                          ),
                                          const SizedBox(height: 4),
                                          Text(
                                            '${rep.vesselName} · ${rep.tankCount} tangki · ${rep.totalKg} kg',
                                            style: const TextStyle(
                                              fontSize: 12,
                                              color: OceanicColors.textBody,
                                              fontWeight: FontWeight.w500,
                                            ),
                                          ),
                                          Text(
                                            'Dilaporkan ${rep.reportedBy}',
                                            style: const TextStyle(
                                              fontSize: 11,
                                              color: OceanicColors.textSecondary,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 10),
                                const Divider(
                                  height: 1,
                                  color: OceanicColors.divider,
                                ),
                                const SizedBox(height: 8),
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        pending
                                            ? 'Menunggu tanda tangan PIN Nahkoda'
                                            : 'Disahkan Nahkoda · Tersinkron',
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w600,
                                          color: pending
                                              ? OceanicColors.amberDark
                                              : OceanicColors.greenDark,
                                        ),
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Text(
                                      pending ? 'Tinjau →' : 'Detail →',
                                      style: TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w700,
                                        color: pending
                                            ? OceanicColors.primary
                                            : OceanicColors.navy,
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                        );
                      }),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ReportHeroBox extends StatelessWidget {
  const _ReportHeroBox(this.value, this.title, this.sub, this.valueColor);

  final String value;
  final String title;
  final String sub;
  final Color valueColor;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 6),
        decoration: BoxDecoration(
          color: OceanicColors.navyDeep.withValues(alpha: 0.34),
          borderRadius: BorderRadius.circular(13),
        ),
        child: Column(
          children: [
            Text(
              value,
              style: TextStyle(
                color: valueColor,
                fontSize: 18,
                fontWeight: FontWeight.w800,
              ),
            ),
            Text(
              title,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 10.5,
                fontWeight: FontWeight.w600,
              ),
            ),
            Text(
              sub,
              style: const TextStyle(
                color: Color(0xFFBFDBFE),
                fontSize: 9.2,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _FilterChipTab extends StatelessWidget {
  const _FilterChipTab({
    required this.label,
    required this.active,
    required this.onTap,
  });

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: active ? OceanicColors.navy : Colors.white,
          borderRadius: BorderRadius.circular(99),
          border: Border.all(
            color: active ? OceanicColors.navy : OceanicColors.blueBorder,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11.5,
            fontWeight: FontWeight.w600,
            color: active ? Colors.white : OceanicColors.textBody,
          ),
        ),
      ),
    );
  }
}
