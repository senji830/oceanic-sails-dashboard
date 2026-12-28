import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../data/seed_data.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/brand_widgets.dart';
import '../../core/oceanic_motion.dart';
import '../../core/theme.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final user = store.currentUser ?? SeedData.demoAccounts.first;
    final isKru = user.role == UserRole.kru;

    return MaritimePageBg(
      child: SafeArea(
        bottom: false,
        child: SingleChildScrollView(
          padding: const EdgeInsets.fromLTRB(20, 10, 20, 96),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Oceanic Sails blue wordmark inside the wavy sky header band.
              const OceanicHeaderWordmark(height: 22, white: false),
              const SizedBox(height: 10),
              // Top Identity Bar + Notification Bell.
              Row(
                children: [
                  Container(
                    width: 44,
                    height: 44,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      gradient: OceanicGradients.heroBlue,
                      shape: BoxShape.circle,
                      boxShadow: OceanicShadows.soft,
                    ),
                    child: Text(
                      user.initials,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.w700,
                        fontSize: 14.5,
                      ),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Flexible(
                              child: Text(
                                user.name,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: const TextStyle(
                                  fontSize: 16,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.navy,
                                ),
                              ),
                            ),
                            if (isKru) ...[
                              const SizedBox(width: 6),
                              const OceanicPill(
                                label: 'Kru',
                                backgroundColor: OceanicColors.blueSoft,
                                foregroundColor: OceanicColors.primary,
                                fontSize: 10,
                                padding: EdgeInsets.symmetric(
                                  horizontal: 8,
                                  vertical: 2.5,
                                ),
                              ),
                            ],
                          ],
                        ),
                        Text(
                          '${user.vesselName} · ${user.id}',
                          style: const TextStyle(
                            fontSize: 11.5,
                            color: OceanicColors.textSecondary,
                          ),
                        ),
                      ],
                    ),
                  ),
                  GestureDetector(
                    onTap: () => store.switchRoleDemo(),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 6,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(color: OceanicColors.border),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(
                            Icons.swap_horiz_rounded,
                            size: 14,
                            color: OceanicColors.navy,
                          ),
                          const SizedBox(width: 3),
                          Text(
                            isKru ? 'Nakhoda' : 'Kru',
                            style: const TextStyle(
                              fontSize: 10,
                              fontWeight: FontWeight.w700,
                              color: OceanicColors.navy,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Stack(
                    clipBehavior: Clip.none,
                    children: [
                      InkWell(
                        onTap: () => context.push('/notifikasi'),
                        borderRadius: BorderRadius.circular(99),
                        child: Container(
                          width: 40,
                          height: 40,
                          decoration: BoxDecoration(
                            color: Colors.white,
                            shape: BoxShape.circle,
                            border: Border.all(color: OceanicColors.border),
                            boxShadow: OceanicShadows.soft,
                          ),
                          child: const Icon(
                            Icons.notifications_outlined,
                            color: OceanicColors.navy,
                            size: 20,
                          ),
                        ),
                      ),
                      if (store.unreadNotificationCount > 0)
                        Positioned(
                          right: 2,
                          top: 2,
                          child: Container(
                            width: 16,
                            height: 16,
                            alignment: Alignment.center,
                            decoration: const BoxDecoration(
                              color: OceanicColors.red,
                              shape: BoxShape.circle,
                            ),
                            child: Text(
                              '${store.unreadNotificationCount}',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 9.5,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 14),

              // Live Admin Dashboard Connection Strip.
              StaggeredEntrance(
                index: 1,
                child: Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: OceanicCard(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 10,
                    ),
                    radius: 14,
                    color: store.isServerConnected
                        ? OceanicColors.greenSoft
                        : OceanicColors.blueSurface,
                    borderColor: store.isServerConnected
                        ? OceanicColors.greenBorder
                        : OceanicColors.blueBorder,
                    onTap: () => context.push('/koneksi-admin'),
                    child: Row(
                      children: [
                        Icon(
                          store.isServerConnected
                              ? Icons.cloud_done_rounded
                              : Icons.cloud_sync_rounded,
                          size: 18,
                          color: store.isServerConnected
                              ? OceanicColors.greenDark
                              : OceanicColors.primary,
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            store.isServerConnected
                                ? 'Terhubung ke Dashboard Admin · Sinkron ${store.api.lastSyncTime ?? store.lastSyncLabel}'
                                : 'Hubungkan ke Dashboard Admin (Web & MySQL)',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              fontSize: 11.2,
                              fontWeight: FontWeight.w700,
                              color: store.isServerConnected
                                  ? OceanicColors.greenDark
                                  : OceanicColors.navy,
                            ),
                          ),
                        ),
                        const Icon(
                          Icons.chevron_right_rounded,
                          size: 18,
                          color: OceanicColors.textSecondary,
                        ),
                      ],
                    ),
                  ),
                ),
              ),

              // Weather & Buoy Status Strip.
              StaggeredEntrance(
                index: 2,
                child: Row(
                children: [
                  Expanded(
                    child: _StatusChipButton(
                      icon: Icons.water_rounded,
                      label: '1,2 m · Layak',
                      bg: OceanicColors.greenSoft,
                      border: OceanicColors.greenBorder,
                      fg: OceanicColors.greenDark,
                      onTap: () => context.push('/cuaca'),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: _StatusChipButton(
                      icon: Icons.cell_tower_rounded,
                      label: store.offlineMode
                          ? 'Offline · Antre'
                          : isKru
                              ? 'MA-02 · Sedang'
                              : 'MA-02 · Kuat',
                      bg: store.offlineMode
                          ? OceanicColors.amberSoft
                          : OceanicColors.blueSurface,
                      border: store.offlineMode
                          ? OceanicColors.amberBorder
                          : OceanicColors.blueBorder,
                      fg: store.offlineMode
                          ? OceanicColors.amberDark
                          : OceanicColors.primary,
                      onTap: () => context.push('/peta'),
                    ),
                  ),
                ],
              ),
              ),
              const SizedBox(height: 16),

              // Quick Actions Grid.
              StaggeredEntrance(
                index: 3,
                child: Row(
                children: isKru
                    ? [
                        _QuickAction(
                          icon: Icons.map_rounded,
                          label: 'Peta',
                          onTap: () => context.push('/peta'),
                        ),
                        const SizedBox(width: 8),
                        _QuickAction(
                          icon: Icons.inventory_2_rounded,
                          label: 'Logistik',
                          onTap: () => store.selectMainTab(3),
                        ),
                        const SizedBox(width: 8),
                        _QuickAction(
                          icon: Icons.history_rounded,
                          label: 'Riwayat',
                          badgeCount: store.pendingSyncCount,
                          onTap: () => store.selectMainTab(4),
                        ),
                        const SizedBox(width: 8),
                        _QuickAction(
                          icon: Icons.help_outline_rounded,
                          label: 'Bantuan',
                          onTap: () => context.push('/sos-masuk'),
                        ),
                      ]
                    : [
                        _QuickAction(
                          icon: Icons.history_rounded,
                          label: 'Riwayat',
                          onTap: () => context.push('/tangkapan-ringkasan'),
                        ),
                        const SizedBox(width: 8),
                        _QuickAction(
                          icon: Icons.qr_code_2_rounded,
                          label: 'Dokumen',
                          badgeCount: 1,
                          onTap: () => context.push('/izin/qr'),
                        ),
                        const SizedBox(width: 8),
                        _QuickAction(
                          icon: Icons.help_outline_rounded,
                          label: 'Bantuan',
                          onTap: () => context.push('/sos-masuk'),
                        ),
                        const SizedBox(width: 8),
                        _QuickAction(
                          icon: Icons.support_agent_rounded,
                          label: 'Admin',
                          onTap: () => context.push('/koneksi-admin'),
                        ),
                      ],
              ),
              ),
              const SizedBox(height: 18),

              // Hero Summary Card with Weekly Catch Bar Chart.
              StaggeredEntrance(
                index: 4,
                child: Container(
                width: double.infinity,
                padding: const EdgeInsets.all(18),
                decoration: BoxDecoration(
                  borderRadius: BorderRadius.circular(22),
                  gradient: OceanicGradients.heroBlue,
                  boxShadow: OceanicShadows.button,
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Expanded(
                          child: Text(
                            'Ringkasan Bulan Ini',
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 13.5,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.16),
                            borderRadius: BorderRadius.circular(99),
                          ),
                          child: const Text(
                            'Des 2026',
                            style: TextStyle(
                              color: Colors.white,
                              fontSize: 10.5,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                isKru ? 'TANGKAPAN SAYA' : 'TOTAL TANGKAPAN',
                                style: const TextStyle(
                                  color: Color(0xFFCFE0FF),
                                  fontSize: 10,
                                  fontWeight: FontWeight.w600,
                                  letterSpacing: 0.6,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Row(
                                crossAxisAlignment: CrossAxisAlignment.baseline,
                                textBaseline: TextBaseline.alphabetic,
                                children: [
                                  Text(
                                    isKru ? '214' : '842',
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 34,
                                      fontWeight: FontWeight.w800,
                                      height: 1.0,
                                    ),
                                  ),
                                  const SizedBox(width: 4),
                                  const Text(
                                    'kg',
                                    style: TextStyle(
                                      color: Color(0xFFCFE0FF),
                                      fontSize: 14,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 6),
                              const Text(
                                '▲ 12% dari November',
                                style: TextStyle(
                                  color: Color(0xFF86EFAC),
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w600,
                                ),
                              ),
                            ],
                          ),
                        ),
                        SizedBox(
                          width: 126,
                          height: 78,
                          child: _WeeklyBarsChart(
                            values: isKru
                                ? const [42, 58, 64, 50]
                                : SeedData.weeklyCatchKg,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    Row(
                      children: [
                        const _HeroStatBox(value: '6', label: 'Pelayaran'),
                        const SizedBox(width: 8),
                        const _HeroStatBox(value: '140 kg', label: 'Rata-rata'),
                        const SizedBox(width: 8),
                        _HeroStatBox(
                          value: isKru
                              ? '${store.pendingSyncCount}'
                              : '${store.pendingReportCount}',
                          label: isKru ? 'Pending sync' : 'Perlu tindakan',
                          highlight: true,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              ),
              const SizedBox(height: 18),

              // Buoy Card.
              SectionHeader(
                title: 'Mercusuar Apung',
                actionLabel: 'Lihat di Peta',
                onAction: () => context.push('/peta'),
              ),
              const SizedBox(height: 10),
              OceanicCard(
                onTap: () => context.push('/peta'),
                child: Column(
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 44,
                          height: 44,
                          decoration: BoxDecoration(
                            color: OceanicColors.blueSoft,
                            borderRadius: BorderRadius.circular(13),
                          ),
                          child: const Icon(
                            Icons.cell_tower_rounded,
                            color: OceanicColors.primary,
                          ),
                        ),
                        const SizedBox(width: 12),
                        const Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'MA-02 · Cilacap Selatan',
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.textPrimary,
                                ),
                              ),
                              SizedBox(height: 2),
                              Text(
                                'Terhubung · jarak 8 km',
                                style: TextStyle(
                                  fontSize: 11.5,
                                  color: OceanicColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                        OceanicPill(
                          label: isKru ? 'Sedang' : 'Kuat',
                          backgroundColor: isKru
                              ? OceanicColors.amberBg
                              : OceanicColors.greenBg,
                          foregroundColor: isKru
                              ? OceanicColors.amberDark
                              : OceanicColors.greenDark,
                          dotColor: isKru
                              ? OceanicColors.amber
                              : OceanicColors.green,
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    const Divider(height: 1, color: OceanicColors.divider),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        const _MiniBuoyMeta('Update terakhir', '20.18'),
                        _MiniBuoyMeta(
                          'Data tertunda',
                          isKru
                              ? '${store.pendingSyncCount} tangkapan'
                              : '0',
                        ),
                        const _MiniBuoyMeta('Jangkauan', '25 km'),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 18),

              // Activity Feed.
              SectionHeader(
                title: 'Aktivitas Terbaru',
                actionLabel: 'Lihat semua',
                onAction: () => context.push(isKru ? '/riwayat' : '/notifikasi'),
              ),
              const SizedBox(height: 10),
              if (isKru) ...[
                _ActivityTile(
                  icon: Icons.cloud_upload_outlined,
                  iconBg: OceanicColors.amberBg,
                  iconColor: OceanicColors.amberDark,
                  title: 'Tangkapan Tangki 4 tersimpan',
                  subtitle: 'Menunggu sinkron · lewat MA-02',
                  time: '19.52',
                  onTap: () => store.selectMainTab(4),
                ),
                _ActivityTile(
                  icon: Icons.document_scanner_rounded,
                  iconBg: OceanicColors.greenBg,
                  iconColor: OceanicColors.greenDark,
                  title: 'Hasil scan AI dikonfirmasi',
                  subtitle: 'Kembung · 36 kg · akurasi 94%',
                  time: '19.48',
                  onTap: () => context.push('/tangkapan-kru'),
                ),
                _ActivityTile(
                  icon: Icons.inventory_2_rounded,
                  iconBg: OceanicColors.blueSoft,
                  iconColor: OceanicColors.primary,
                  title: 'Stok BBM & es diperbarui',
                  subtitle: 'Tersinkron ke pelabuhan',
                  time: '18.40',
                  onTap: () => store.selectMainTab(3),
                ),
              ] else ...[
                _ActivityTile(
                  icon: Icons.cell_tower_rounded,
                  iconBg: OceanicColors.greenBg,
                  iconColor: OceanicColors.greenDark,
                  title: 'Sinyal diterima MA-02',
                  subtitle: 'Posisi terkirim · jarak 8 km',
                  time: '20.18',
                  onTap: () => context.push('/peta'),
                ),
                _ActivityTile(
                  icon: Icons.assignment_turned_in_outlined,
                  iconBg: OceanicColors.amberBg,
                  iconColor: OceanicColors.amberDark,
                  title: 'Izin berlayar diajukan',
                  subtitle: 'Menunggu persetujuan admin',
                  time: '19.40',
                  onTap: () => context.push('/izin/status'),
                ),
                _ActivityTile(
                  icon: Icons.checklist_rounded,
                  iconBg: OceanicColors.blueSoft,
                  iconColor: OceanicColors.primary,
                  title: 'Ceklis kesiapan terkirim',
                  subtitle: '18 dari 18 item terpenuhi',
                  time: '18.55',
                  onTap: () => context.push('/pelayaran/checklist'),
                ),
                _ActivityTile(
                  icon: Icons.calendar_today_rounded,
                  iconBg: OceanicColors.cyanBg,
                  iconColor: OceanicColors.cyan,
                  title: 'Penugasan baru dari Admin Sari',
                  subtitle: 'KM Samudra Jaya · Sabtu, 5 Des',
                  time: 'Kemarin',
                  onTap: () => context.push('/pelayaran/jadwal'),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _StatusChipButton extends StatelessWidget {
  const _StatusChipButton({
    required this.icon,
    required this.label,
    required this.bg,
    required this.border,
    required this.fg,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final Color bg;
  final Color border;
  final Color fg;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: bg,
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            border: Border.all(color: border),
          ),
          child: Row(
            children: [
              Icon(icon, size: 17, color: fg),
              const SizedBox(width: 7),
              Expanded(
                child: Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 12,
                    fontWeight: FontWeight.w700,
                    color: fg,
                  ),
                ),
              ),
              Icon(Icons.chevron_right_rounded, size: 16, color: fg),
            ],
          ),
        ),
      ),
    );
  }
}

class _QuickAction extends StatelessWidget {
  const _QuickAction({
    required this.icon,
    required this.label,
    required this.onTap,
    this.badgeCount = 0,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final int badgeCount;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: OceanicCard(
        padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 6),
        radius: 14,
        onTap: onTap,
        child: Stack(
          clipBehavior: Clip.none,
          alignment: Alignment.center,
          children: [
            Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(icon, color: OceanicColors.navy, size: 22),
                const SizedBox(height: 5),
                Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: OceanicColors.navy,
                  ),
                ),
              ],
            ),
            if (badgeCount > 0)
              Positioned(
                top: -6,
                right: 2,
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 1),
                  decoration: const BoxDecoration(
                    color: OceanicColors.red,
                    borderRadius: BorderRadius.all(Radius.circular(99)),
                  ),
                  child: Text(
                    '$badgeCount',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 9,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _WeeklyBarsChart extends StatelessWidget {
  const _WeeklyBarsChart({required this.values});

  final List<int> values;

  @override
  Widget build(BuildContext context) {
    final maxVal = values.reduce((a, b) => a > b ? a : b);
    const labels = ['M1', 'M2', 'M3', 'M4'];
    return Row(
      crossAxisAlignment: CrossAxisAlignment.end,
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: List.generate(values.length, (i) {
        final ratio = maxVal == 0 ? 0.0 : values[i] / maxVal;
        return Column(
          mainAxisAlignment: MainAxisAlignment.end,
          children: [
            Container(
              width: 22,
              height: 40 * ratio + 6,
              decoration: BoxDecoration(
                color: i == values.length - 1
                    ? const Color(0xFFFDE047)
                    : Colors.white.withValues(alpha: 0.72),
                borderRadius: BorderRadius.circular(6),
              ),
            ),
            const SizedBox(height: 4),
            Text(
              labels[i],
              style: const TextStyle(
                color: Color(0xFFBFDBFE),
                fontSize: 9.5,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        );
      }),
    );
  }
}

class _HeroStatBox extends StatelessWidget {
  const _HeroStatBox({
    required this.value,
    required this.label,
    this.highlight = false,
  });

  final String value;
  final String label;
  final bool highlight;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 8),
        decoration: BoxDecoration(
          color: OceanicColors.navyDeep.withValues(alpha: 0.34),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          children: [
            Text(
              value,
              style: TextStyle(
                color: highlight ? const Color(0xFFFDE047) : Colors.white,
                fontSize: 14.5,
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 2),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(
                color: Color(0xFFBFDBFE),
                fontSize: 9.5,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _MiniBuoyMeta extends StatelessWidget {
  const _MiniBuoyMeta(this.label, this.value);

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: const TextStyle(
              fontSize: 10.5,
              color: OceanicColors.textSecondary,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: const TextStyle(
              fontSize: 12.5,
              fontWeight: FontWeight.w700,
              color: OceanicColors.textPrimary,
            ),
          ),
        ],
      ),
    );
  }
}

class _ActivityTile extends StatelessWidget {
  const _ActivityTile({
    required this.icon,
    required this.iconBg,
    required this.iconColor,
    required this.title,
    required this.subtitle,
    required this.time,
    required this.onTap,
  });

  final IconData icon;
  final Color iconBg;
  final Color iconColor;
  final String title;
  final String subtitle;
  final String time;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 10),
      child: OceanicCard(
        padding: const EdgeInsets.all(13),
        radius: 15,
        onTap: onTap,
        child: Row(
          children: [
            Container(
              width: 38,
              height: 38,
              decoration: BoxDecoration(
                color: iconBg,
                borderRadius: BorderRadius.circular(11),
              ),
              child: Icon(icon, color: iconColor, size: 19),
            ),
            const SizedBox(width: 11),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 12.8,
                      fontWeight: FontWeight.w700,
                      color: OceanicColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 2),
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
            Text(
              time,
              style: const TextStyle(
                fontSize: 10.5,
                color: OceanicColors.textLight,
                fontWeight: FontWeight.w600,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
