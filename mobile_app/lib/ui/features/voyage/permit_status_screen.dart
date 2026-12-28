import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class PermitStatusScreen extends StatelessWidget {
  const PermitStatusScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final status = store.permitStatus;
    final isRejected = status == PermitStatus.ditolak;
    final isApproved = status == PermitStatus.disetujui;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Status Izin Berlayar',
                subtitle: 'KM Samudra Jaya · IZN-2026-1226-018',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Demo state switcher so user can inspect all 3 Figma states.
                      Container(
                        padding: const EdgeInsets.all(6),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: OceanicColors.border),
                        ),
                        child: Row(
                          children: [
                            _StateTab(
                              'Menunggu',
                              status == PermitStatus.menunggu,
                              () => store.setPermitStatus(PermitStatus.menunggu),
                            ),
                            _StateTab(
                              'Ditolak',
                              isRejected,
                              () => store.setPermitStatus(PermitStatus.ditolak),
                            ),
                            _StateTab(
                              'Disetujui',
                              isApproved,
                              () => store.setPermitStatus(PermitStatus.disetujui),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Hero Banner matching Figma Menunggu / Ditolak / Disetujui.
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          gradient: isRejected
                              ? OceanicGradients.heroRed
                              : isApproved
                                  ? OceanicGradients.heroGreen
                                  : OceanicGradients.heroAmber,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Column(
                          children: [
                            Row(
                              children: [
                                Container(
                                  width: 48,
                                  height: 48,
                                  decoration: const BoxDecoration(
                                    color: Colors.white,
                                    shape: BoxShape.circle,
                                  ),
                                  child: Icon(
                                    isRejected
                                        ? Icons.close_rounded
                                        : isApproved
                                            ? Icons.check_rounded
                                            : Icons.hourglass_top_rounded,
                                    color: isRejected
                                        ? OceanicColors.red
                                        : isApproved
                                            ? OceanicColors.greenDark
                                            : OceanicColors.amberDark,
                                    size: 28,
                                  ),
                                ),
                                const SizedBox(width: 14),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        isRejected
                                            ? 'Izin Berlayar Ditolak'
                                            : isApproved
                                                ? 'Izin Disetujui · Siap Berlayar'
                                                : 'Menunggu persetujuan admin',
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontSize: 16,
                                          fontWeight: FontWeight.w700,
                                        ),
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        isRejected
                                            ? 'Perlu perbaikan sebelum diajukan ulang'
                                            : isApproved
                                                ? 'SPB-2026-089 · QR Laik Laut aktif'
                                                : 'Ditinjau oleh Admin Sari',
                                        style: const TextStyle(
                                          color: Colors.white70,
                                          fontSize: 12,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 14),
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 14,
                                vertical: 10,
                              ),
                              decoration: BoxDecoration(
                                color: Colors.white.withValues(alpha: 0.16),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: Row(
                                children: [
                                  const Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          'No. Pengajuan',
                                          style: TextStyle(
                                            color: Colors.white70,
                                            fontSize: 10,
                                          ),
                                        ),
                                        Text(
                                          'IZN-2026-1226-018',
                                          style: TextStyle(
                                            color: Colors.white,
                                            fontSize: 12.5,
                                            fontWeight: FontWeight.w700,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          isRejected
                                              ? 'Ditinjau Oleh'
                                              : isApproved
                                                  ? 'No. SPB'
                                                  : 'Estimasi',
                                          style: const TextStyle(
                                            color: Colors.white70,
                                            fontSize: 10,
                                          ),
                                        ),
                                        Text(
                                          isRejected
                                              ? 'Admin Sari'
                                              : isApproved
                                                  ? 'SPB-2026-089'
                                                  : '< 2 jam',
                                          style: const TextStyle(
                                            color: Colors.white,
                                            fontSize: 12.5,
                                            fontWeight: FontWeight.w700,
                                          ),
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
                      const SizedBox(height: 16),

                      // Stepper 3 tahap.
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Tahapan Pengajuan',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 14),
                            Row(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                const _PermitStep(
                                  label: 'Diajukan',
                                  done: true,
                                  failed: false,
                                  isFirst: true,
                                  circleKey: ValueKey('permit_circle_0'),
                                ),
                                _PermitStep(
                                  label: 'Ditinjau\nadmin',
                                  done: true,
                                  failed: false,
                                  rightColor: isRejected
                                      ? OceanicColors.red
                                      : OceanicColors.primary,
                                  circleKey: const ValueKey('permit_circle_1'),
                                ),
                                _PermitStep(
                                  label: isRejected
                                      ? 'Ditolak'
                                      : isApproved
                                          ? 'Disetujui'
                                          : 'Keputusan',
                                  done: isApproved,
                                  failed: isRejected,
                                  isLast: true,
                                  leftColor: isRejected
                                      ? OceanicColors.red
                                      : isApproved
                                          ? OceanicColors.primary
                                          : OceanicColors.borderStrong,
                                  circleKey: const ValueKey('permit_circle_2'),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),

                      // Rejected Reason Breakdown (11b-izin-ditolak).
                      if (isRejected) ...[
                        OceanicCard(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      'Alasan dari Admin',
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: TextStyle(
                                        fontSize: 14,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.textPrimary,
                                      ),
                                    ),
                                  ),
                                  SizedBox(width: 8),
                                  OceanicPill(
                                    label: '1 Perlu Revisi',
                                    backgroundColor: OceanicColors.redBg,
                                    foregroundColor: OceanicColors.redDark,
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              Container(
                                padding: const EdgeInsets.all(14),
                                decoration: BoxDecoration(
                                  color: OceanicColors.redSoft,
                                  borderRadius: BorderRadius.circular(14),
                                  border: Border.all(
                                    color: OceanicColors.redBorder,
                                  ),
                                ),
                                child: const Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Dokumen BPJS Ketenagakerjaan Kru kedaluwarsa',
                                      style: TextStyle(
                                        fontSize: 12.5,
                                        fontWeight: FontWeight.w700,
                                        color: Color(0xFF991B1B),
                                      ),
                                    ),
                                    SizedBox(height: 4),
                                    Text(
                                      'Mohon perbarui dan unggah dokumen BPJS aktif untuk kru sebelum pengajuan ulang dikirim.',
                                      style: TextStyle(
                                        fontSize: 11.5,
                                        color: Color(0xFF7F1D1D),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 10),
                              _CheckStatusLine(
                                'BPJS Kru (Andi Pratama)',
                                'Habis 12 Des',
                                ok: false,
                              ),
                              const SizedBox(height: 8),
                              _CheckStatusLine(
                                '5 Syarat kapal & keselamatan lainnya',
                                'Terverifikasi',
                                ok: true,
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 16),
                      ],

                      // Summary Card.
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Ringkasan Pengajuan',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 6),
                            const InfoKeyValueRow(
                              label: 'Kapal',
                              value: 'KM Samudra Jaya',
                            ),
                            const InfoKeyValueRow(
                              label: 'Rencana Berangkat',
                              value: 'Sabtu, 5 Des · 05.30',
                            ),
                            const InfoKeyValueRow(
                              label: 'Tujuan',
                              value: 'Zona Tangkap A',
                            ),
                            const InfoKeyValueRow(
                              label: 'Awak & Perbekalan',
                              value: '6 Kru · BBM 1.200 L',
                            ),
                            InfoKeyValueRow(
                              label: (isApproved || isRejected)
                                  ? 'Waktu Keputusan'
                                  : 'Waktu Pengajuan',
                              value: (isApproved || isRejected)
                                  ? '26 Des · 17.15 WIB'
                                  : '26 Des · 15.30 WIB',
                              showDivider: false,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),

                      if (isApproved)
                        OceanicPrimaryButton(
                          label: 'Lihat QR Code Laik Laut',
                          color: OceanicColors.greenDark,
                          icon: Icons.qr_code_2_rounded,
                          onPressed: () => context.push('/izin/qr'),
                        )
                      else if (isRejected) ...[
                        OceanicPrimaryButton(
                          label: 'Perbaiki dan Ajukan Ulang',
                          icon: Icons.refresh_rounded,
                          onPressed: () {
                            store.setPermitStatus(PermitStatus.menunggu);
                            showOceanicSnack(
                              context,
                              'Pengajuan ulang dikirim ke Admin Sari.',
                            );
                          },
                        ),
                        const SizedBox(height: 10),
                        OceanicSecondaryButton(
                          label: 'Hubungi Admin',
                          onPressed: () => showOceanicSnack(
                            context,
                            'Admin Sari · (0282) 534-210 · VHF CH-16',
                          ),
                        ),
                      ] else ...[
                        OceanicPrimaryButton(
                          label: 'Simulasikan Disetujui (Lihat QR)',
                          color: OceanicColors.greenDark,
                          icon: Icons.verified_rounded,
                          onPressed: () {
                            store.setPermitStatus(PermitStatus.disetujui);
                            context.push('/izin/qr');
                          },
                        ),
                        const SizedBox(height: 10),
                        OceanicSecondaryButton(
                          label: 'Hubungi Admin',
                          onPressed: () => showOceanicSnack(
                            context,
                            'Menghubungi Admin Sari di Posko PPS Cilacap.',
                          ),
                        ),
                      ],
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

class _StateTab extends StatelessWidget {
  const _StateTab(this.label, this.active, this.onTap);

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 8),
          decoration: BoxDecoration(
            color: active ? OceanicColors.navy : Colors.transparent,
            borderRadius: BorderRadius.circular(10),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              fontSize: 11.5,
              fontWeight: FontWeight.w700,
              color: active ? Colors.white : OceanicColors.textSecondary,
            ),
          ),
        ),
      ),
    );
  }
}

class _PermitStep extends StatelessWidget {
  const _PermitStep({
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
    return Expanded(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          SizedBox(
            height: 36,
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
                  width: 36,
                  height: 36,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: failed ? OceanicColors.redBg : Colors.transparent,
                    shape: BoxShape.circle,
                  ),
                  child: Container(
                    width: failed ? 28 : 30,
                    height: failed ? 28 : 30,
                    decoration: BoxDecoration(
                      color: failed
                          ? OceanicColors.red
                          : done
                              ? OceanicColors.primary
                              : OceanicColors.borderStrong,
                      shape: BoxShape.circle,
                    ),
                    child: Icon(
                      failed
                          ? Icons.close_rounded
                          : done
                              ? Icons.check_rounded
                              : Icons.hourglass_bottom_rounded,
                      color: Colors.white,
                      size: 16,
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
              fontSize: 11,
              fontWeight: FontWeight.w600,
              color: failed ? OceanicColors.red : OceanicColors.textPrimary,
              height: 1.2,
            ),
          ),
        ],
      ),
    );
  }
}

class _CheckStatusLine extends StatelessWidget {
  const _CheckStatusLine(this.title, this.status, {required this.ok});

  final String title;
  final String status;
  final bool ok;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
      decoration: BoxDecoration(
        color: ok ? OceanicColors.greenSoft : const Color(0xFFFFF5F5),
        borderRadius: BorderRadius.circular(10),
        border: Border.all(
          color: ok ? OceanicColors.greenBorder : OceanicColors.redBorder,
        ),
      ),
      child: Row(
        children: [
          Icon(
            ok ? Icons.check_circle_rounded : Icons.cancel_rounded,
            size: 17,
            color: ok ? OceanicColors.green : OceanicColors.red,
          ),
          const SizedBox(width: 8),
          Expanded(
            child: Text(
              title,
              style: const TextStyle(
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
                color: OceanicColors.textPrimary,
              ),
            ),
          ),
          Text(
            status,
            style: TextStyle(
              fontSize: 10.5,
              fontWeight: FontWeight.w700,
              color: ok ? OceanicColors.greenDark : OceanicColors.red,
            ),
          ),
        ],
      ),
    );
  }
}
