import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../core/app_widgets.dart';
import '../../core/brand_widgets.dart';
import '../../core/theme.dart';

class WelcomeScreen extends StatelessWidget {
  const WelcomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.white,
      body: MaritimePageBg(
        child: SafeArea(
          bottom: false,
          child: Column(
            children: [
              // Light wavy sky-blue header with wordmark & white bordered pills.
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 12, 20, 14),
                child: Row(
                  children: [
                    const OceanicHeaderWordmark(height: 19, white: false),
                    const Spacer(),
                    _HeaderPill(
                      icon: Icons.headset_mic_outlined,
                      label: 'Bantuan',
                      onTap: () => _showAdminContact(context),
                    ),
                    const SizedBox(width: 8),
                    const _HeaderPill(
                      icon: Icons.language_rounded,
                      label: 'ID',
                    ),
                  ],
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Rounded photo carousel peeking next card on right.
                      SizedBox(
                        height: 158,
                        child: ListView(
                          scrollDirection: Axis.horizontal,
                          padding: const EdgeInsets.symmetric(horizontal: 20),
                          children: const [
                            _WelcomePhotoCard(
                              asset: 'assets/ui/Kapal berlayar.png',
                              width: 304,
                            ),
                            SizedBox(width: 12),
                            _WelcomePhotoCard(
                              asset: 'assets/ui/Kapal bongkar muat.png',
                              width: 280,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 22),

                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 20),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Fitur Utama',
                              style: TextStyle(
                                fontSize: 14.5,
                                fontWeight: FontWeight.w800,
                                color: OceanicColors.textDark,
                              ),
                            ),
                            const SizedBox(height: 12),
                            // Soft #F1F5FD tray with 4 white square rounded icon cards.
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 10,
                                vertical: 16,
                              ),
                              decoration: BoxDecoration(
                                color: const Color(0xFFF1F5FD),
                                borderRadius: BorderRadius.circular(22),
                              ),
                              child: Row(
                                children: [
                                  _FeatureSquareItem(
                                    icon: Icons.location_on_outlined,
                                    label: 'Live Map',
                                    onTap: () => showOceanicSnack(
                                      context,
                                      'Masuk terlebih dahulu untuk membuka Live Map kapal.',
                                    ),
                                  ),
                                  _FeatureSquareItem(
                                    icon: Icons.warning_amber_rounded,
                                    label: 'SOS',
                                    onTap: () => context.push('/sos'),
                                  ),
                                  _FeatureSquareItem(
                                    icon: Icons.auto_awesome_outlined,
                                    label: 'AI',
                                    onTap: () => showOceanicSnack(
                                      context,
                                      'Pemindai ikan AI aktif di akun Kru setelah login.',
                                    ),
                                  ),
                                  _FeatureSquareItem(
                                    icon: Icons.cloud_outlined,
                                    label: 'Cuaca Laut',
                                    onTap: () => context.push('/cuaca'),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 28),
                            OceanicPrimaryButton(
                              label: 'Masuk',
                              height: 50,
                              onPressed: () => context.go('/login'),
                            ),
                            const SizedBox(height: 14),
                            Center(
                              child: Column(
                                children: [
                                  const Text(
                                    'Ada Kendala?',
                                    style: TextStyle(
                                      fontSize: 12.2,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  GestureDetector(
                                    onTap: () => _showAdminContact(context),
                                    child: const Text(
                                      'Hubungi Admin',
                                      style: TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w800,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 52),
                    ],
                  ),
                ),
              ),
              // Bottom rounded tray Layanan Lainnya.
              Container(
                width: double.infinity,
                decoration: const BoxDecoration(
                  color: Color(0xFFF1F5FD),
                  borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
                ),
                padding: EdgeInsets.fromLTRB(
                  20,
                  20,
                  20,
                  18 + MediaQuery.paddingOf(context).bottom,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Text(
                      'Layanan Lainnya',
                      style: TextStyle(
                        fontSize: 14.5,
                        fontWeight: FontWeight.w800,
                        color: OceanicColors.textDark,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        _ServiceSquareTile(
                          icon: Icons.menu_book_outlined,
                          label: 'Panduan',
                          onTap: () => _showInfoSheet(
                            context,
                            'Panduan Aplikasi',
                            'Gunakan ID Nahkoda (555-001) atau Kru (333-001) untuk memantau pelayaran, mencatat tangkapan AI, dan mengirim sinyal darurat SOS.',
                          ),
                        ),
                        const SizedBox(width: 9),
                        _ServiceSquareTile(
                          icon: Icons.assignment_turned_in_outlined,
                          label: 'Dokumen\nWajib',
                          onTap: () => _showInfoSheet(
                            context,
                            'Dokumen Wajib Berlayar',
                            'SIPI, Pas Besar, Sertifikat ANT-IV, BST, Buku Pelaut, dan BPJS Ketenagakerjaan Kru aktif.',
                          ),
                        ),
                        const SizedBox(width: 9),
                        _ServiceSquareTile(
                          icon: Icons.anchor_rounded,
                          label: 'Info\nPelabuhan',
                          onTap: () => _showInfoSheet(
                            context,
                            'Pelabuhan Perikanan Cilacap',
                            'Posko Operasi Aktif 24 Jam · Kanal Darurat VHF Ch-16 · Mercusuar Apung MA-01 hingga MA-06.',
                          ),
                        ),
                        const SizedBox(width: 9),
                        _ServiceSquareTile(
                          icon: Icons.chat_bubble_outline_rounded,
                          label: 'Hubungi\nAdmin',
                          onTap: () => _showAdminContact(context),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    Center(
                      child: GestureDetector(
                        onTap: () => _showInfoSheet(
                          context,
                          'Tentang Oceanic Sails',
                          'Oceanic Sails Mobile V.1.0 membantu Nahkoda dan Kru mencatat hasil tangkapan, memantau cuaca & posisi kapal via Mercusuar Apung, serta menjaga keselamatan di laut.',
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.info_outline_rounded,
                              size: 16,
                              color: OceanicColors.navy,
                            ),
                            SizedBox(width: 6),
                            Text(
                              'Tentang aplikasi',
                              style: TextStyle(
                                fontSize: 12.2,
                                fontWeight: FontWeight.w500,
                                color: OceanicColors.textBody,
                              ),
                            ),
                          ],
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
    );
  }

  void _showAdminContact(BuildContext context) {
    _showInfoSheet(
      context,
      'Hubungi Admin Pelabuhan',
      'Posko PPS Cilacap · Admin Sari\nTelepon / WA: (0282) 534-210 / 0811-2650-001\nKanal Radio Darurat: VHF CH-16',
    );
  }

  void _showInfoSheet(BuildContext context, String title, String message) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(24, 16, 24, 28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 44,
                height: 4,
                decoration: BoxDecoration(
                  color: OceanicColors.borderStrong,
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
            ),
            const SizedBox(height: 18),
            Text(
              title,
              style: const TextStyle(
                fontSize: 17,
                fontWeight: FontWeight.w700,
                color: OceanicColors.navy,
              ),
            ),
            const SizedBox(height: 10),
            Text(
              message,
              style: const TextStyle(
                fontSize: 13.5,
                height: 1.5,
                color: OceanicColors.textBody,
              ),
            ),
            const SizedBox(height: 20),
            OceanicPrimaryButton(
              label: 'Tutup',
              onPressed: () => Navigator.of(ctx).pop(),
              height: 46,
            ),
          ],
        ),
      ),
    );
  }
}

class _HeaderPill extends StatelessWidget {
  const _HeaderPill({
    required this.icon,
    required this.label,
    this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 7),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: const Color(0xFFD0DCEB)),
          boxShadow: const [
            BoxShadow(
              color: Color(0x0D0F172A),
              blurRadius: 6,
              offset: Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 15, color: OceanicColors.navy),
            const SizedBox(width: 5),
            Text(
              label,
              style: const TextStyle(
                color: OceanicColors.textDark,
                fontSize: 11.5,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _WelcomePhotoCard extends StatelessWidget {
  const _WelcomePhotoCard({required this.asset, required this.width});

  final String asset;
  final double width;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: width,
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        boxShadow: OceanicShadows.card,
      ),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(20),
        child: Image.asset(
          asset,
          fit: BoxFit.cover,
        ),
      ),
    );
  }
}

class _FeatureSquareItem extends StatelessWidget {
  const _FeatureSquareItem({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 52,
              height: 52,
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(15),
                boxShadow: const [
                  BoxShadow(
                    color: Color(0x0E0F172A),
                    blurRadius: 8,
                    offset: Offset(0, 3),
                  ),
                ],
              ),
              child: Icon(icon, color: OceanicColors.navy, size: 24),
            ),
            const SizedBox(height: 8),
            Text(
              label,
              textAlign: TextAlign.center,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                fontSize: 11,
                fontWeight: FontWeight.w500,
                color: OceanicColors.textDark,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ServiceSquareTile extends StatelessWidget {
  const _ServiceSquareTile({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(16),
        child: Container(
          height: 88,
          padding: const EdgeInsets.symmetric(horizontal: 4, vertical: 10),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
            boxShadow: const [
              BoxShadow(
                color: Color(0x0A0F172A),
                blurRadius: 6,
                offset: Offset(0, 2),
              ),
            ],
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, color: OceanicColors.navy, size: 22),
              const SizedBox(height: 6),
              Text(
                label,
                textAlign: TextAlign.center,
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 10.2,
                  fontWeight: FontWeight.w500,
                  color: OceanicColors.textDark,
                  height: 1.18,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
