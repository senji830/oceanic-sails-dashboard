import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:qr_flutter/qr_flutter.dart';

import '../../../app.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class QrLaikLautScreen extends StatelessWidget {
  const QrLaikLautScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Laik Laut',
                subtitle: 'Izin berlayar disetujui admin',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    children: [
                      // Approved Green Hero Banner.
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          gradient: OceanicGradients.heroGreen,
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: const BoxDecoration(
                                color: Colors.white,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.check_rounded,
                                color: OceanicColors.greenDark,
                                size: 28,
                              ),
                            ),
                            const SizedBox(width: 14),
                            const Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Izin Disetujui · Siap Berlayar',
                                    style: TextStyle(
                                      color: Colors.white,
                                      fontSize: 15.5,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                  SizedBox(height: 2),
                                  Text(
                                    'SPB-2026-089 · Pelabuhan Perikanan Cilacap',
                                    style: TextStyle(
                                      color: Color(0xFFDCFCE7),
                                      fontSize: 11.5,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),

                      // Digital Ticket Card with Real Scannable QR Code.
                      OceanicCard(
                        radius: 24,
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          children: [
                            const Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'QR CODE LAIK LAUT',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 12,
                                      fontWeight: FontWeight.w700,
                                      letterSpacing: 0.8,
                                      color: OceanicColors.navy,
                                    ),
                                  ),
                                ),
                                SizedBox(width: 8),
                                OceanicPill(
                                  label: 'AKTIF',
                                  backgroundColor: OceanicColors.greenBg,
                                  foregroundColor: OceanicColors.greenDark,
                                  dotColor: OceanicColors.green,
                                ),
                              ],
                            ),
                            const SizedBox(height: 18),
                            Container(
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                color: OceanicColors.surfaceMuted,
                                borderRadius: BorderRadius.circular(20),
                                border: Border.all(
                                  color: OceanicColors.blueBorder,
                                  width: 1.5,
                                ),
                              ),
                              child: QrImageView(
                                data:
                                    'OCEANIC-SAILS|SPB-2026-089|KPL-014|KM-SAMUDRA-JAYA|ZONA-A|2026-12-05',
                                version: QrVersions.auto,
                                size: 196,
                                eyeStyle: const QrEyeStyle(
                                  eyeShape: QrEyeShape.square,
                                  color: OceanicColors.navy,
                                ),
                                dataModuleStyle: const QrDataModuleStyle(
                                  dataModuleShape: QrDataModuleShape.square,
                                  color: OceanicColors.navyDeep,
                                ),
                              ),
                            ),
                            const SizedBox(height: 16),
                            const Text(
                              'KM Samudra Jaya',
                              style: TextStyle(
                                fontSize: 19,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.navy,
                              ),
                            ),
                            const SizedBox(height: 4),
                            const Text(
                              'Nahkoda: Budi · Berangkat 5 Des 2026 · 05.30',
                              style: TextStyle(
                                fontSize: 12,
                                color: OceanicColors.textBody,
                              ),
                            ),
                            const SizedBox(height: 8),
                            const OceanicPill(
                              label: 'ID: KPL-014 · GT 48 · Zona A',
                              backgroundColor: OceanicColors.blueSoft,
                              foregroundColor: Color(0xFF1D4ED8),
                            ),
                            const SizedBox(height: 18),
                            const Divider(
                              height: 1,
                              color: OceanicColors.borderStrong,
                            ),
                            const SizedBox(height: 6),
                            const InfoKeyValueRow(
                              label: 'Disetujui oleh',
                              value: 'Admin Pelabuhan',
                            ),
                            const InfoKeyValueRow(
                              label: 'Berlaku sampai',
                              value: '6 Des 2026 · 05.30 WIB',
                              valueColor: OceanicColors.greenDark,
                            ),
                            const InfoKeyValueRow(
                              label: 'Awak & Kelayakan',
                              value: '6 Orang · 18/18 Item OK',
                              showDivider: false,
                            ),
                            const SizedBox(height: 12),
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: OceanicColors.blueSurface,
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(
                                  color: OceanicColors.blueBorder,
                                ),
                              ),
                              child: const Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Icon(
                                    Icons.info_rounded,
                                    color: OceanicColors.primary,
                                    size: 18,
                                  ),
                                  SizedBox(width: 8),
                                  Expanded(
                                    child: Text(
                                      'Pemeriksaan Dermaga: Tunjukkan QR ini kepada petugas pelabuhan saat pemeriksaan sebelum kapal lepas sandar.',
                                      style: TextStyle(
                                        fontSize: 11.2,
                                        color: OceanicColors.textBody,
                                        height: 1.4,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),
                      OceanicPrimaryButton(
                        label: 'Simpan ke Galeri',
                        icon: Icons.download_rounded,
                        onPressed: () => showOceanicSnack(
                          context,
                          'QR Code Laik Laut SPB-2026-089 disimpan (simulasi).',
                        ),
                      ),
                      const SizedBox(height: 10),
                      OceanicSecondaryButton(
                        label: 'Kembali ke Beranda',
                        onPressed: () {
                          AppScope.of(context).selectMainTab(0);
                          context.go('/beranda');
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
