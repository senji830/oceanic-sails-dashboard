import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class ReportDetailScreen extends StatelessWidget {
  const ReportDetailScreen({super.key, required this.reportId});

  final String reportId;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final report = store.reportById(reportId);
    final pending = report.status == CatchReportStatus.perluPengesahan;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              OceanicHeader(
                title: 'Tinjau Laporan',
                subtitle: '${report.title} · ${report.vesselName}',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          gradient: pending
                              ? OceanicGradients.heroBlue
                              : OceanicGradients.heroGreen,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                const Expanded(
                                  child: Text(
                                    'TOTAL TANGKAPAN DILAPORKAN',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      color: Colors.white70,
                                      fontSize: 10,
                                      fontWeight: FontWeight.w700,
                                      letterSpacing: 0.6,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                OceanicPill(
                                  label: pending
                                      ? 'Perlu Pengesahan'
                                      : 'Sudah Disahkan',
                                  backgroundColor:
                                      Colors.white.withValues(alpha: 0.2),
                                  foregroundColor: Colors.white,
                                  fontSize: 10,
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Text(
                              '${report.totalKg} kg',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 34,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            Text(
                              '${report.tankCount} tangki · dilaporkan ${report.reportedBy}',
                              style: const TextStyle(
                                color: Colors.white70,
                                fontSize: 12,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Wrap(
                              spacing: 8,
                              children: [
                                OceanicPill(
                                  label: '✓ ${report.aiMatchedCount} Tangki AI sesuai',
                                  backgroundColor:
                                      Colors.white.withValues(alpha: 0.16),
                                  foregroundColor: const Color(0xFFDCFCE7),
                                  fontSize: 10,
                                ),
                                if (report.crewCorrectedCount > 0)
                                  OceanicPill(
                                    label:
                                        '${report.crewCorrectedCount} Dikoreksi Kru',
                                    backgroundColor:
                                        OceanicColors.amber.withValues(alpha: 0.35),
                                    foregroundColor: const Color(0xFFFEF3C7),
                                    fontSize: 10,
                                  ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),

                      SectionHeader(
                        title: 'Tangkapan per tangki',
                        actionLabel: '${report.tankCount} Tangki',
                      ),
                      const SizedBox(height: 10),
                      _TankVerifyRow(
                        'T1',
                        'Tangki 1 · Tongkol',
                        '42 kg · Pindai AI 96%',
                        true,
                      ),
                      _TankVerifyRow(
                        'T2',
                        'Tangki 2 · Cakalang',
                        '50 kg · Dikoreksi Kru',
                        false,
                      ),
                      _TankVerifyRow(
                        'T3',
                        'Tangki 3 · Kembung',
                        '32 kg · Pindai AI 93%',
                        true,
                      ),
                      if (report.fuelOtherPortLiters > 0) ...[
                        const SizedBox(height: 12),
                        OceanicCard(
                          color: OceanicColors.blueSurface,
                          borderColor: OceanicColors.blueBorder,
                          padding: const EdgeInsets.all(14),
                          child: Row(
                            children: [
                              const Icon(
                                Icons.local_gas_station_rounded,
                                color: OceanicColors.primary,
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text(
                                      'BBM Pelabuhan Lain',
                                      style: TextStyle(
                                        fontSize: 12.8,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                    Text(
                                      '${report.fuelOtherPortLiters} liter · ${report.receiptCount} foto struk terlampir',
                                      style: const TextStyle(
                                        fontSize: 11.2,
                                        color: OceanicColors.textSecondary,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                      ],
                      const SizedBox(height: 20),
                      if (pending)
                        OceanicPrimaryButton(
                          label: 'Sahkan dengan PIN Nahkoda',
                          icon: Icons.verified_user_rounded,
                          onPressed: () =>
                              context.push('/laporan/${report.id}/pin'),
                        )
                      else
                        OceanicSecondaryButton(
                          label: 'Kembali ke Daftar Laporan',
                          onPressed: () => context.go('/laporan'),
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

class _TankVerifyRow extends StatelessWidget {
  const _TankVerifyRow(this.code, this.title, this.subtitle, this.matched);

  final String code;
  final String title;
  final String subtitle;
  final bool matched;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: OceanicCard(
        padding: const EdgeInsets.all(13),
        child: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: OceanicColors.blueSoft,
                borderRadius: BorderRadius.circular(11),
              ),
              child: Text(
                code,
                style: const TextStyle(
                  color: OceanicColors.navy,
                  fontWeight: FontWeight.w800,
                  fontSize: 12,
                ),
              ),
            ),
            const SizedBox(width: 11),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w700,
                      color: OceanicColors.textPrimary,
                    ),
                  ),
                  Text(
                    subtitle,
                    style: const TextStyle(
                      fontSize: 11.2,
                      color: OceanicColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            OceanicPill(
              label: matched ? 'AI sesuai' : 'Koreksi',
              backgroundColor:
                  matched ? OceanicColors.greenBg : OceanicColors.amberBg,
              foregroundColor:
                  matched ? OceanicColors.greenDark : OceanicColors.amberDark,
              fontSize: 10,
            ),
          ],
        ),
      ),
    );
  }
}
