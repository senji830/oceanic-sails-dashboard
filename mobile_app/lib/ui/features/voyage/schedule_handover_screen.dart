import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class ScheduleHandoverScreen extends StatelessWidget {
  const ScheduleHandoverScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final confirmed = store.scheduleConfirmed;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Penyerahan Jadwal',
                subtitle: 'Nakhoda & Awak Kru · Penugasan dari Admin',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  child: Column(
                    children: [
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          gradient: confirmed
                              ? OceanicGradients.heroGreen
                              : OceanicGradients.heroBlue,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  confirmed
                                      ? 'PENUGASAN DIKONFIRMASI'
                                      : 'NOTIFIKASI JADWAL BARU',
                                  style: const TextStyle(
                                    color: Colors.white70,
                                    fontSize: 10.5,
                                    fontWeight: FontWeight.w700,
                                    letterSpacing: 0.6,
                                  ),
                                ),
                                OceanicPill(
                                  label: confirmed ? 'Aktif' : 'Baru saja',
                                  backgroundColor:
                                      Colors.white.withValues(alpha: 0.2),
                                  foregroundColor: Colors.white,
                                  fontSize: 10,
                                ),
                              ],
                            ),
                            const SizedBox(height: 10),
                            Text(
                              confirmed
                                  ? 'Jadwal JDW-2612 Diterima'
                                  : 'Jadwal Melaut Diserahkan oleh Admin',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 18,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            const SizedBox(height: 4),
                            const Text(
                              'Penerima: Budi Santoso (Nakhoda) & 5 Awak Kru',
                              style: TextStyle(
                                color: Colors.white70,
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                const Text(
                                  'Detail Jadwal Penugasan Admin',
                                  style: TextStyle(
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w700,
                                    color: OceanicColors.textPrimary,
                                  ),
                                ),
                                OceanicPill(
                                  label: 'JDW-2612',
                                  backgroundColor: OceanicColors.blueSoft,
                                  foregroundColor: OceanicColors.primary,
                                  fontSize: 10,
                                ),
                              ],
                            ),
                            const SizedBox(height: 10),
                            const InfoKeyValueRow(
                              label: 'Kapal Penugasan',
                              value: 'KM Samudra Jaya (KPL-014 · GT 48)',
                            ),
                            const InfoKeyValueRow(
                              label: 'Rencana Berangkat',
                              value: 'Sabtu, 5 Des 2026 · 05.30 WIB',
                            ),
                            const InfoKeyValueRow(
                              label: 'Durasi & Target',
                              value: '5 Hari · Target 1.500 kg',
                            ),
                            const InfoKeyValueRow(
                              label: 'Zona Penugasan',
                              value: 'Zona Tangkap A & B (Selatan Cilacap)',
                            ),
                            const InfoKeyValueRow(
                              label: 'Perbekalan Standar',
                              value: 'BBM 1.200 L · Es 3 ton · Air 400 L',
                            ),
                            const InfoKeyValueRow(
                              label: 'Diserahkan Oleh',
                              value: 'Admin Sari · Posko Cilacap',
                              showDivider: false,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),
                      if (!confirmed)
                        OceanicPrimaryButton(
                          label: 'Ok · Konfirmasi Terima Jadwal',
                          icon: Icons.check_circle_outline_rounded,
                          onPressed: () {
                            store.confirmSchedule();
                            showOceanicSnack(
                              context,
                              'Jadwal JDW-2612 dikonfirmasi. Lanjutkan ceklis kesiapan.',
                            );
                          },
                        )
                      else ...[
                        OceanicPrimaryButton(
                          label: 'Lanjut Ceklis Kesiapan Kapal',
                          icon: Icons.checklist_rounded,
                          color: OceanicColors.greenDark,
                          onPressed: () => context.push('/pelayaran/checklist'),
                        ),
                        const SizedBox(height: 10),
                        OceanicSecondaryButton(
                          label: 'Kembali ke Pelayaran',
                          onPressed: () => context.go('/pelayaran'),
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
