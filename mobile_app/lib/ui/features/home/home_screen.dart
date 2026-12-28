import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../data/seed_data.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/brand_widgets.dart';
import '../../core/oceanic_illustrations.dart';
import '../../core/oceanic_motion.dart';
import '../../core/theme.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  bool _showLivePip = true;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final user = store.currentUser ?? SeedData.demoAccounts.first;
    final isKru = user.role == UserRole.kru;

    return MaritimePageBg(
      child: SafeArea(
        bottom: false,
        child: Stack(
          children: [
            SingleChildScrollView(
              padding: const EdgeInsets.fromLTRB(20, 10, 20, 110),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Top wordmark + Lokasi action inside wavy sky-blue band.
                  Row(
                    children: [
                      const OceanicHeaderWordmark(height: 19, white: false),
                      const Spacer(),
                      GestureDetector(
                        onTap: () => context.push('/peta'),
                        child: const Padding(
                          padding: EdgeInsets.symmetric(vertical: 4, horizontal: 2),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Icon(
                                Icons.location_on_outlined,
                                size: 16,
                                color: OceanicColors.navy,
                              ),
                              SizedBox(width: 3),
                              Text(
                                'Lokasi',
                                style: TextStyle(
                                  fontSize: 12,
                                  fontWeight: FontWeight.w600,
                                  color: OceanicColors.textDark,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),

                  // Identity Header + stacked Bell & Cloud buttons.
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 60,
                        height: 60,
                        decoration: BoxDecoration(
                          color: const Color(0xFFD9E6F2),
                          shape: BoxShape.circle,
                          border: Border.all(color: Colors.white, width: 3),
                          boxShadow: OceanicShadows.soft,
                        ),
                        child: const Icon(
                          Icons.person_rounded,
                          size: 38,
                          color: Color(0xFF7FA0BB),
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Selamat Datang,',
                              style: TextStyle(
                                fontSize: 11.8,
                                color: OceanicColors.textSecondary,
                                height: 1.2,
                              ),
                            ),
                            Row(
                              children: [
                                Flexible(
                                  child: Text(
                                    user.name,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: const TextStyle(
                                      fontSize: 19,
                                      fontWeight: FontWeight.w800,
                                      color: OceanicColors.navy,
                                      height: 1.15,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 6),
                                GestureDetector(
                                  onTap: () => store.switchRoleDemo(),
                                  child: Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 7,
                                      vertical: 2.5,
                                    ),
                                    decoration: BoxDecoration(
                                      color: Colors.white.withValues(alpha: 0.9),
                                      borderRadius: BorderRadius.circular(99),
                                      border: Border.all(
                                        color: const Color(0xFFD5E1F0),
                                      ),
                                    ),
                                    child: Row(
                                      mainAxisSize: MainAxisSize.min,
                                      children: [
                                        const Icon(
                                          Icons.swap_horiz_rounded,
                                          size: 12,
                                          color: OceanicColors.navy,
                                        ),
                                        const SizedBox(width: 2),
                                        Text(
                                          isKru ? 'Nakhoda' : 'Kru',
                                          style: const TextStyle(
                                            fontSize: 9.5,
                                            fontWeight: FontWeight.w700,
                                            color: OceanicColors.navy,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 2),
                            Text(
                              '${user.vesselName} · ${isKru ? 'Kru' : 'Nahkoda'}',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: 11.8,
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 10),
                            // Two white status pills below subtitle.
                            Wrap(
                              spacing: 8,
                              runSpacing: 6,
                              children: [
                                _MiniWhitePill(
                                  icon: Icons.waves_rounded,
                                  label: '1,2 m · Layak',
                                  onTap: () => context.push('/cuaca'),
                                ),
                                _MiniWhitePill(
                                  icon: Icons.cell_tower_rounded,
                                  label: store.offlineMode
                                      ? 'Offline · Antre'
                                      : isKru
                                          ? 'MA-02 · Sedang'
                                          : 'MA-02 · Kuat',
                                  onTap: () => context.push('/peta'),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(width: 8),
                      Column(
                        children: [
                          Stack(
                            clipBehavior: Clip.none,
                            children: [
                              _CircleActionButton(
                                icon: Icons.notifications_outlined,
                                onTap: () => context.push('/notifikasi'),
                              ),
                              if (store.unreadNotificationCount > 0)
                                Positioned(
                                  right: 4,
                                  top: 3,
                                  child: Container(
                                    width: 9,
                                    height: 9,
                                    decoration: BoxDecoration(
                                      color: OceanicColors.red,
                                      shape: BoxShape.circle,
                                      border: Border.all(
                                        color: Colors.white,
                                        width: 1.5,
                                      ),
                                    ),
                                  ),
                                ),
                            ],
                          ),
                          const SizedBox(height: 10),
                          _CircleActionButton(
                            icon: Icons.cloud_outlined,
                            onTap: () => context.push('/cuaca'),
                          ),
                        ],
                      ),
                    ],
                  ),
                  const SizedBox(height: 20),

                  // 4 circular soft-blue quick actions.
                  StaggeredEntrance(
                    index: 1,
                    child: Row(
                      children: [
                        _CircularQuickAction(
                          icon: Icons.access_time_rounded,
                          label: 'Riwayat',
                          onTap: () => isKru
                              ? store.selectMainTab(4)
                              : context.push('/tangkapan-ringkasan'),
                        ),
                        _CircularQuickAction(
                          icon: Icons.badge_outlined,
                          label: 'Dokumen',
                          badgeCount: 1,
                          onTap: () => context.push('/izin/qr'),
                        ),
                        _CircularQuickAction(
                          icon: Icons.help_outline_rounded,
                          label: 'Bantuan',
                          onTap: () => context.push('/sos-masuk'),
                        ),
                        _CircularQuickAction(
                          icon: Icons.headset_mic_outlined,
                          label: 'Hubungi Admin',
                          onTap: () => context.push('/koneksi-admin'),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 18),

                  // 3-card horizontal highlight row (real photo, NO anime faces).
                  StaggeredEntrance(
                    index: 2,
                    child: SizedBox(
                      height: 146,
                      child: Row(
                        children: [
                          // Card 1: Real ship photo with blue arrow circle + 3 dots.
                          Expanded(
                            flex: 10,
                            child: GestureDetector(
                              onTap: () => context.push('/peta'),
                              child: ClipRRect(
                                borderRadius: BorderRadius.circular(16),
                                child: Stack(
                                  fit: StackFit.expand,
                                  children: [
                                    Image.asset(
                                      'assets/ui/Kapal berlayar.png',
                                      fit: BoxFit.cover,
                                    ),
                                    Positioned.fill(
                                      child: DecoratedBox(
                                        decoration: BoxDecoration(
                                          gradient: LinearGradient(
                                            begin: Alignment.topCenter,
                                            end: Alignment.bottomCenter,
                                            colors: [
                                              Colors.transparent,
                                              Colors.black.withValues(alpha: 0.45),
                                            ],
                                          ),
                                        ),
                                      ),
                                    ),
                                    Positioned(
                                      left: 8,
                                      bottom: 8,
                                      child: Container(
                                        width: 24,
                                        height: 24,
                                        decoration: const BoxDecoration(
                                          color: OceanicColors.primary,
                                          shape: BoxShape.circle,
                                        ),
                                        child: const Icon(
                                          Icons.arrow_forward_rounded,
                                          color: Colors.white,
                                          size: 13,
                                        ),
                                      ),
                                    ),
                                    const Positioned(
                                      bottom: 12,
                                      left: 0,
                                      right: 0,
                                      child: Row(
                                        mainAxisAlignment:
                                            MainAxisAlignment.center,
                                        children: [
                                          _CarouselDot(active: true),
                                          SizedBox(width: 4),
                                          _CarouselDot(active: false),
                                          SizedBox(width: 4),
                                          _CarouselDot(active: false),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(width: 9),
                          // Card 2: Blue gradient Keberangkatan card.
                          Expanded(
                            flex: 10,
                            child: GestureDetector(
                              onTap: () => isKru
                                  ? context.push('/pelayaran/jadwal')
                                  : store.selectMainTab(1),
                              child: ClipRRect(
                                borderRadius: BorderRadius.circular(16),
                                child: Container(
                                  decoration: const BoxDecoration(
                                    gradient: OceanicGradients.heroBlue,
                                  ),
                                  child: Stack(
                                    children: [
                                      const Positioned.fill(
                                        child: WaveBannerBackdrop(opacity: 0.16),
                                      ),
                                      Padding(
                                        padding: const EdgeInsets.all(10),
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Container(
                                              padding: const EdgeInsets.symmetric(
                                                horizontal: 6,
                                                vertical: 2,
                                              ),
                                              decoration: BoxDecoration(
                                                color: OceanicColors.navyDeep
                                                    .withValues(alpha: 0.52),
                                                borderRadius:
                                                    BorderRadius.circular(6),
                                              ),
                                              child: const Text(
                                                '17 : 05 : 00',
                                                style: TextStyle(
                                                  color: Colors.white,
                                                  fontSize: 8.2,
                                                  fontWeight: FontWeight.w700,
                                                ),
                                              ),
                                            ),
                                            const SizedBox(height: 8),
                                            const Text(
                                              'Keberangkatan',
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                              style: TextStyle(
                                                color: Colors.white,
                                                fontSize: 11.2,
                                                fontWeight: FontWeight.w800,
                                              ),
                                            ),
                                            const Text(
                                              'Sabtu, 5 Des · 05.30',
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                              style: TextStyle(
                                                color: Color(0xFFDBEAFE),
                                                fontSize: 8.4,
                                              ),
                                            ),
                                            const SizedBox(height: 2),
                                            const Text(
                                              'KM Samudra Jaya',
                                              maxLines: 1,
                                              overflow: TextOverflow.ellipsis,
                                              style: TextStyle(
                                                color: Colors.white,
                                                fontSize: 9.2,
                                                fontWeight: FontWeight.w700,
                                              ),
                                            ),
                                            const Spacer(),
                                            Container(
                                              padding: const EdgeInsets.symmetric(
                                                horizontal: 6,
                                                vertical: 3,
                                              ),
                                              decoration: BoxDecoration(
                                                color: Colors.white
                                                    .withValues(alpha: 0.16),
                                                borderRadius:
                                                    BorderRadius.circular(99),
                                              ),
                                              child: const Row(
                                                mainAxisSize: MainAxisSize.min,
                                                children: [
                                                  Icon(
                                                    Icons.circle,
                                                    size: 5.5,
                                                    color: Color(0xFFFDE047),
                                                  ),
                                                  SizedBox(width: 4),
                                                  Flexible(
                                                    child: Text(
                                                      'Menunggu izin',
                                                      maxLines: 1,
                                                      overflow:
                                                          TextOverflow.ellipsis,
                                                      style: TextStyle(
                                                        color: Colors.white,
                                                        fontSize: 7.8,
                                                        fontWeight:
                                                            FontWeight.w600,
                                                      ),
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
                              ),
                            ),
                          ),
                          const SizedBox(width: 9),
                          // Card 3: Light blue Nahkoda & Kru card with clean initial avatars.
                          Expanded(
                            flex: 10,
                            child: GestureDetector(
                              onTap: () => context.push('/akun/kapal'),
                              child: Container(
                                padding: const EdgeInsets.all(10),
                                decoration: BoxDecoration(
                                  borderRadius: BorderRadius.circular(16),
                                  gradient: const LinearGradient(
                                    begin: Alignment.topCenter,
                                    end: Alignment.bottomCenter,
                                    colors: [
                                      Color(0xFFDEEAFB),
                                      Color(0xFFBDD5F6),
                                    ],
                                  ),
                                ),
                                child: const Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Nahkoda\n&\nKru',
                                      style: TextStyle(
                                        color: OceanicColors.navy,
                                        fontSize: 11.2,
                                        fontWeight: FontWeight.w800,
                                        height: 1.15,
                                      ),
                                    ),
                                    Spacer(),
                                    Row(
                                      mainAxisAlignment:
                                          MainAxisAlignment.center,
                                      children: [
                                        _CrewInitialDot('BS', Color(0xFF1F2F6B)),
                                        _CrewInitialDot('AS', Color(0xFF1448A8)),
                                        _CrewInitialDot('AP', Color(0xFF0A6CFF)),
                                      ],
                                    ),
                                    SizedBox(height: 2),
                                    Center(
                                      child: Text(
                                        '6 awak aktif',
                                        style: TextStyle(
                                          color: OceanicColors.navy,
                                          fontSize: 8.5,
                                          fontWeight: FontWeight.w600,
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 18),

                  // Ringkasan Bulan Ini section.
                  const Row(
                    children: [
                      Expanded(
                        child: Text(
                          'Ringkasan Bulan Ini',
                          style: TextStyle(
                            fontSize: 14.2,
                            fontWeight: FontWeight.w800,
                            color: OceanicColors.textDark,
                          ),
                        ),
                      ),
                      Text(
                        'Desember 2026',
                        style: TextStyle(
                          fontSize: 11.2,
                          color: OceanicColors.textSecondary,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  StaggeredEntrance(
                    index: 3,
                    child: ClipRRect(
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
                              child: WaveBannerBackdrop(opacity: 0.12),
                            ),
                            Padding(
                              padding: const EdgeInsets.fromLTRB(18, 16, 18, 14),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    crossAxisAlignment: CrossAxisAlignment.end,
                                    children: [
                                      Expanded(
                                        flex: 10,
                                        child: Column(
                                          crossAxisAlignment:
                                              CrossAxisAlignment.start,
                                          children: [
                                            Text(
                                              isKru
                                                  ? 'TANGKAPAN SAYA'
                                                  : 'TOTAL TANGKAPAN',
                                              style: const TextStyle(
                                                color: Color(0xFFCFE0FF),
                                                fontSize: 9.8,
                                                fontWeight: FontWeight.w700,
                                                letterSpacing: 0.5,
                                              ),
                                            ),
                                            const SizedBox(height: 4),
                                            FittedBox(
                                              fit: BoxFit.scaleDown,
                                              alignment: Alignment.centerLeft,
                                              child: Row(
                                                crossAxisAlignment:
                                                    CrossAxisAlignment.baseline,
                                                textBaseline:
                                                    TextBaseline.alphabetic,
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
                                                      color: Color(0xFFDCEBFF),
                                                      fontSize: 15,
                                                      fontWeight: FontWeight.w600,
                                                    ),
                                                  ),
                                                ],
                                              ),
                                            ),
                                            const SizedBox(height: 8),
                                            Container(
                                              padding:
                                                  const EdgeInsets.symmetric(
                                                horizontal: 9,
                                                vertical: 4,
                                              ),
                                              decoration: BoxDecoration(
                                                color: Colors.white
                                                    .withValues(alpha: 0.16),
                                                borderRadius:
                                                    BorderRadius.circular(99),
                                              ),
                                              child: const Text(
                                                '▲ 12% dari November',
                                                maxLines: 1,
                                                overflow: TextOverflow.ellipsis,
                                                style: TextStyle(
                                                  color: Colors.white,
                                                  fontSize: 9.8,
                                                  fontWeight: FontWeight.w600,
                                                ),
                                              ),
                                            ),
                                          ],
                                        ),
                                      ),
                                      const SizedBox(width: 10),
                                      Expanded(
                                        flex: 11,
                                        child: SmoothAreaLineChart(
                                          values: isKru
                                              ? const [
                                                  0.24,
                                                  0.42,
                                                  0.34,
                                                  0.62,
                                                  0.52,
                                                  0.84,
                                                  0.70,
                                                ]
                                              : const [
                                                  0.22,
                                                  0.44,
                                                  0.36,
                                                  0.64,
                                                  0.52,
                                                  0.86,
                                                  0.72,
                                                ],
                                          labels: const [
                                            'M1',
                                            'M2',
                                            'M3',
                                            'M4',
                                          ],
                                          highlightIndex: 5,
                                          highlightRingColor:
                                              Colors.white.withValues(alpha: 0.28),
                                          smooth: false,
                                          height: 84,
                                        ),
                                      ),
                                    ],
                                  ),
                                  const SizedBox(height: 12),
                                  Divider(
                                    height: 1,
                                    color: Colors.white.withValues(alpha: 0.20),
                                  ),
                                  const SizedBox(height: 10),
                                  Row(
                                    children: [
                                      const _HeroBottomMetric(
                                        value: '6',
                                        label: 'Pelayaran',
                                      ),
                                      const _HeroBottomMetric(
                                        value: '140 kg',
                                        label: 'Rata-rata / pelayaran',
                                      ),
                                      _HeroBottomMetric(
                                        value: isKru
                                            ? '${store.pendingSyncCount}'
                                            : '${store.pendingReportCount}',
                                        label: isKru
                                            ? 'Menunggu pengesahan'
                                            : 'Perlu tindakan',
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(height: 18),

                  // Mercusuar Apung card with 4-bar SignalBarsMeter.
                  SectionHeader(
                    title: 'Mercusuar Apung',
                    actionLabel: 'Lihat di Peta',
                    onAction: () => context.push('/peta'),
                  ),
                  const SizedBox(height: 10),
                  OceanicCard(
                    onTap: () => context.push('/peta'),
                    padding: const EdgeInsets.all(15),
                    child: Column(
                      children: [
                        Row(
                          children: [
                            Container(
                              width: 44,
                              height: 44,
                              decoration: const BoxDecoration(
                                color: Color(0xFFEAF2FE),
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.cell_tower_rounded,
                                color: OceanicColors.primary,
                                size: 22,
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Text(
                                    'MA-02 · Cilacap Selatan',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      fontSize: 13.8,
                                      fontWeight: FontWeight.w800,
                                      color: OceanicColors.textDark,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Row(
                                    children: [
                                      Container(
                                        width: 6.5,
                                        height: 6.5,
                                        decoration: BoxDecoration(
                                          shape: BoxShape.circle,
                                          color: store.offlineMode
                                              ? OceanicColors.amber
                                              : OceanicColors.primary,
                                        ),
                                      ),
                                      const SizedBox(width: 5),
                                      Flexible(
                                        child: Text(
                                          store.offlineMode
                                              ? 'Offline · data diantrekan'
                                              : 'Terhubung · jarak 8 km',
                                          maxLines: 1,
                                          overflow: TextOverflow.ellipsis,
                                          style: const TextStyle(
                                            fontSize: 11.2,
                                            color: OceanicColors.textSecondary,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            SignalBarsMeter(
                              bars: store.offlineMode
                                  ? 1
                                  : isKru
                                      ? 3
                                      : 4,
                              color: OceanicColors.primary,
                              caption: store.offlineMode
                                  ? 'Lemah'
                                  : isKru
                                      ? 'Sedang'
                                      : 'Kuat',
                            ),
                          ],
                        ),
                        const SizedBox(height: 12),
                        const Divider(height: 1, color: OceanicColors.divider),
                        const SizedBox(height: 11),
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

                  // Aktivitas Terbaru separate compact white pill cards.
                  SectionHeader(
                    title: 'Aktivitas Terbaru',
                    actionLabel: 'Lihat semua',
                    onAction: () =>
                        context.push(isKru ? '/riwayat' : '/notifikasi'),
                  ),
                  const SizedBox(height: 10),
                  if (isKru) ...[
                    _ActivityPillCard(
                      icon: Icons.cloud_upload_outlined,
                      title: 'Tangkapan Tangki 4 tersimpan',
                      subtitle: 'Menunggu sinkron · lewat MA-02',
                      time: '19.52',
                      onTap: () => store.selectMainTab(4),
                    ),
                    _ActivityPillCard(
                      icon: Icons.set_meal_outlined,
                      title: 'Hasil scan AI dikonfirmasi',
                      subtitle: 'Kembung · 36 kg · akurasi 94%',
                      time: '19.48',
                      onTap: () => store.selectMainTab(6),
                    ),
                    _ActivityPillCard(
                      icon: Icons.water_drop_outlined,
                      title: 'Stok BBM & es diperbarui',
                      subtitle: 'Tersinkron',
                      time: '18.40',
                      onTap: () => store.selectMainTab(3),
                    ),
                    _ActivityPillCard(
                      icon: Icons.calendar_today_outlined,
                      title: 'Penugasan diterima',
                      subtitle: 'KM Samudra Jaya · Sabtu, 5 Des',
                      time: 'Kemarin',
                      onTap: () => context.push('/pelayaran/jadwal'),
                    ),
                  ] else ...[
                    _ActivityPillCard(
                      icon: Icons.cell_tower_rounded,
                      title: 'Sinyal diterima MA-02',
                      subtitle: 'Posisi terkirim · jarak 8 km',
                      time: '20.18',
                      onTap: () => context.push('/peta'),
                    ),
                    _ActivityPillCard(
                      icon: Icons.verified_user_outlined,
                      title: 'Izin berlayar diajukan',
                      subtitle: 'Menunggu persetujuan admin',
                      time: '19.40',
                      onTap: () => context.push('/izin/status'),
                    ),
                    _ActivityPillCard(
                      icon: Icons.checklist_rounded,
                      title: 'Ceklis kesiapan terkirim',
                      subtitle: '6 dari 6 syarat terpenuhi',
                      time: '18.55',
                      onTap: () => context.push('/pelayaran/checklist'),
                    ),
                    _ActivityPillCard(
                      icon: Icons.calendar_today_outlined,
                      title: 'Penugasan baru dari Admin Sari',
                      subtitle: 'KM Samudra Jaya · Sabtu, 5 Des',
                      time: 'Kemarin',
                      onTap: () => context.push('/pelayaran/jadwal'),
                    ),
                  ],
                  const SizedBox(height: 6),
                  // Subtle connection banner linking directly to Web Dashboard & MySQL sync.
                  GestureDetector(
                    onTap: () => context.push('/koneksi-admin'),
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 9,
                      ),
                      decoration: BoxDecoration(
                        color: store.isServerConnected
                            ? OceanicColors.greenSoft
                            : const Color(0xFFEEF4FC),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: store.isServerConnected
                              ? OceanicColors.greenBorder
                              : OceanicColors.blueBorder,
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            store.isServerConnected
                                ? Icons.cloud_done_rounded
                                : Icons.cloud_sync_rounded,
                            size: 16,
                            color: store.isServerConnected
                                ? OceanicColors.greenDark
                                : OceanicColors.primary,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              store.isServerConnected
                                  ? 'Dashboard Admin terhubung · Sinkron ${store.api.lastSyncTime ?? store.lastSyncLabel}'
                                  : 'Hubungkan ke Dashboard Admin (Web & MySQL)',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 11,
                                fontWeight: FontWeight.w600,
                                color: store.isServerConnected
                                    ? OceanicColors.greenDark
                                    : OceanicColors.navy,
                              ),
                            ),
                          ),
                          const Icon(
                            Icons.chevron_right_rounded,
                            size: 17,
                            color: OceanicColors.textSecondary,
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            // Floating PiP live mini-map (Image 8) at bottom-left, dismissible.
            if (!isKru && _showLivePip)
              Positioned(
                left: 16,
                bottom: 14,
                child: Stack(
                  clipBehavior: Clip.none,
                  children: [
                    FloatingLiveMiniMap(
                      caption: '6,2 kn · 8 km',
                      onTap: () => context.push('/peta'),
                    ),
                    Positioned(
                      top: -6,
                      left: -6,
                      child: GestureDetector(
                        onTap: () => setState(() => _showLivePip = false),
                        child: Container(
                          width: 20,
                          height: 20,
                          decoration: BoxDecoration(
                            color: OceanicColors.navyDeep,
                            shape: BoxShape.circle,
                            border: Border.all(color: Colors.white, width: 1.5),
                          ),
                          child: const Icon(
                            Icons.close_rounded,
                            color: Colors.white,
                            size: 11,
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _MiniWhitePill extends StatelessWidget {
  const _MiniWhitePill({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 5),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(999),
          border: Border.all(color: const Color(0xFFDCE6F4)),
          boxShadow: const [
            BoxShadow(
              color: Color(0x0A0F172A),
              blurRadius: 5,
              offset: Offset(0, 2),
            ),
          ],
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 13, color: OceanicColors.primary),
            const SizedBox(width: 5),
            Text(
              label,
              style: const TextStyle(
                fontSize: 10.2,
                fontWeight: FontWeight.w700,
                color: OceanicColors.navy,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _CircleActionButton extends StatelessWidget {
  const _CircleActionButton({required this.icon, required this.onTap});

  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(99),
      child: Container(
        width: 42,
        height: 42,
        decoration: BoxDecoration(
          color: Colors.white,
          shape: BoxShape.circle,
          border: Border.all(color: const Color(0xFFDCE6F4)),
          boxShadow: OceanicShadows.soft,
        ),
        child: Icon(icon, color: OceanicColors.navy, size: 20),
      ),
    );
  }
}

class _CircularQuickAction extends StatelessWidget {
  const _CircularQuickAction({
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
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Stack(
              clipBehavior: Clip.none,
              children: [
                Container(
                  width: 54,
                  height: 54,
                  decoration: const BoxDecoration(
                    color: Color(0xFFEAF2FE),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(icon, color: OceanicColors.navy, size: 23),
                ),
                if (badgeCount > 0)
                  Positioned(
                    right: 0,
                    top: -2,
                    child: Container(
                      width: 19,
                      height: 19,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: OceanicColors.primary,
                        shape: BoxShape.circle,
                        border: Border.all(color: Colors.white, width: 1.8),
                      ),
                      child: Text(
                        '$badgeCount',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 9.5,
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 6),
            Text(
              label,
              maxLines: 1,
              overflow: TextOverflow.ellipsis,
              textAlign: TextAlign.center,
              style: const TextStyle(
                fontSize: 10.6,
                fontWeight: FontWeight.w700,
                color: OceanicColors.textDark,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _CarouselDot extends StatelessWidget {
  const _CarouselDot({required this.active});

  final bool active;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: active ? 6 : 4.5,
      height: active ? 6 : 4.5,
      decoration: BoxDecoration(
        color: active ? Colors.white : Colors.white.withValues(alpha: 0.48),
        shape: BoxShape.circle,
      ),
    );
  }
}

class _CrewInitialDot extends StatelessWidget {
  const _CrewInitialDot(this.initials, this.color);

  final String initials;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 24,
      height: 24,
      margin: const EdgeInsets.symmetric(horizontal: 1.5),
      alignment: Alignment.center,
      decoration: BoxDecoration(
        color: color,
        shape: BoxShape.circle,
        border: Border.all(color: Colors.white, width: 1.5),
      ),
      child: Text(
        initials,
        style: const TextStyle(
          color: Colors.white,
          fontSize: 7.5,
          fontWeight: FontWeight.w800,
        ),
      ),
    );
  }
}

class _HeroBottomMetric extends StatelessWidget {
  const _HeroBottomMetric({required this.value, required this.label});

  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            value,
            style: const TextStyle(
              color: Colors.white,
              fontSize: 13.5,
              fontWeight: FontWeight.w800,
            ),
          ),
          Text(
            label,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              color: Color(0xFFDBEAFE),
              fontSize: 9.2,
              fontWeight: FontWeight.w500,
            ),
          ),
        ],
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
              fontSize: 10.2,
              color: OceanicColors.textSecondary,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            value,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: const TextStyle(
              fontSize: 12.2,
              fontWeight: FontWeight.w800,
              color: OceanicColors.textDark,
            ),
          ),
        ],
      ),
    );
  }
}

class _ActivityPillCard extends StatelessWidget {
  const _ActivityPillCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.time,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final String time;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: OceanicCard(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
        radius: 15,
        onTap: onTap,
        child: Row(
          children: [
            Container(
              width: 34,
              height: 34,
              decoration: const BoxDecoration(
                color: Color(0xFFEAF2FE),
                shape: BoxShape.circle,
              ),
              child: Icon(icon, color: OceanicColors.primary, size: 17),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 12.2,
                      fontWeight: FontWeight.w700,
                      color: OceanicColors.textDark,
                    ),
                  ),
                  Text(
                    subtitle,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 10.6,
                      color: OceanicColors.textSecondary,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Text(
              time,
              style: const TextStyle(
                fontSize: 10.2,
                color: OceanicColors.textLight,
                fontWeight: FontWeight.w500,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
