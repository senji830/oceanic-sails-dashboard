import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class VoyageScreen extends StatelessWidget {
  const VoyageScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final permit = store.permitStatus;
    final doneChecklist = store.checklistDoneCount;

    final permitPill = switch (permit) {
      PermitStatus.disetujui => const OceanicPill(
          label: 'Disetujui · Siap Berlayar',
          backgroundColor: OceanicColors.greenBg,
          foregroundColor: OceanicColors.greenDark,
          dotColor: OceanicColors.green,
        ),
      PermitStatus.ditolak => const OceanicPill(
          label: 'Ditolak · Perlu Revisi',
          backgroundColor: OceanicColors.redBg,
          foregroundColor: OceanicColors.redDark,
          dotColor: OceanicColors.red,
        ),
      PermitStatus.menunggu => const OceanicPill(
          label: 'Menunggu izin',
          backgroundColor: OceanicColors.amberBg,
          foregroundColor: OceanicColors.amberDark,
          dotColor: OceanicColors.amber,
        ),
    };

    return MaritimePageBg(
      child: SafeArea(
        bottom: false,
        child: Column(
          children: [
            OceanicHeader(
              title: 'Pelayaran',
              subtitle: 'KM Samudra Jaya · Nahkoda',
              showBack: false,
              trailing: permitPill,
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 96),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Hero next voyage card.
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
                            children: [
                              const Expanded(
                                child: Text(
                                  'PELAYARAN BERIKUTNYA',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    color: Color(0xFFCFE0FF),
                                    fontSize: 10.5,
                                    fontWeight: FontWeight.w700,
                                    letterSpacing: 0.6,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              GestureDetector(
                                onTap: () => context.push('/pelayaran/jadwal'),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 9,
                                    vertical: 3,
                                  ),
                                  decoration: BoxDecoration(
                                    color: Colors.white.withValues(alpha: 0.16),
                                    borderRadius: BorderRadius.circular(99),
                                  ),
                                  child: Text(
                                    store.scheduleConfirmed
                                        ? 'JDW-2612 ✓'
                                        : 'JDW-2612',
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 10,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          const Text(
                            'Sabtu, 5 Des · 05.30',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 20,
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          const SizedBox(height: 4),
                          const Text(
                            'Pelabuhan Cilacap → Zona Tangkap A',
                            style: TextStyle(
                              color: Color(0xFFDBEAFE),
                              fontSize: 12.5,
                            ),
                          ),
                          const SizedBox(height: 16),
                          const Row(
                            children: [
                              _VoyageStat('5 hari', 'Durasi'),
                              SizedBox(width: 8),
                              _VoyageStat('6 orang', 'Kru'),
                              SizedBox(width: 8),
                              _VoyageStat('1.200 L', 'BBM'),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Stage Stepper.
                    OceanicCard(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Expanded(
                                child: Text(
                                  'Tahapan Keberangkatan',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w700,
                                    color: OceanicColors.textPrimary,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              OceanicPill(
                                label: permit == PermitStatus.disetujui
                                    ? '4 dari 4'
                                    : '2 dari 4',
                                backgroundColor: permit == PermitStatus.disetujui
                                    ? OceanicColors.greenBg
                                    : OceanicColors.blueSoft,
                                foregroundColor: permit == PermitStatus.disetujui
                                    ? OceanicColors.greenDark
                                    : OceanicColors.primary,
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const _StageStep(
                                label: 'Ceklis',
                                done: true,
                                failed: false,
                                isFirst: true,
                                circleKey: ValueKey('stage_circle_0'),
                              ),
                              _StageStep(
                                label: 'Ajukan\nIzin',
                                done: true,
                                failed: false,
                                rightColor: permit == PermitStatus.ditolak
                                    ? OceanicColors.red
                                    : OceanicColors.primary,
                                circleKey: const ValueKey('stage_circle_1'),
                              ),
                              _StageStep(
                                label: 'Persetujuan',
                                done: permit == PermitStatus.disetujui,
                                failed: permit == PermitStatus.ditolak,
                                leftColor: permit == PermitStatus.disetujui
                                    ? OceanicColors.primary
                                    : permit == PermitStatus.ditolak
                                        ? OceanicColors.red
                                        : const Color(0xFFE2E8F0),
                                rightColor: permit == PermitStatus.disetujui
                                    ? OceanicColors.primary
                                    : const Color(0xFFE2E8F0),
                                circleKey: const ValueKey('stage_circle_2'),
                              ),
                              _StageStep(
                                label: 'QR Laik\nLaut',
                                done: permit == PermitStatus.disetujui,
                                failed: false,
                                isLast: true,
                                leftColor: permit == PermitStatus.disetujui
                                    ? OceanicColors.primary
                                    : const Color(0xFFE2E8F0),
                                circleKey: const ValueKey('stage_circle_3'),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    // Checklist Readiness Summary.
                    OceanicCard(
                      onTap: () => context.push('/pelayaran/checklist'),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Expanded(
                                child: Text(
                                  'Ceklis Kesiapan',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    fontSize: 14,
                                    fontWeight: FontWeight.w700,
                                    color: OceanicColors.textPrimary,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              OceanicPill(
                                label: '$doneChecklist/18 Item',
                                backgroundColor: OceanicColors.greenBg,
                                foregroundColor: OceanicColors.greenDark,
                              ),
                              const Icon(
                                Icons.chevron_right_rounded,
                                color: OceanicColors.textLight,
                              ),
                            ],
                          ),
                          const SizedBox(height: 10),
                          const _ReadinessMiniRow(
                            'Alat keselamatan',
                            'Pelampung, sekoci, EPIRB',
                          ),
                          const _ReadinessMiniRow(
                            'Kondisi mesin',
                            'Diperiksa 4 Des · Baik',
                          ),
                          const _ReadinessMiniRow(
                            'BBM, es, dan air',
                            '1.200 L · 3 ton · 400 L',
                          ),
                          const _ReadinessMiniRow(
                            'Kru & dokumen kapal',
                            '6/6 hadir · SIPI berlaku',
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // QR Laik Laut card.
                    OceanicCard(
                      color: permit == PermitStatus.disetujui
                          ? OceanicColors.greenSoft
                          : const Color(0xFFF8FAFC),
                      borderColor: permit == PermitStatus.disetujui
                          ? OceanicColors.greenBorder
                          : OceanicColors.border,
                      onTap: () => context.push(
                        permit == PermitStatus.disetujui
                            ? '/izin/qr'
                            : '/izin/status',
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 48,
                            height: 48,
                            decoration: BoxDecoration(
                              color: permit == PermitStatus.disetujui
                                  ? OceanicColors.greenBg
                                  : Colors.white,
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(
                                color: permit == PermitStatus.disetujui
                                    ? OceanicColors.greenBorder
                                    : OceanicColors.borderStrong,
                              ),
                            ),
                            child: Icon(
                              permit == PermitStatus.disetujui
                                  ? Icons.qr_code_2_rounded
                                  : Icons.lock_outline_rounded,
                              color: permit == PermitStatus.disetujui
                                  ? OceanicColors.greenDark
                                  : OceanicColors.textSecondary,
                              size: 26,
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  permit == PermitStatus.disetujui
                                      ? 'QR Laik Laut Aktif'
                                      : 'QR Laik Laut Terkunci',
                                  style: TextStyle(
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w700,
                                    color: permit == PermitStatus.disetujui
                                        ? OceanicColors.greenDark
                                        : OceanicColors.navy,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  permit == PermitStatus.disetujui
                                      ? 'Ketuk untuk menunjukkan ke petugas dermaga.'
                                      : 'Terbuka otomatis setelah admin menyetujui izin berlayar.',
                                  style: const TextStyle(
                                    fontSize: 11.2,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const Icon(
                            Icons.chevron_right_rounded,
                            color: OceanicColors.textSecondary,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),

                    OceanicPrimaryButton(
                      label: permit == PermitStatus.disetujui
                          ? 'Buka QR Laik Laut'
                          : 'Lihat Status Izin',
                      icon: permit == PermitStatus.disetujui
                          ? Icons.qr_code_2_rounded
                          : Icons.assignment_outlined,
                      onPressed: () => context.push(
                        permit == PermitStatus.disetujui
                            ? '/izin/qr'
                            : '/izin/status',
                      ),
                    ),
                    const SizedBox(height: 10),
                    OceanicSecondaryButton(
                      label: 'Lihat Ringkasan 6 Tangki & Aset',
                      icon: Icons.set_meal_outlined,
                      onPressed: () => context.push('/tangkapan-ringkasan'),
                    ),
                    const SizedBox(height: 10),
                    OceanicSecondaryButton(
                      label: 'Buka Penugasan Jadwal (JDW-2612)',
                      icon: Icons.calendar_month_outlined,
                      onPressed: () => context.push('/pelayaran/jadwal'),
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
}

class _VoyageStat extends StatelessWidget {
  const _VoyageStat(this.value, this.label);

  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          color: OceanicColors.navyDeep.withValues(alpha: 0.34),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          children: [
            Text(
              value,
              style: const TextStyle(
                color: Colors.white,
                fontSize: 13.5,
                fontWeight: FontWeight.w700,
              ),
            ),
            Text(
              label,
              style: const TextStyle(
                color: Color(0xFFBFDBFE),
                fontSize: 10,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StageStep extends StatelessWidget {
  const _StageStep({
    required this.label,
    required this.done,
    required this.failed,
    this.isFirst = false,
    this.isLast = false,
    this.leftColor = OceanicColors.primary,
    this.rightColor = OceanicColors.primary,
    this.circleKey,
  });

  final String label;
  final bool done;
  final bool failed;
  final bool isFirst;
  final bool isLast;
  final Color leftColor;
  final Color rightColor;
  final Key? circleKey;

  @override
  Widget build(BuildContext context) {
    final bg = failed
        ? OceanicColors.red
        : done
            ? OceanicColors.primary
            : const Color(0xFFE2E8F0);
    final icon = failed
        ? Icons.close_rounded
        : done
            ? Icons.check_rounded
            : Icons.circle;
    return Expanded(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            height: 32,
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                Expanded(
                  child: Container(
                    height: 2.5,
                    color: isFirst ? Colors.transparent : leftColor,
                  ),
                ),
                Container(
                  key: circleKey,
                  width: 32,
                  height: 32,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: failed ? OceanicColors.redBg : Colors.transparent,
                    shape: BoxShape.circle,
                  ),
                  child: Container(
                    width: 26,
                    height: 26,
                    decoration: BoxDecoration(color: bg, shape: BoxShape.circle),
                    child: Icon(
                      icon,
                      size: done || failed ? 15 : 8,
                      color: done || failed
                          ? Colors.white
                          : OceanicColors.textLight,
                    ),
                  ),
                ),
                Expanded(
                  child: Container(
                    height: 2.5,
                    color: isLast ? Colors.transparent : rightColor,
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 6),
          Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 10,
              fontWeight: done || failed ? FontWeight.w700 : FontWeight.w500,
              color: failed
                  ? OceanicColors.red
                  : done
                      ? OceanicColors.navy
                      : OceanicColors.textMuted,
              height: 1.2,
            ),
          ),
        ],
      ),
    );
  }
}

class _ReadinessMiniRow extends StatelessWidget {
  const _ReadinessMiniRow(this.label, this.value);

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 7),
      child: Row(
        children: [
          const Icon(
            Icons.check_circle_rounded,
            size: 16,
            color: OceanicColors.green,
          ),
          const SizedBox(width: 8),
          Text(
            label,
            style: const TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w600,
              color: OceanicColors.textPrimary,
            ),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              value,
              textAlign: TextAlign.right,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 11.2,
                color: OceanicColors.textSecondary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
