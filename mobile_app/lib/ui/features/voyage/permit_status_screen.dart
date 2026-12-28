import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/oceanic_illustrations.dart';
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
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 2, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Compact demo state switcher to inspect all 3 states.
                      Container(
                        padding: const EdgeInsets.all(5),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(14),
                          border: Border.all(color: OceanicColors.border),
                        ),
                        child: Row(
                          children: [
                            _StateTab(
                              'Menunggu',
                              !isRejected && !isApproved,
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

                      // Hero Banner (blue gradient on Menunggu per Image 5!).
                      ClipRRect(
                        borderRadius: BorderRadius.circular(22),
                        child: Container(
                          width: double.infinity,
                          decoration: BoxDecoration(
                            gradient: isRejected
                                ? OceanicGradients.heroRed
                                : isApproved
                                    ? OceanicGradients.heroGreen
                                    : OceanicGradients.heroBlue,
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
                                  children: [
                                    Row(
                                      children: [
                                        Container(
                                          width: 50,
                                          height: 50,
                                          decoration: const BoxDecoration(
                                            color: Colors.white,
                                            shape: BoxShape.circle,
                                          ),
                                          child: Icon(
                                            isRejected
                                                ? Icons.close_rounded
                                                : isApproved
                                                    ? Icons.check_rounded
                                                    : Icons.schedule_rounded,
                                            color: isRejected
                                                ? OceanicColors.red
                                                : isApproved
                                                    ? OceanicColors.greenDark
                                                    : OceanicColors.navy,
                                            size: 27,
                                          ),
                                        ),
                                        const SizedBox(width: 14),
                                        Expanded(
                                          child: Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.start,
                                            children: [
                                              Text(
                                                isRejected
                                                    ? 'Izin Berlayar Ditolak'
                                                    : isApproved
                                                        ? 'Izin Disetujui · Siap Berlayar'
                                                        : 'Menunggu persetujuan admin',
                                                style: const TextStyle(
                                                  color: Colors.white,
                                                  fontSize: 15.5,
                                                  fontWeight: FontWeight.w800,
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
                                                  fontSize: 11.8,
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
                                        color: Colors.white
                                            .withValues(alpha: 0.14),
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
                                                    fontSize: 12.2,
                                                    fontWeight: FontWeight.w800,
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),
                                          Column(
                                            crossAxisAlignment:
                                                CrossAxisAlignment.end,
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
                                                  fontSize: 12.2,
                                                  fontWeight: FontWeight.w800,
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
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),

                      if (!isRejected && !isApproved) ...[
                        // 5-step vertical Riwayat Proses timeline (Image 5).
                        OceanicCard(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: const [
                              Text(
                                'Riwayat Proses',
                                style: TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w800,
                                  color: OceanicColors.textDark,
                                ),
                              ),
                              SizedBox(height: 14),
                              _VerticalTimelineStep(
                                title: 'Pengajuan dikirim',
                                subtitle: '26 Des · 16.40',
                                mode: _TimelineMode.done,
                              ),
                              _VerticalTimelineStep(
                                title: 'Diterima sistem',
                                subtitle: '26 Des · 16.40',
                                mode: _TimelineMode.done,
                              ),
                              _VerticalTimelineStep(
                                title: 'Ditinjau admin',
                                subtitle: 'Sedang diproses · Admin Sari',
                                mode: _TimelineMode.active,
                              ),
                              _VerticalTimelineStep(
                                title: 'Keputusan izin',
                                subtitle: 'Disetujui atau perlu perbaikan',
                                mode: _TimelineMode.pendingDoc,
                              ),
                              _VerticalTimelineStep(
                                title: 'QR Laik Laut terbit',
                                subtitle: 'Otomatis setelah disetujui',
                                mode: _TimelineMode.locked,
                                isLast: true,
                              ),
                            ],
                          ),
                        ),
                      ] else ...[
                        // Horizontal straight stepper for Ditolak (halo ring) & Disetujui.
                        OceanicCard(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'Tahapan Pengajuan',
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w800,
                                  color: OceanicColors.textDark,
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
                                        : 'Disetujui',
                                    done: isApproved,
                                    failed: isRejected,
                                    isLast: true,
                                    leftColor: isRejected
                                        ? OceanicColors.red
                                        : OceanicColors.primary,
                                    circleKey: const ValueKey('permit_circle_2'),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                      const SizedBox(height: 14),

                      // Rejected Reason Breakdown.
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
                                        fontWeight: FontWeight.w800,
                                        color: OceanicColors.textDark,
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
                              const _CheckStatusLine(
                                'BPJS Kru (Andi Pratama)',
                                'Habis 12 Des',
                                ok: false,
                              ),
                              const SizedBox(height: 8),
                              const _CheckStatusLine(
                                '5 Syarat kapal & keselamatan lainnya',
                                'Terverifikasi',
                                ok: true,
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 14),
                      ],

                      // Ringkasan Pengajuan.
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Ringkasan Pengajuan',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w800,
                                color: OceanicColors.textDark,
                              ),
                            ),
                            const SizedBox(height: 6),
                            const InfoKeyValueRow(
                              label: 'Kapal',
                              value: 'KM Samudra Jaya',
                            ),
                            const InfoKeyValueRow(
                              label: 'Berangkat',
                              value: 'Sabtu, 5 Des · 05.30',
                            ),
                            const InfoKeyValueRow(
                              label: 'Tujuan',
                              value: 'Zona Tangkap A',
                            ),
                            if (!isRejected && !isApproved) ...[
                              const InfoKeyValueRow(
                                label: 'Kru',
                                value: '6 orang',
                              ),
                              const InfoKeyValueRow(
                                label: 'Perbekalan',
                                value: 'BBM 1.200 L · Es 3 ton',
                                showDivider: false,
                              ),
                            ] else ...[
                              const InfoKeyValueRow(
                                label: 'Awak & Perbekalan',
                                value: '6 Kru · BBM 1.200 L',
                              ),
                              const InfoKeyValueRow(
                                label: 'Waktu Keputusan',
                                value: '26 Des · 17.15 WIB',
                                showDivider: false,
                              ),
                            ],
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Info banner (Image 5 Sambil menunggu).
                      if (!isRejected && !isApproved) ...[
                        Container(
                          padding: const EdgeInsets.all(14),
                          decoration: BoxDecoration(
                            color: const Color(0xFFEAF2FE),
                            borderRadius: BorderRadius.circular(16),
                          ),
                          child: const Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Icon(
                                Icons.info_outline_rounded,
                                color: OceanicColors.primary,
                                size: 20,
                              ),
                              SizedBox(width: 10),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Sambil menunggu',
                                      style: TextStyle(
                                        fontSize: 12.2,
                                        fontWeight: FontWeight.w800,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                    SizedBox(height: 2),
                                    Text(
                                      'Kapal belum boleh meninggalkan pelabuhan.',
                                      style: TextStyle(
                                        fontSize: 11.4,
                                        color: OceanicColors.textBody,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 16),
                      ],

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
                          label: 'Hubungi Admin',
                          icon: Icons.headset_mic_outlined,
                          onPressed: () => showOceanicSnack(
                            context,
                            'Menghubungi Admin Sari di Posko PPS Cilacap.',
                          ),
                        ),
                        const SizedBox(height: 12),
                        Center(
                          child: GestureDetector(
                            onTap: () => showOceanicSnack(
                              context,
                              'Pengajuan IZN-2026-1226-018 siap dibatalkan bila diperlukan.',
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

enum _TimelineMode { done, active, pendingDoc, locked }

class _VerticalTimelineStep extends StatelessWidget {
  const _VerticalTimelineStep({
    required this.title,
    required this.subtitle,
    required this.mode,
    this.isLast = false,
  });

  final String title;
  final String subtitle;
  final _TimelineMode mode;
  final bool isLast;

  @override
  Widget build(BuildContext context) {
    Widget circle;
    if (mode == _TimelineMode.done) {
      circle = Container(
        width: 28,
        height: 28,
        decoration: const BoxDecoration(
          color: OceanicColors.primary,
          shape: BoxShape.circle,
        ),
        child: const Icon(Icons.check_rounded, size: 16, color: Colors.white),
      );
    } else if (mode == _TimelineMode.active) {
      circle = Container(
        width: 28,
        height: 28,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: Colors.white,
          shape: BoxShape.circle,
          border: Border.all(color: OceanicColors.primary, width: 2.5),
        ),
        child: Container(
          width: 9,
          height: 9,
          decoration: const BoxDecoration(
            color: OceanicColors.primary,
            shape: BoxShape.circle,
          ),
        ),
      );
    } else if (mode == _TimelineMode.pendingDoc) {
      circle = Container(
        width: 28,
        height: 28,
        decoration: const BoxDecoration(
          color: Color(0xFFEEF2F6),
          shape: BoxShape.circle,
        ),
        child: const Icon(
          Icons.description_outlined,
          size: 14,
          color: OceanicColors.textMuted,
        ),
      );
    } else {
      circle = Container(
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
      );
    }

    final lineColor = mode == _TimelineMode.done
        ? OceanicColors.primary
        : const Color(0xFFE2E8F0);

    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            width: 30,
            child: Column(
              children: [
                circle,
                if (!isLast)
                  Expanded(
                    child: Container(
                      width: 2.2,
                      color: lineColor,
                    ),
                  ),
              ],
            ),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Padding(
              padding: EdgeInsets.only(bottom: isLast ? 2 : 18, top: 2),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: TextStyle(
                      fontSize: 12.8,
                      fontWeight: FontWeight.w700,
                      color: (mode == _TimelineMode.done ||
                              mode == _TimelineMode.active)
                          ? OceanicColors.textDark
                          : OceanicColors.textMuted,
                    ),
                  ),
                  const SizedBox(height: 1),
                  Text(
                    subtitle,
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: mode == _TimelineMode.active
                          ? FontWeight.w600
                          : FontWeight.w400,
                      color: mode == _TimelineMode.active
                          ? OceanicColors.primary
                          : OceanicColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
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
