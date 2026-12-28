import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/oceanic_illustrations.dart';
import '../../core/theme.dart';

class VoyageScreen extends StatelessWidget {
  const VoyageScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final permit = store.permitStatus;
    final doneChecklist = store.checklistDoneCount;

    final statusText = switch (permit) {
      PermitStatus.disetujui => 'Disetujui',
      PermitStatus.ditolak => 'Perlu revisi',
      PermitStatus.menunggu => 'Menunggu izin',
    };
    final statusDot = switch (permit) {
      PermitStatus.disetujui => const Color(0xFF4ADE80),
      PermitStatus.ditolak => const Color(0xFFFCA5A5),
      PermitStatus.menunggu => const Color(0xFFFDE047),
    };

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
                      'Pelayaran',
                      style: TextStyle(
                        fontSize: 22,
                        fontWeight: FontWeight.w800,
                        color: OceanicColors.navy,
                        height: 1.15,
                      ),
                    ),
                    SizedBox(height: 2),
                    Text(
                      'KM Samudra Jaya · Nahkoda',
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
                    // Hero next voyage card matching Image 4.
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
                              padding: const EdgeInsets.all(18),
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
                                            fontSize: 10.2,
                                            fontWeight: FontWeight.w700,
                                            letterSpacing: 0.5,
                                          ),
                                        ),
                                      ),
                                      const SizedBox(width: 8),
                                      GestureDetector(
                                        onTap: () =>
                                            context.push('/izin/status'),
                                        child: Container(
                                          padding: const EdgeInsets.symmetric(
                                            horizontal: 10,
                                            vertical: 4.5,
                                          ),
                                          decoration: BoxDecoration(
                                            color: Colors.white
                                                .withValues(alpha: 0.18),
                                            borderRadius:
                                                BorderRadius.circular(99),
                                          ),
                                          child: Row(
                                            mainAxisSize: MainAxisSize.min,
                                            children: [
                                              Container(
                                                width: 6,
                                                height: 6,
                                                decoration: BoxDecoration(
                                                  shape: BoxShape.circle,
                                                  color: statusDot,
                                                ),
                                              ),
                                              const SizedBox(width: 5),
                                              Text(
                                                statusText,
                                                style: const TextStyle(
                                                  color: Colors.white,
                                                  fontSize: 10.2,
                                                  fontWeight: FontWeight.w700,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 10),
                                  const Text(
                                    'Sabtu, 5 Des · 05.30',
                                    style: TextStyle(
                                      color: Colors.white,
                                      fontSize: 21,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                                  const SizedBox(height: 5),
                                  const Row(
                                    children: [
                                      Icon(
                                        Icons.location_on_outlined,
                                        color: Color(0xFFDBEAFE),
                                        size: 14,
                                      ),
                                      SizedBox(width: 4),
                                      Flexible(
                                        child: Text(
                                          'Pelabuhan Cilacap → Zona Tangkap A',
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            color: Color(0xFFDBEAFE),
                                            fontSize: 12,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 16),
                                  // Translucent strip with vertical hairline dividers.
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      vertical: 11,
                                    ),
                                    decoration: BoxDecoration(
                                      color: Colors.white.withValues(alpha: 0.14),
                                      borderRadius: BorderRadius.circular(14),
                                    ),
                                    child: Row(
                                      children: [
                                        const _VoyageMetric(
                                          '5 hari',
                                          'Durasi',
                                        ),
                                        _hairline(),
                                        const _VoyageMetric(
                                          '6 orang',
                                          'Kru',
                                        ),
                                        _hairline(),
                                        const _VoyageMetric(
                                          '1.200 L',
                                          'BBM',
                                        ),
                                      ],
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Tahapan Keberangkatan 4-step straight stepper.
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
                                    fontWeight: FontWeight.w800,
                                    color: OceanicColors.textDark,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              Text(
                                permit == PermitStatus.disetujui
                                    ? '4 dari 4'
                                    : '2 dari 4',
                                style: const TextStyle(
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.primary,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 14),
                          Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const _StageStep(
                                label: 'Ceklis',
                                state: _StepState.done,
                                isFirst: true,
                                circleKey: ValueKey('stage_circle_0'),
                              ),
                              _StageStep(
                                label: 'Ajukan Izin',
                                state: _StepState.done,
                                rightColor: permit == PermitStatus.ditolak
                                    ? OceanicColors.red
                                    : OceanicColors.primary,
                                circleKey: const ValueKey('stage_circle_1'),
                              ),
                              _StageStep(
                                label: 'Persetujuan',
                                state: permit == PermitStatus.disetujui
                                    ? _StepState.done
                                    : permit == PermitStatus.ditolak
                                        ? _StepState.failed
                                        : _StepState.active,
                                leftColor: permit == PermitStatus.ditolak
                                    ? OceanicColors.red
                                    : OceanicColors.primary,
                                rightColor: permit == PermitStatus.disetujui
                                    ? OceanicColors.primary
                                    : const Color(0xFFE2E8F0),
                                circleKey: const ValueKey('stage_circle_2'),
                              ),
                              _StageStep(
                                label: 'QR Laik Laut',
                                state: permit == PermitStatus.disetujui
                                    ? _StepState.done
                                    : _StepState.locked,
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
                    const SizedBox(height: 14),

                    // Ceklis Kesiapan 5 rows with soft icon boxes + thin blue progress bar.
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
                                    fontWeight: FontWeight.w800,
                                    color: OceanicColors.textDark,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 8),
                              const OceanicPill(
                                label: 'Terkirim',
                                backgroundColor: OceanicColors.greenBg,
                                foregroundColor: OceanicColors.greenDark,
                                fontSize: 10.2,
                              ),
                            ],
                          ),
                          const SizedBox(height: 10),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(99),
                            child: LinearProgressIndicator(
                              value: (doneChecklist / 18).clamp(0.1, 1.0),
                              minHeight: 4.5,
                              backgroundColor: OceanicColors.blueSoft,
                              valueColor: const AlwaysStoppedAnimation<Color>(
                                OceanicColors.primary,
                              ),
                            ),
                          ),
                          const SizedBox(height: 12),
                          const _ReadinessRow(
                            icon: Icons.support_rounded,
                            title: 'Alat keselamatan',
                            subtitle: 'Pelampung, sekoci, EPIRB',
                          ),
                          const _ReadinessRow(
                            icon: Icons.settings_outlined,
                            title: 'Kondisi mesin',
                            subtitle: 'Diperiksa 4 Des · Baik',
                          ),
                          const _ReadinessRow(
                            icon: Icons.local_gas_station_outlined,
                            title: 'BBM, es, dan air',
                            subtitle: '1.200 L · 3 ton · 400 L',
                          ),
                          const _ReadinessRow(
                            icon: Icons.person_outline_rounded,
                            title: 'Kru lengkap',
                            subtitle: '6 dari 6 hadir',
                          ),
                          const _ReadinessRow(
                            icon: Icons.description_outlined,
                            title: 'Dokumen kapal',
                            subtitle: 'SIPI dan sertifikat berlaku',
                            showDivider: false,
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // QR Laik Laut card (Image 4 blurred QR locked preview).
                    OceanicCard(
                      onTap: () => context.push(
                        permit == PermitStatus.disetujui
                            ? '/izin/qr'
                            : '/izin/status',
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'QR Laik Laut',
                            style: TextStyle(
                              fontSize: 14,
                              fontWeight: FontWeight.w800,
                              color: OceanicColors.textDark,
                            ),
                          ),
                          const SizedBox(height: 2),
                          const Text(
                            'Ditunjukkan ke petugas saat keluar pelabuhan',
                            style: TextStyle(
                              fontSize: 11.2,
                              color: OceanicColors.textSecondary,
                            ),
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              permit == PermitStatus.disetujui
                                  ? Container(
                                      width: 80,
                                      height: 80,
                                      decoration: BoxDecoration(
                                        color: OceanicColors.greenBg,
                                        borderRadius: BorderRadius.circular(14),
                                        border: Border.all(
                                          color: OceanicColors.greenBorder,
                                        ),
                                      ),
                                      child: const Icon(
                                        Icons.qr_code_2_rounded,
                                        size: 52,
                                        color: OceanicColors.greenDark,
                                      ),
                                    )
                                  : const BlurredQrPreviewBox(size: 80),
                              const SizedBox(width: 14),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      permit == PermitStatus.disetujui
                                          ? 'Aktif · Siap Dipindai'
                                          : 'Terkunci',
                                      style: TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w800,
                                        color: permit == PermitStatus.disetujui
                                            ? OceanicColors.greenDark
                                            : OceanicColors.navy,
                                      ),
                                    ),
                                    const SizedBox(height: 3),
                                    Text(
                                      permit == PermitStatus.disetujui
                                          ? 'SPB-2026-089 telah terbit. Ketuk untuk membuka QR.'
                                          : 'Terbuka otomatis setelah admin menyetujui izin berlayar.',
                                      style: const TextStyle(
                                        fontSize: 11.2,
                                        color: OceanicColors.textSecondary,
                                        height: 1.35,
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    OceanicPill(
                                      label: permit == PermitStatus.disetujui
                                          ? 'Siap berlayar'
                                          : 'Estimasi < 2 jam',
                                      backgroundColor:
                                          permit == PermitStatus.disetujui
                                              ? OceanicColors.greenBg
                                              : OceanicColors.amberBg,
                                      foregroundColor:
                                          permit == PermitStatus.disetujui
                                              ? OceanicColors.greenDark
                                              : OceanicColors.amberDark,
                                      fontSize: 10,
                                    ),
                                  ],
                                ),
                              ),
                            ],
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
                          : Icons.verified_user_outlined,
                      onPressed: () => context.push(
                        permit == PermitStatus.disetujui
                            ? '/izin/qr'
                            : '/izin/status',
                      ),
                    ),
                    const SizedBox(height: 12),
                    Center(
                      child: GestureDetector(
                        onTap: () => showOceanicSnack(
                          context,
                          'Pengajuan izin dapat dibatalkan melalui halaman Status Izin.',
                        ),
                        child: const Text(
                          'Batalkan pengajuan',
                          style: TextStyle(
                            fontSize: 12.2,
                            fontWeight: FontWeight.w700,
                            color: OceanicColors.textDark,
                          ),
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

  Widget _hairline() {
    return Container(
      width: 1,
      height: 26,
      color: Colors.white.withValues(alpha: 0.24),
    );
  }
}

class _VoyageMetric extends StatelessWidget {
  const _VoyageMetric(this.value, this.label);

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
              fontSize: 10,
            ),
          ),
        ],
      ),
    );
  }
}

enum _StepState { done, active, failed, locked }

class _StageStep extends StatelessWidget {
  const _StageStep({
    required this.label,
    required this.state,
    this.isFirst = false,
    this.isLast = false,
    this.leftColor = OceanicColors.primary,
    this.rightColor = OceanicColors.primary,
    this.circleKey,
  });

  final String label;
  final _StepState state;
  final bool isFirst;
  final bool isLast;
  final Color leftColor;
  final Color rightColor;
  final Key? circleKey;

  @override
  Widget build(BuildContext context) {
    Widget node;
    if (state == _StepState.active) {
      node = Container(
        key: circleKey,
        width: 32,
        height: 32,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: Colors.white,
          shape: BoxShape.circle,
          border: Border.all(color: OceanicColors.primary, width: 2.6),
        ),
        child: Container(
          width: 10,
          height: 10,
          decoration: const BoxDecoration(
            color: OceanicColors.primary,
            shape: BoxShape.circle,
          ),
        ),
      );
    } else if (state == _StepState.failed) {
      node = Container(
        key: circleKey,
        width: 32,
        height: 32,
        alignment: Alignment.center,
        decoration: const BoxDecoration(
          color: OceanicColors.redBg,
          shape: BoxShape.circle,
        ),
        child: Container(
          width: 26,
          height: 26,
          decoration: const BoxDecoration(
            color: OceanicColors.red,
            shape: BoxShape.circle,
          ),
          child: const Icon(Icons.close_rounded, size: 15, color: Colors.white),
        ),
      );
    } else if (state == _StepState.done) {
      node = Container(
        key: circleKey,
        width: 32,
        height: 32,
        alignment: Alignment.center,
        child: Container(
          width: 28,
          height: 28,
          decoration: const BoxDecoration(
            color: OceanicColors.primary,
            shape: BoxShape.circle,
          ),
          child: const Icon(Icons.check_rounded, size: 16, color: Colors.white),
        ),
      );
    } else {
      node = Container(
        key: circleKey,
        width: 32,
        height: 32,
        alignment: Alignment.center,
        child: Container(
          width: 28,
          height: 28,
          decoration: const BoxDecoration(
            color: Color(0xFFEEF2F6),
            shape: BoxShape.circle,
          ),
          child: const Icon(
            Icons.lock_outline_rounded,
            size: 14,
            color: OceanicColors.textMuted,
          ),
        ),
      );
    }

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
                node,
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
            maxLines: 2,
            style: TextStyle(
              fontSize: 9.8,
              fontWeight: state == _StepState.locked
                  ? FontWeight.w500
                  : FontWeight.w700,
              color: state == _StepState.failed
                  ? OceanicColors.red
                  : state == _StepState.locked
                      ? OceanicColors.textMuted
                      : OceanicColors.navy,
              height: 1.2,
            ),
          ),
        ],
      ),
    );
  }
}

class _ReadinessRow extends StatelessWidget {
  const _ReadinessRow({
    required this.icon,
    required this.title,
    required this.subtitle,
    this.showDivider = true,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final bool showDivider;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: Row(
            children: [
              Container(
                width: 36,
                height: 36,
                decoration: BoxDecoration(
                  color: const Color(0xFFEEF4FC),
                  borderRadius: BorderRadius.circular(11),
                ),
                child: Icon(icon, size: 18, color: OceanicColors.navy),
              ),
              const SizedBox(width: 11),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: const TextStyle(
                        fontSize: 12.2,
                        fontWeight: FontWeight.w700,
                        color: OceanicColors.textDark,
                      ),
                    ),
                    Text(
                      subtitle,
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
                decoration: const BoxDecoration(
                  color: OceanicColors.greenBg,
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.check_rounded,
                  size: 14,
                  color: OceanicColors.greenDark,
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
