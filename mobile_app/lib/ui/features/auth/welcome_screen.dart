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
      body: SafeArea(
        top: false,
        child: Column(
          children: [
            Expanded(
              child: SingleChildScrollView(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    _WelcomeHeader(),
                    const SizedBox(height: 22),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 22),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Fitur Utama',
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w700,
                              color: OceanicColors.navy,
                            ),
                          ),
                          const SizedBox(height: 10),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 14,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(18),
                              border: Border.all(color: OceanicColors.border),
                              boxShadow: OceanicShadows.card,
                            ),
                            child: Row(
                              children: [
                                _FeatureShortcut(
                                  icon: Icons.location_on_rounded,
                                  label: 'Live Map',
                                  bg: OceanicColors.blueSoft,
                                  fg: OceanicColors.primary,
                                  onTap: () => showOceanicSnack(
                                    context,
                                    'Masuk terlebih dahulu untuk membuka Live Map kapal.',
                                  ),
                                ),
                                _FeatureShortcut(
                                  icon: Icons.sos_rounded,
                                  label: 'SOS',
                                  bg: OceanicColors.redBg,
                                  fg: OceanicColors.red,
                                  onTap: () => context.push('/sos'),
                                ),
                                _FeatureShortcut(
                                  icon: Icons.document_scanner_rounded,
                                  label: 'AI',
                                  bg: OceanicColors.cyanBg,
                                  fg: OceanicColors.cyan,
                                  onTap: () => showOceanicSnack(
                                    context,
                                    'Pemindai ikan AI aktif di akun Kru setelah login.',
                                  ),
                                ),
                                _FeatureShortcut(
                                  icon: Icons.water_rounded,
                                  label: 'Cuaca Laut',
                                  bg: OceanicColors.greenBg,
                                  fg: OceanicColors.greenDark,
                                  onTap: () => context.push('/cuaca'),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 24),
                          OceanicPrimaryButton(
                            label: 'Masuk',
                            onPressed: () => context.go('/login'),
                          ),
                          const SizedBox(height: 14),
                          Center(
                            child: Column(
                              children: [
                                const Text(
                                  'Ada Kendala?',
                                  style: TextStyle(
                                    fontSize: 12.5,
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
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.primary,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 28),
                    Container(
                      width: double.infinity,
                      color: const Color(0xFFF3F6FB),
                      padding: const EdgeInsets.fromLTRB(22, 20, 22, 24),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Layanan Lainnya',
                            style: TextStyle(
                              fontSize: 15,
                              fontWeight: FontWeight.w700,
                              color: OceanicColors.navy,
                            ),
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              _ServiceTile(
                                icon: Icons.menu_book_rounded,
                                label: 'Panduan',
                                onTap: () => _showInfoSheet(
                                  context,
                                  'Panduan Aplikasi',
                                  'Gunakan ID Nahkoda (555-001) atau Kru (333-001) untuk memantau pelayaran, mencatat tangkapan AI, dan mengirim sinyal darurat SOS.',
                                ),
                              ),
                              const SizedBox(width: 8),
                              _ServiceTile(
                                icon: Icons.folder_shared_rounded,
                                label: 'Dokumen\nWajib',
                                onTap: () => _showInfoSheet(
                                  context,
                                  'Dokumen Wajib Berlayar',
                                  'SIPI, Pas Besar, Sertifikat ANT-IV, BST, Buku Pelaut, dan BPJS Ketenagakerjaan Kru aktif.',
                                ),
                              ),
                              const SizedBox(width: 8),
                              _ServiceTile(
                                icon: Icons.anchor_rounded,
                                label: 'Info\nPelabuhan',
                                onTap: () => _showInfoSheet(
                                  context,
                                  'Pelabuhan Perikanan Cilacap',
                                  'Posko Operasi Aktif 24 Jam · Kanal Darurat VHF Ch-16 · Mercusuar Apung MA-01 hingga MA-06.',
                                ),
                              ),
                              const SizedBox(width: 8),
                              _ServiceTile(
                                icon: Icons.support_agent_rounded,
                                label: 'Hubungi\nAdmin',
                                onTap: () => _showAdminContact(context),
                              ),
                            ],
                          ),
                          const SizedBox(height: 18),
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
                                    size: 15,
                                    color: OceanicColors.textSecondary,
                                  ),
                                  SizedBox(width: 6),
                                  Text(
                                    'Tentang aplikasi',
                                    style: TextStyle(
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w500,
                                      color: OceanicColors.textSecondary,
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
          ],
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

class _WelcomeHeader extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 282,
      child: Stack(
        children: [
          Positioned(
            top: 0,
            left: 0,
            right: 0,
            height: 204,
            child: ClipRRect(
              borderRadius: const BorderRadius.vertical(bottom: Radius.circular(26)),
              child: Container(
                decoration: const BoxDecoration(gradient: OceanicGradients.loginBlue),
                child: Stack(
                  children: [
                    Positioned.fill(
                      child: Opacity(
                        opacity: 0.10,
                        child: Image.asset(
                          'assets/ui/batik-login.png',
                          fit: BoxFit.cover,
                        ),
                      ),
                    ),
                    Positioned(
                      right: -30,
                      top: -40,
                      child: Container(
                        width: 150,
                        height: 150,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: Colors.white.withValues(alpha: 0.08),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          SafeArea(
            bottom: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(20, 12, 20, 0),
              child: Row(
                children: [
                  const OceanicHeaderWordmark(height: 24, white: true),
                  const Spacer(),
                  _HeaderBadge(
                    icon: Icons.help_outline_rounded,
                    label: 'Bantuan',
                    onTap: () => showOceanicSnack(
                      context,
                      'Hubungi Posko PPS Cilacap di kanal VHF CH-16.',
                    ),
                  ),
                  const SizedBox(width: 8),
                  const _HeaderBadge(
                    icon: Icons.language_rounded,
                    label: 'ID',
                  ),
                ],
              ),
            ),
          ),
          Positioned(
            top: 102,
            left: 0,
            right: 0,
            height: 168,
            child: ListView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 20),
              children: const [
                _PromoBannerCard(
                  title: 'Pantau Pelayaran\nSecara Real-Time',
                  subtitle: 'Terhubung Mercusuar Apung MA-02',
                  asset: 'assets/ui/Kapal berlayar.png',
                  colors: [Color(0xFF0E3A8A), Color(0xFF1D6EF2)],
                ),
                SizedBox(width: 12),
                _PromoBannerCard(
                  title: 'Catat Tangkapan\nCepat dengan AI',
                  subtitle: 'Bisa digunakan offline di tengah laut',
                  asset: 'assets/ui/Kapal bongkar muat.png',
                  colors: [Color(0xFF0F5132), Color(0xFF16A34A)],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _HeaderBadge extends StatelessWidget {
  const _HeaderBadge({required this.icon, required this.label, this.onTap});

  final IconData icon;
  final String label;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        decoration: BoxDecoration(
          color: Colors.white.withValues(alpha: 0.16),
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: Colors.white.withValues(alpha: 0.25)),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 14, color: Colors.white),
            const SizedBox(width: 4),
            Text(
              label,
              style: const TextStyle(
                color: Colors.white,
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

class _PromoBannerCard extends StatelessWidget {
  const _PromoBannerCard({
    required this.title,
    required this.subtitle,
    required this.asset,
    required this.colors,
  });

  final String title;
  final String subtitle;
  final String asset;
  final List<Color> colors;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 312,
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        borderRadius: BorderRadius.circular(20),
        gradient: LinearGradient(
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
          colors: colors,
        ),
        boxShadow: OceanicShadows.card,
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 16,
                    fontWeight: FontWeight.w700,
                    color: Colors.white,
                    height: 1.25,
                  ),
                ),
                const SizedBox(height: 8),
                Text(
                  subtitle,
                  style: TextStyle(
                    fontSize: 11.5,
                    color: Colors.white.withValues(alpha: 0.88),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(width: 10),
          ClipRRect(
            borderRadius: BorderRadius.circular(14),
            child: Image.asset(
              asset,
              width: 92,
              height: 112,
              fit: BoxFit.cover,
            ),
          ),
        ],
      ),
    );
  }
}

class _FeatureShortcut extends StatelessWidget {
  const _FeatureShortcut({
    required this.icon,
    required this.label,
    required this.bg,
    required this.fg,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final Color bg;
  final Color fg;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 4),
          child: Column(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: bg,
                  shape: BoxShape.circle,
                ),
                child: Icon(icon, color: fg, size: 24),
              ),
              const SizedBox(height: 6),
              Text(
                label,
                textAlign: TextAlign.center,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: OceanicColors.textDark,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ServiceTile extends StatelessWidget {
  const _ServiceTile({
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
        child: Container(
          height: 92,
          padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 10),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: OceanicColors.border),
            boxShadow: OceanicShadows.soft,
          ),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, color: OceanicColors.navy, size: 22),
              const SizedBox(height: 6),
              Text(
                label,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 10.5,
                  fontWeight: FontWeight.w600,
                  color: OceanicColors.navy,
                  height: 1.2,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
