import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../data/seed_data.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

/// 2682:514, 2747:199 (Nakhoda), 2747:327 (Kru)
class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final user = store.currentUser ?? SeedData.demoAccounts.first;
    final isKru = user.role == UserRole.kru;

    return MaritimePageBg(
      child: SafeArea(
        bottom: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.only(bottom: 36),
          child: Column(
            children: [
              // Curved Hero Profile Header.
              Stack(
                clipBehavior: Clip.none,
                alignment: Alignment.bottomCenter,
                children: [
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.fromLTRB(20, 20, 20, 58),
                    decoration: const BoxDecoration(
                      gradient: OceanicGradients.heroBlue,
                      borderRadius: BorderRadius.vertical(
                        bottom: Radius.circular(30),
                      ),
                    ),
                    child: Column(
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            const Text(
                              'Profil Saya',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 19,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            IconButton(
                              onPressed: () => context.push('/notifikasi'),
                              icon: const Icon(
                                Icons.notifications_outlined,
                                color: Colors.white,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 10),
                        Container(
                          width: 82,
                          height: 82,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                            border: Border.all(
                              color: Colors.white.withValues(alpha: 0.4),
                              width: 4,
                            ),
                          ),
                          child: Text(
                            user.initials,
                            style: const TextStyle(
                              fontSize: 28,
                              fontWeight: FontWeight.w800,
                              color: OceanicColors.navy,
                            ),
                          ),
                        ),
                        const SizedBox(height: 12),
                        Text(
                          user.name,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 19,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          'ID ${user.id} · ${user.roleLabel}',
                          style: const TextStyle(
                            color: Color(0xFFDBEAFE),
                            fontSize: 12,
                          ),
                        ),
                        const SizedBox(height: 8),
                        OceanicPill(
                          label: user.vesselName,
                          backgroundColor: Colors.white.withValues(alpha: 0.18),
                          foregroundColor: Colors.white,
                          dotColor: const Color(0xFF4ADE80),
                        ),
                      ],
                    ),
                  ),
                  Positioned(
                    bottom: -36,
                    left: 20,
                    right: 20,
                    child: OceanicCard(
                      padding: const EdgeInsets.symmetric(
                        vertical: 14,
                        horizontal: 8,
                      ),
                      child: Row(
                        children: [
                          _ProfileStat('${user.totalVoyages}', 'Pelayaran'),
                          Container(
                            width: 1,
                            height: 30,
                            color: OceanicColors.divider,
                          ),
                          _ProfileStat(
                            '${FormatHelper.numberDot(user.totalCatchKg)} kg',
                            'Total Tangkapan',
                          ),
                          Container(
                            width: 1,
                            height: 30,
                            color: OceanicColors.divider,
                          ),
                          _ProfileStat(
                            '${user.activeDocs}/${user.totalDocs}',
                            'Dokumen Aktif',
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 54),

              // Menu List.
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 20),
                child: OceanicCard(
                  padding: EdgeInsets.zero,
                  child: Column(
                    children: [
                      _ProfileMenuRow(
                        icon: Icons.cloud_sync_rounded,
                        label: store.isServerConnected
                            ? 'Dashboard Admin (Terhubung)'
                            : 'Koneksi Dashboard Admin',
                        color: store.isServerConnected
                            ? OceanicColors.greenDark
                            : OceanicColors.primary,
                        onTap: () => context.push('/koneksi-admin'),
                      ),
                      _ProfileMenuRow(
                        icon: Icons.directions_boat_outlined,
                        label: 'Informasi Kapal',
                        onTap: () => context.push('/akun/kapal'),
                      ),
                      _ProfileMenuRow(
                        icon: Icons.dataset_outlined,
                        label: 'Tampilan Seluruh Data',
                        onTap: () => context.push('/akun/semua-data'),
                      ),
                      _ProfileMenuRow(
                        icon: Icons.bar_chart_rounded,
                        label: 'Laporan & Modal Operasional',
                        onTap: () => context.push('/keuangan'),
                      ),
                      _ProfileMenuRow(
                        icon: Icons.swap_horiz_rounded,
                        label: isKru
                            ? 'Beralih ke Mode Demo Nakhoda'
                            : 'Beralih ke Mode Demo Kru',
                        onTap: () {
                          store.switchRoleDemo();
                          context.go('/beranda');
                        },
                      ),
                      _ProfileMenuRow(
                        icon: Icons.lock_outline_rounded,
                        label: 'Ganti kata sandi',
                        onTap: () => context.push('/ganti-kata-sandi'),
                      ),
                      _ProfileMenuRow(
                        icon: Icons.help_outline_rounded,
                        label: 'Bantuan dan Hubungi Admin',
                        onTap: () => showOceanicSnack(
                          context,
                          'Posko Cilacap · Admin Sari · (0282) 534-210 · VHF CH-16',
                        ),
                      ),
                      _ProfileMenuRow(
                        icon: Icons.info_outline_rounded,
                        label: 'Tentang aplikasi',
                        onTap: () => showOceanicSnack(
                          context,
                          'Oceanic Sails Mobile V.1.0 · Pelabuhan Perikanan Cilacap',
                        ),
                      ),
                      _ProfileMenuRow(
                        icon: Icons.logout_rounded,
                        label: 'Keluar',
                        color: OceanicColors.red,
                        showDivider: false,
                        onTap: () {
                          store.logout();
                          context.go('/login');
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

class _ProfileStat extends StatelessWidget {
  const _ProfileStat(this.value, this.label);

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
              fontSize: 15,
              fontWeight: FontWeight.w800,
              color: OceanicColors.navy,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            textAlign: TextAlign.center,
            style: const TextStyle(
              fontSize: 10,
              color: OceanicColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}

class _ProfileMenuRow extends StatelessWidget {
  const _ProfileMenuRow({
    required this.icon,
    required this.label,
    required this.onTap,
    this.color = OceanicColors.navy,
    this.showDivider = true,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final Color color;
  final bool showDivider;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        InkWell(
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
            child: Row(
              children: [
                Container(
                  width: 34,
                  height: 34,
                  decoration: BoxDecoration(
                    color: color == OceanicColors.red
                        ? OceanicColors.redSoft
                        : OceanicColors.blueSurface,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Icon(icon, size: 18, color: color),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    label,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: color == OceanicColors.red
                          ? OceanicColors.red
                          : OceanicColors.textPrimary,
                    ),
                  ),
                ),
                Icon(
                  Icons.chevron_right_rounded,
                  color: color == OceanicColors.red
                      ? OceanicColors.red
                      : OceanicColors.textLight,
                ),
              ],
            ),
          ),
        ),
        if (showDivider) const Divider(height: 1, color: OceanicColors.divider),
      ],
    );
  }
}

class ShipInfoScreen extends StatelessWidget {
  const ShipInfoScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final user = AppScope.of(context).currentUser ?? SeedData.demoAccounts.first;
    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Informasi Kapal',
                subtitle: 'Detail Identitas & Sertifikasi',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    children: [
                      ClipRRect(
                        borderRadius: BorderRadius.circular(20),
                        child: Image.asset(
                          'assets/ui/Kapal berlayar.png',
                          width: double.infinity,
                          height: 170,
                          fit: BoxFit.cover,
                        ),
                      ),
                      const SizedBox(height: 16),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Identitas Kapal',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 6),
                            InfoKeyValueRow(
                              label: 'Nama Kapal',
                              value: user.vesselName,
                            ),
                            InfoKeyValueRow(
                              label: 'ID Kapal',
                              value: user.vesselId,
                            ),
                            InfoKeyValueRow(
                              label: 'No. Registrasi',
                              value: user.vesselReg,
                            ),
                            InfoKeyValueRow(
                              label: 'Gross Tonnage',
                              value: '${user.vesselGt} GT',
                            ),
                            const InfoKeyValueRow(
                              label: 'Alat Tangkap',
                              value: 'Purse Seine / Jaring Lingkar',
                            ),
                            const InfoKeyValueRow(
                              label: 'Pelabuhan Pangkalan',
                              value: 'PPS Cilacap',
                              showDivider: false,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Sertifikasi & Kontak',
                              style: TextStyle(
                                fontSize: 14,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 6),
                            InfoKeyValueRow(
                              label: user.roleLabel,
                              value: user.name,
                            ),
                            InfoKeyValueRow(
                              label: 'No. Telepon',
                              value: user.phone,
                            ),
                            InfoKeyValueRow(
                              label: 'Sertifikat',
                              value: user.certificate,
                              valueColor: OceanicColors.greenDark,
                              showDivider: false,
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
      ),
    );
  }
}

/// 2750:1489 & 2750:1595 Tampilan Seluruh Data
class AllDataScreen extends StatelessWidget {
  const AllDataScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final user = store.currentUser ?? SeedData.demoAccounts.first;
    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Tampilan Seluruh Data',
                subtitle: 'Profil · Jadwal · Zona & Tangki · Notifikasi',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    children: [
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              '1. Profil & Identitas Kapal',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.navy,
                              ),
                            ),
                            const SizedBox(height: 6),
                            InfoKeyValueRow(
                              label: 'Petugas Aktif',
                              value: '${user.name} (${user.id})',
                            ),
                            InfoKeyValueRow(
                              label: 'Kapal',
                              value:
                                  '${user.vesselName} · ${user.vesselId} · ${user.vesselGt} GT',
                            ),
                            InfoKeyValueRow(
                              label: 'Sertifikat',
                              value: user.certificate,
                              showDivider: false,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              '2. Jadwal, Kesiapan & Izin',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.navy,
                              ),
                            ),
                            const SizedBox(height: 6),
                            const InfoKeyValueRow(
                              label: 'Jadwal Aktif',
                              value: 'JDW-2612 · Sabtu, 5 Des 05.30',
                            ),
                            InfoKeyValueRow(
                              label: 'Checklist Kesiapan',
                              value:
                                  '${store.checklistDoneCount}/${store.checklist.length} Item OK',
                            ),
                            InfoKeyValueRow(
                              label: 'Status Izin',
                              value: store.permitStatus.name.toUpperCase(),
                              showDivider: false,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              '3. Data Tangkapan, Zona & Tangki',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.navy,
                              ),
                            ),
                            const SizedBox(height: 6),
                            InfoKeyValueRow(
                              label: 'Tangki Terisi',
                              value:
                                  '${store.filledTankCount} / ${store.tanks.length} Tangki',
                            ),
                            InfoKeyValueRow(
                              label: 'Total Berat Netto',
                              value:
                                  '${FormatHelper.numberDot(store.totalStoredCatchKg)} kg',
                            ),
                            InfoKeyValueRow(
                              label: 'Estimasi Aset',
                              value: FormatHelper.rupiah(
                                store.totalStoredAssetRp,
                              ),
                              valueColor: OceanicColors.greenDark,
                              showDivider: false,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              '4. Logistik & Sinkronisasi',
                              style: TextStyle(
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.navy,
                              ),
                            ),
                            const SizedBox(height: 6),
                            InfoKeyValueRow(
                              label: 'BBM / Es / Air',
                              value:
                                  '${store.fuelLiters} L / ${store.iceKg} kg / ${store.waterLiters} L',
                            ),
                            InfoKeyValueRow(
                              label: 'Antrean Sinkronisasi',
                              value: '${store.pendingSyncCount} data',
                            ),
                            InfoKeyValueRow(
                              label: 'Notifikasi Belum Baca',
                              value: '${store.unreadNotificationCount} pesan',
                              showDivider: false,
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
      ),
    );
  }
}
