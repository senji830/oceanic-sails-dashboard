import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/maritime_map_canvas.dart';
import '../../core/theme.dart';

class LiveMapScreen extends StatefulWidget {
  const LiveMapScreen({super.key});

  @override
  State<LiveMapScreen> createState() => _LiveMapScreenState();
}

class _LiveMapScreenState extends State<LiveMapScreen> {
  final _transformController = TransformationController();
  bool _sheetExpanded = false;

  @override
  void dispose() {
    _transformController.dispose();
    super.dispose();
  }

  void _zoom(double factor) {
    final current = _transformController.value.clone();
    current.scaleByDouble(factor, factor, 1, 1);
    _transformController.value = current;
  }

  void _resetView() {
    _transformController.value = Matrix4.identity();
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final isKru = store.activeRole == UserRole.kru;
    final mode = store.mapMode;
    final isOffline = store.offlineMode || isKru;

    return Scaffold(
      backgroundColor: OceanicColors.seaTop,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // Interactive zoom/pan maritime map extending smoothly behind rounded sheet.
          Positioned.fill(
            bottom: 180,
            child: InteractiveViewer(
              transformationController: _transformController,
              minScale: 0.9,
              maxScale: 2.8,
              child: MaritimeMapCanvas(
                isOffline: isOffline,
                showWaveOverlay: mode == MapMode.gelombang,
                docked: mode == MapMode.bersandar,
              ),
            ),
          ),

          // Top floating controls.
          SafeArea(
            bottom: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 10, 16, 0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Row(
                    children: [
                      Material(
                        color: Colors.white.withValues(alpha: 0.95),
                        shape: const CircleBorder(),
                        child: InkWell(
                          customBorder: const CircleBorder(),
                          onTap: () => context.canPop()
                              ? context.pop()
                              : context.go('/beranda'),
                          child: const SizedBox(
                            width: 40,
                            height: 40,
                            child: Icon(
                              Icons.chevron_left_rounded,
                              color: OceanicColors.navy,
                              size: 26,
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      if (isKru)
                        const OceanicPill(
                          label: 'Lihat Saja · Mode Kru',
                          backgroundColor: Color(0xFF0F2A57),
                          foregroundColor: Color(0xFFDBEAFE),
                          borderColor: Color(0xFF60A5FA),
                        ),
                      const Spacer(),
                      GestureDetector(
                        onTap: () => store.setOfflineMode(!store.offlineMode),
                        child: Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 12,
                            vertical: 7,
                          ),
                          decoration: BoxDecoration(
                            color: isOffline
                                ? OceanicColors.amberSoft
                                : Colors.white.withValues(alpha: 0.95),
                            borderRadius: BorderRadius.circular(99),
                            border: Border.all(
                              color: isOffline
                                  ? OceanicColors.amberBright
                                  : OceanicColors.greenBorder,
                            ),
                            boxShadow: OceanicShadows.soft,
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Container(
                                width: 8,
                                height: 8,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: isOffline
                                      ? OceanicColors.amber
                                      : OceanicColors.green,
                                ),
                              ),
                              const SizedBox(width: 6),
                              Text(
                                isOffline
                                    ? 'Di luar jangkauan'
                                    : 'MA-02 · Sinyal kuat',
                                style: TextStyle(
                                  fontSize: 11,
                                  fontWeight: FontWeight.w700,
                                  color: isOffline
                                      ? OceanicColors.amberDark
                                      : OceanicColors.greenDark,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 10),
                  if (!isKru)
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          _MapModeChip(
                            label: 'Berlayar',
                            active: mode == MapMode.berlayar,
                            onTap: () => store.setMapMode(MapMode.berlayar),
                          ),
                          const SizedBox(width: 6),
                          _MapModeChip(
                            label: 'Gelombang',
                            active: mode == MapMode.gelombang,
                            onTap: () => store.setMapMode(MapMode.gelombang),
                          ),
                          const SizedBox(width: 6),
                          _MapModeChip(
                            label: 'Bersandar',
                            active: mode == MapMode.bersandar,
                            onTap: () => store.setMapMode(MapMode.bersandar),
                          ),
                          const SizedBox(width: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 6,
                            ),
                            decoration: BoxDecoration(
                              color:
                                  OceanicColors.navyDeep.withValues(alpha: 0.7),
                              borderRadius: BorderRadius.circular(99),
                              border: Border.all(
                                color: Colors.white.withValues(alpha: 0.2),
                              ),
                            ),
                            child: const Text(
                              'WPPNRI 573 · Cilacap',
                              style: TextStyle(
                                fontSize: 10.5,
                                fontWeight: FontWeight.w600,
                                color: Color(0xFFDBEAFE),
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

          // Right side zoom & recenter buttons.
          Positioned(
            right: 16,
            bottom: _sheetExpanded ? 410 : 320,
            child: Column(
              children: [
                _MapCircleControl(
                  icon: Icons.add_rounded,
                  onTap: () => _zoom(1.2),
                ),
                const SizedBox(height: 8),
                _MapCircleControl(
                  icon: Icons.remove_rounded,
                  onTap: () => _zoom(0.85),
                ),
                const SizedBox(height: 8),
                _MapCircleControl(
                  icon: Icons.my_location_rounded,
                  onTap: _resetView,
                ),
              ],
            ),
          ),

          // Bottom draggable info sheet.
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 240),
              curve: Curves.easeOutCubic,
              padding: const EdgeInsets.fromLTRB(20, 10, 20, 22),
              decoration: const BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
                boxShadow: [
                  BoxShadow(
                    color: Color(0x30091936),
                    blurRadius: 24,
                    offset: Offset(0, -6),
                  ),
                ],
              ),
              child: SafeArea(
                top: false,
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () =>
                          setState(() => _sheetExpanded = !_sheetExpanded),
                      child: Column(
                        children: [
                          Center(
                            child: Container(
                              width: 46,
                              height: 4.5,
                              decoration: BoxDecoration(
                                color: OceanicColors.borderStrong,
                                borderRadius: BorderRadius.circular(99),
                              ),
                            ),
                          ),
                          const SizedBox(height: 12),
                          Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      isKru ? 'Peta Kapal' : 'KM Samudra Jaya',
                                      style: const TextStyle(
                                        fontSize: 17.5,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                    Text(
                                      isKru
                                          ? 'KM Samudra Jaya · posisi terakhir 13.05 WIB'
                                          : mode == MapMode.bersandar
                                              ? 'Bersandar di Dermaga PPS Cilacap'
                                              : mode == MapMode.gelombang
                                                  ? 'Gelombang saat ini 1,2 m · Layak'
                                                  : 'Nakhoda · Hari ke-2 berlayar',
                                      style: const TextStyle(
                                        fontSize: 11.5,
                                        color: OceanicColors.textSecondary,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              OceanicPill(
                                label: isKru
                                    ? 'Mode Lihat Saja'
                                    : mode == MapMode.bersandar
                                        ? 'Tracking nonaktif'
                                        : 'Live · Normal',
                                backgroundColor: isKru
                                    ? OceanicColors.blueSoft
                                    : mode == MapMode.bersandar
                                        ? const Color(0xFFF1F5F9)
                                        : OceanicColors.greenBg,
                                foregroundColor: isKru
                                    ? OceanicColors.primary
                                    : mode == MapMode.bersandar
                                        ? OceanicColors.textSecondary
                                        : OceanicColors.greenDark,
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),
                    if (isKru) ...[
                      _KruMapInfoRow(
                        icon: Icons.navigation_rounded,
                        bg: OceanicColors.blueTint,
                        fg: OceanicColors.primary,
                        title: 'Posisi dan rute',
                        subtitle: 'Kapal berada di jalur, zona aman',
                        subColor: OceanicColors.greenDark,
                      ),
                      const SizedBox(height: 8),
                      _KruMapInfoRow(
                        icon: Icons.cell_tower_rounded,
                        bg: OceanicColors.amberBg,
                        fg: OceanicColors.amberDark,
                        title: 'Mercusuar apung terdekat',
                        subtitle: 'MA-02 · 3,2 km · aktif (sinyal lemah)',
                        subColor: OceanicColors.textBody,
                      ),
                      const SizedBox(height: 8),
                      _KruMapInfoRow(
                        icon: Icons.schedule_rounded,
                        bg: OceanicColors.amberSoft,
                        fg: OceanicColors.amberDark,
                        title: 'Status koneksi',
                        subtitle:
                            'Terakhir terkirim 13.05 · ${store.pendingSyncCount} data menunggu',
                        subColor: OceanicColors.amberDark,
                        borderColor: OceanicColors.amberBorder,
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 12,
                                vertical: 10,
                              ),
                              decoration: BoxDecoration(
                                color: const Color(0xFFF1F5F9),
                                borderRadius: BorderRadius.circular(12),
                              ),
                              child: const Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Kontrol navigasi dikelola Nahkoda',
                                    style: TextStyle(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.textBody,
                                    ),
                                  ),
                                  Text(
                                    'Kru dapat memantau posisi & kondisi sinyal.',
                                    style: TextStyle(
                                      fontSize: 10,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          FloatingSosFab(
                            showHoldHint: false,
                            onTap: () => context.push('/sos'),
                          ),
                        ],
                      ),
                    ] else ...[
                      // Route progress bar.
                      Row(
                        children: [
                          const Text(
                            'Cilacap',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: OceanicColors.navy,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              mode == MapMode.bersandar
                                  ? 'Sabtu, 5 Des · 05.30'
                                  : '66% perjalanan · sisa 19 km',
                              textAlign: TextAlign.center,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(
                                fontSize: 11,
                                color: OceanicColors.textSecondary,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          const SizedBox(width: 8),
                          const Text(
                            'Zona A',
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: OceanicColors.primary,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(99),
                        child: LinearProgressIndicator(
                          value: mode == MapMode.bersandar ? 0.05 : 0.66,
                          minHeight: 6,
                          backgroundColor: OceanicColors.blueSoft,
                          valueColor: const AlwaysStoppedAnimation<Color>(
                            OceanicColors.primary,
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          const _TelemetryStat('6,2 kn', 'Kecepatan'),
                          const _TelemetryStat('142° SE', 'Arah'),
                          const _TelemetryStat('38 km', 'Tempuh'),
                          const _TelemetryStat('8 km', 'Ke MA-02'),
                        ],
                      ),
                      if (_sheetExpanded) ...[
                        const SizedBox(height: 12),
                        const Divider(height: 1, color: OceanicColors.divider),
                        const SizedBox(height: 12),
                        const Row(
                          children: [
                            _TelemetryStat('68%', 'BBM'),
                            _TelemetryStat('2,1 ton', 'Es'),
                            _TelemetryStat('Normal', 'Mesin'),
                            _TelemetryStat('Kuat', 'Sinyal MA-02'),
                          ],
                        ),
                      ],
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(
                            child: OceanicSecondaryButton(
                              label: mode == MapMode.bersandar
                                  ? 'Lihat Izin'
                                  : 'Cuaca Laut',
                              height: 44,
                              onPressed: () => context.push(
                                mode == MapMode.bersandar
                                    ? '/izin/status'
                                    : '/cuaca',
                              ),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: OceanicPrimaryButton(
                              label: 'Kirim SOS',
                              color: OceanicColors.red,
                              height: 44,
                              onPressed: () => context.push('/sos'),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _MapModeChip extends StatelessWidget {
  const _MapModeChip({
    required this.label,
    required this.active,
    required this.onTap,
  });

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: active
              ? Colors.white
              : OceanicColors.navyDeep.withValues(alpha: 0.72),
          borderRadius: BorderRadius.circular(99),
          border: Border.all(
            color: active ? Colors.white : Colors.white.withValues(alpha: 0.25),
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11,
            fontWeight: FontWeight.w700,
            color: active ? OceanicColors.navy : Colors.white,
          ),
        ),
      ),
    );
  }
}

class _MapCircleControl extends StatelessWidget {
  const _MapCircleControl({required this.icon, required this.onTap});

  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 40,
        height: 40,
        decoration: BoxDecoration(
          color: OceanicColors.navyDeep.withValues(alpha: 0.78),
          shape: BoxShape.circle,
          border: Border.all(color: Colors.white.withValues(alpha: 0.35)),
          boxShadow: OceanicShadows.soft,
        ),
        child: Icon(icon, color: Colors.white, size: 20),
      ),
    );
  }
}

class _TelemetryStat extends StatelessWidget {
  const _TelemetryStat(this.value, this.label);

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
              fontSize: 13.5,
              fontWeight: FontWeight.w700,
              color: OceanicColors.navy,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: const TextStyle(
              fontSize: 10.5,
              color: OceanicColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}

class _KruMapInfoRow extends StatelessWidget {
  const _KruMapInfoRow({
    required this.icon,
    required this.bg,
    required this.fg,
    required this.title,
    required this.subtitle,
    required this.subColor,
    this.borderColor = const Color(0xFFE2EBF8),
  });

  final IconData icon;
  final Color bg;
  final Color fg;
  final String title;
  final String subtitle;
  final Color subColor;
  final Color borderColor;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: borderColor == OceanicColors.amberBorder
            ? OceanicColors.amberSoft
            : const Color(0xFFF7FAFF),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: borderColor),
      ),
      child: Row(
        children: [
          Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(color: bg, shape: BoxShape.circle),
            child: Icon(icon, size: 18, color: fg),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  title,
                  style: const TextStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w700,
                    color: OceanicColors.textPrimary,
                  ),
                ),
                Text(
                  subtitle,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: subColor,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
