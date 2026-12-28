import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/maritime_map_canvas.dart';
import '../../core/oceanic_illustrations.dart';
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

  void _showLayersSheet(
    BuildContext context,
    MapMode mode,
    ValueChanged<MapMode> onSelect,
  ) {
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => Padding(
        padding: const EdgeInsets.fromLTRB(22, 14, 22, 24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40,
                height: 4,
                decoration: BoxDecoration(
                  color: OceanicColors.borderStrong,
                  borderRadius: BorderRadius.circular(99),
                ),
              ),
            ),
            const SizedBox(height: 16),
            const Text(
              'Mode Peta Maritim',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w800,
                color: OceanicColors.navy,
              ),
            ),
            const SizedBox(height: 12),
            _LayerOption(
              title: 'Berlayar',
              subtitle: 'Rute aktif, posisi kapal, dan mercusuar apung',
              selected: mode == MapMode.berlayar,
              onTap: () {
                setState(() => _sheetExpanded = false);
                onSelect(MapMode.berlayar);
                Navigator.of(ctx).pop();
              },
            ),
            _LayerOption(
              title: 'Gelombang',
              subtitle: 'Prakiraan tinggi gelombang per zona & angin',
              selected: mode == MapMode.gelombang,
              onTap: () {
                setState(() => _sheetExpanded = false);
                onSelect(MapMode.gelombang);
                Navigator.of(ctx).pop();
              },
            ),
            _LayerOption(
              title: 'Bersandar',
              subtitle: 'Posisi kapal di Dermaga PPS Cilacap (tracking nonaktif)',
              selected: mode == MapMode.bersandar,
              onTap: () {
                setState(() => _sheetExpanded = false);
                onSelect(MapMode.bersandar);
                Navigator.of(ctx).pop();
              },
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final isKru = store.activeRole == UserRole.kru;
    final mode = store.mapMode;
    final isWave = mode == MapMode.gelombang;
    final isDocked = mode == MapMode.bersandar;
    final isOffline = store.offlineMode || isKru;
    final bottomInset = MediaQuery.paddingOf(context).bottom;
    final dockedNavH = isDocked ? (62.0 + bottomInset) : 0.0;

    return Scaffold(
      backgroundColor: OceanicColors.seaTop,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // Full-bleed interactive maritime map.
          Positioned.fill(
            bottom: dockedNavH,
            child: InteractiveViewer(
              transformationController: _transformController,
              minScale: 0.9,
              maxScale: 2.8,
              child: MaritimeMapCanvas(
                isOffline: isOffline,
                showWaveOverlay: isWave,
                docked: isDocked,
              ),
            ),
          ),

          // Top floating card (MA-02) + right icon buttons.
          SafeArea(
            bottom: false,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  GestureDetector(
                    onTap: () => store.setOfflineMode(!store.offlineMode),
                    child: Container(
                      width: 212,
                      padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(20),
                        boxShadow: const [
                          BoxShadow(
                            color: Color(0x28091936),
                            blurRadius: 18,
                            offset: Offset(0, 6),
                          ),
                        ],
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                const Text(
                                  'MA-02 · Cilacap Selatan',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    fontSize: 12.2,
                                    fontWeight: FontWeight.w800,
                                    color: OceanicColors.textDark,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  isOffline
                                      ? 'Di luar jangkauan'
                                      : 'Terhubung · 8 km',
                                  style: const TextStyle(
                                    fontSize: 10.2,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 8,
                                    vertical: 3,
                                  ),
                                  decoration: BoxDecoration(
                                    color: isOffline
                                        ? OceanicColors.amberBg
                                        : OceanicColors.greenBg,
                                    borderRadius: BorderRadius.circular(99),
                                  ),
                                  child: Text(
                                    isOffline ? 'Sinyal lemah' : 'Sinyal kuat',
                                    style: TextStyle(
                                      fontSize: 9.5,
                                      fontWeight: FontWeight.w700,
                                      color: isOffline
                                          ? OceanicColors.amberDark
                                          : OceanicColors.greenDark,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          SignalBarsMeter(
                            bars: isOffline ? 1 : 4,
                            color: isOffline
                                ? OceanicColors.amber
                                : OceanicColors.green,
                            barWidth: 4.5,
                            maxHeight: 19,
                          ),
                        ],
                      ),
                    ),
                  ),
                  const Spacer(),
                  _GlassCircleBtn(
                    icon: Icons.layers_outlined,
                    onTap: () => _showLayersSheet(
                      context,
                      mode,
                      store.setMapMode,
                    ),
                  ),
                  const SizedBox(width: 8),
                  if (isDocked)
                    _GlassCircleBtn(
                      icon: Icons.cloud_outlined,
                      onTap: () => store.setMapMode(MapMode.gelombang),
                    )
                  else
                    _GlassCircleBtn(
                      icon: Icons.close_fullscreen_rounded,
                      onTap: () => context.canPop()
                          ? context.pop()
                          : context.go('/beranda'),
                    ),
                ],
              ),
            ),
          ),

          // Right-side vertical controls + SOS (locked grey with padlock in Bersandar mode!).
          if (!_sheetExpanded)
            Positioned(
              right: 16,
              bottom: isDocked
                  ? (dockedNavH + 196)
                  : isWave
                      ? 228
                      : 238,
              child: Column(
                children: [
                  _GlassCircleBtn(
                    icon: Icons.add_rounded,
                    onTap: () => _zoom(1.2),
                  ),
                  const SizedBox(height: 10),
                  _GlassCircleBtn(
                    icon: Icons.remove_rounded,
                    onTap: () => _zoom(0.85),
                  ),
                  const SizedBox(height: 10),
                  _GlassCircleBtn(
                    icon: Icons.gps_fixed_rounded,
                    onTap: _resetView,
                  ),
                  if (!isDocked) ...[
                    const SizedBox(height: 10),
                    _GlassCircleBtn(
                      icon: Icons.cloud_outlined,
                      filledWhite: isWave,
                      onTap: () => store.setMapMode(
                        isWave ? MapMode.berlayar : MapMode.gelombang,
                      ),
                    ),
                  ],
                  const SizedBox(height: 16),
                  if (isDocked)
                    _LockedSosBadge(
                      onTap: () => showOceanicSnack(
                        context,
                        'SOS terkunci saat kapal bersandar di dermaga.',
                      ),
                    )
                  else
                    FloatingSosFab(
                      showHoldHint: false,
                      onTap: () => context.push('/sos'),
                    ),
                ],
              ),
            ),

          // Bottom Card / Sheet per mode.
          if (isDocked)
            Positioned(
              left: 16,
              right: 16,
              bottom: dockedNavH + 14,
              child: Container(
                padding: const EdgeInsets.fromLTRB(18, 16, 18, 16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(24),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x28091936),
                      blurRadius: 20,
                      offset: Offset(0, 6),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Row(
                      children: [
                        Icon(
                          Icons.circle,
                          size: 8,
                          color: Color(0xFF94A3B8),
                        ),
                        SizedBox(width: 7),
                        Text(
                          'Tracking nonaktif',
                          style: TextStyle(
                            fontSize: 11.2,
                            fontWeight: FontWeight.w700,
                            color: OceanicColors.textBody,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 10),
                    const Text(
                      'Sabtu, 5 Des · 05.30',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.w800,
                        color: OceanicColors.navy,
                      ),
                    ),
                    const SizedBox(height: 2),
                    const Text(
                      'Pelabuhan Cilacap → Zona A',
                      style: TextStyle(
                        fontSize: 12,
                        color: OceanicColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 14),
                    GestureDetector(
                      onTap: () => context.push('/izin/status'),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 11,
                        ),
                        decoration: BoxDecoration(
                          color: OceanicColors.amberSoft,
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: const Row(
                          children: [
                            Icon(
                              Icons.circle,
                              size: 7.5,
                              color: OceanicColors.amberBright,
                            ),
                            SizedBox(width: 8),
                            Expanded(
                              child: Text(
                                'Izin menunggu persetujuan',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  fontSize: 11.5,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.amberDeep,
                                ),
                              ),
                            ),
                            Text(
                              'Lihat',
                              style: TextStyle(
                                fontSize: 11.5,
                                fontWeight: FontWeight.w800,
                                color: OceanicColors.amberDeep,
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            )
          else if (isWave)
            Positioned(
              left: 16,
              right: 16,
              bottom: 18 + bottomInset,
              child: _WaveTelemetryBottomCard(
                onOpenWeather: () => context.push('/cuaca'),
              ),
            )
          else if (!_sheetExpanded)
            // Floating collapsed Berlayar card (Image 5).
            Positioned(
              left: 16,
              right: 16,
              bottom: 18 + bottomInset,
              child: Container(
                padding: const EdgeInsets.fromLTRB(18, 10, 18, 16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  borderRadius: BorderRadius.circular(28),
                  boxShadow: const [
                    BoxShadow(
                      color: Color(0x30091936),
                      blurRadius: 24,
                      offset: Offset(0, 8),
                    ),
                  ],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () => setState(() => _sheetExpanded = true),
                      child: Column(
                        children: [
                          Container(
                            width: 44,
                            height: 4.5,
                            decoration: BoxDecoration(
                              color: OceanicColors.borderStrong,
                              borderRadius: BorderRadius.circular(99),
                            ),
                          ),
                          const SizedBox(height: 10),
                          const Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(
                                Icons.keyboard_arrow_up_rounded,
                                size: 16,
                                color: OceanicColors.textSecondary,
                              ),
                              SizedBox(width: 4),
                              Flexible(
                                child: Text(
                                  'Geser ke atas untuk detail kapal',
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                    fontSize: 10.4,
                                    fontWeight: FontWeight.w600,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 10),
                    const RouteBoatProgressSlider(
                      progress: 0.66,
                      statusLabel: '66% perjalanan',
                    ),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      decoration: BoxDecoration(
                        color: const Color(0xFFF5F8FD),
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Row(
                        children: [
                          const _StatCell('6,2 kn', 'Kecepatan'),
                          _vDivider(),
                          const _StatCell('142° SE', 'Arah'),
                          _vDivider(),
                          const _StatCell('38 km', 'Tempuh'),
                          _vDivider(),
                          const _StatCell('19 km', 'Sisa'),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            )
          else
            // Expanded Berlayar full-width sheet (Image 6).
            Positioned(
              left: 0,
              right: 0,
              bottom: 0,
              child: Container(
                padding: EdgeInsets.fromLTRB(20, 12, 20, 20 + bottomInset),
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
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    GestureDetector(
                      behavior: HitTestBehavior.opaque,
                      onTap: () => setState(() => _sheetExpanded = false),
                      child: Column(
                        children: [
                          Center(
                            child: Container(
                              width: 44,
                              height: 4.5,
                              decoration: BoxDecoration(
                                color: OceanicColors.borderStrong,
                                borderRadius: BorderRadius.circular(99),
                              ),
                            ),
                          ),
                          const SizedBox(height: 14),
                          const Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'KM Samudra Jaya',
                                      style: TextStyle(
                                        fontSize: 18.5,
                                        fontWeight: FontWeight.w800,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                    Text(
                                      'Nahkoda · Hari ke-2 berlayar',
                                      style: TextStyle(
                                        fontSize: 11.5,
                                        color: OceanicColors.textSecondary,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              OceanicPill(
                                label: 'Live · Normal',
                                backgroundColor: OceanicColors.greenBg,
                                foregroundColor: OceanicColors.greenDark,
                                dotColor: OceanicColors.green,
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),
                    VesselTelemetryDiagram(
                      fuelText: '68%',
                      iceText: '2,1 ton',
                      engineText: 'Normal',
                      signalText: isOffline ? 'Lemah' : 'Kuat',
                    ),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 14,
                        vertical: 12,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(18),
                        border: Border.all(color: OceanicColors.border),
                      ),
                      child: const RouteBoatProgressSlider(
                        progress: 0.66,
                        statusLabel: '66% perjalanan · sisa 19 km',
                      ),
                    ),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(color: OceanicColors.border),
                      ),
                      child: Row(
                        children: [
                          const _StatCell('6,2 kn', 'Kecepatan'),
                          _vDivider(),
                          const _StatCell('142° SE', 'Arah'),
                          _vDivider(),
                          const _StatCell('38 km', 'Tempuh'),
                          _vDivider(),
                          const _StatCell('8 km', 'Ke MA-02'),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),

          // Docked mode bottom navigation bar (Image 9).
          if (isDocked)
            Positioned(
              left: 0,
              right: 0,
              bottom: 0,
              child: _DockedBottomNavBar(
                bottomInset: bottomInset,
                onSelectTab: (tabIdx) {
                  store.selectMainTab(tabIdx);
                  if (context.canPop()) {
                    context.pop();
                  } else {
                    context.go('/beranda');
                  }
                },
                onToggleCenter: () => store.setMapMode(MapMode.berlayar),
              ),
            ),
        ],
      ),
    );
  }

  Widget _vDivider() {
    return Container(width: 1, height: 28, color: const Color(0xFFDCE4F0));
  }
}

class _LockedSosBadge extends StatelessWidget {
  const _LockedSosBadge({required this.onTap});

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: SizedBox(
        width: 54,
        height: 54,
        child: Stack(
          alignment: Alignment.center,
          children: [
            Container(
              width: 48,
              height: 48,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: const Color(0xFFD4DBE5),
                border: Border.all(color: Colors.white, width: 2.5),
              ),
              child: const Text(
                'SOS',
                style: TextStyle(
                  color: Colors.white,
                  fontSize: 11.5,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
            Positioned(
              top: 1,
              right: 1,
              child: Container(
                width: 20,
                height: 20,
                decoration: BoxDecoration(
                  color: OceanicColors.textDark,
                  shape: BoxShape.circle,
                  border: Border.all(color: Colors.white, width: 1.5),
                ),
                child: const Icon(
                  Icons.lock_outline_rounded,
                  size: 11,
                  color: Colors.white,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DockedBottomNavBar extends StatelessWidget {
  const _DockedBottomNavBar({
    required this.bottomInset,
    required this.onSelectTab,
    required this.onToggleCenter,
  });

  final double bottomInset;
  final ValueChanged<int> onSelectTab;
  final VoidCallback onToggleCenter;

  @override
  Widget build(BuildContext context) {
    final totalH = 62.0 + bottomInset;
    return SizedBox(
      height: totalH + 18,
      child: Stack(
        alignment: Alignment.bottomCenter,
        clipBehavior: Clip.none,
        children: [
          Container(
            height: totalH,
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(top: BorderSide(color: OceanicColors.border)),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _DockedNavBtn(Icons.home_outlined, 'Beranda', bottomInset, () => onSelectTab(0)),
                _DockedNavBtn(Icons.directions_boat_outlined, 'Pelayaran', bottomInset, () => onSelectTab(1)),
                const Expanded(child: SizedBox.shrink()),
                _DockedNavBtn(Icons.description_outlined, 'Laporan', bottomInset, () => onSelectTab(2)),
                _DockedNavBtn(Icons.person_outline_rounded, 'Akun', bottomInset, () => onSelectTab(5)),
              ],
            ),
          ),
          Positioned(
            top: 0,
            child: GestureDetector(
              onTap: onToggleCenter,
              child: Container(
                width: 60,
                height: 60,
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: Colors.white,
                  boxShadow: OceanicShadows.soft,
                ),
                child: Container(
                  width: 50,
                  height: 50,
                  alignment: Alignment.center,
                  decoration: const BoxDecoration(
                    shape: BoxShape.circle,
                    color: OceanicColors.navy,
                  ),
                  child: const Icon(
                    Icons.explore_outlined,
                    color: Colors.white,
                    size: 26,
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _DockedNavBtn extends StatelessWidget {
  const _DockedNavBtn(this.icon, this.label, this.bottomInset, this.onTap);

  final IconData icon;
  final String label;
  final double bottomInset;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        behavior: HitTestBehavior.opaque,
        onTap: onTap,
        child: Padding(
          padding: EdgeInsets.only(bottom: bottomInset),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(icon, size: 21, color: OceanicColors.textMuted),
              const SizedBox(height: 2),
              Text(
                label,
                style: const TextStyle(
                  fontSize: 10.2,
                  fontWeight: FontWeight.w500,
                  color: OceanicColors.textMuted,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _WaveTelemetryBottomCard extends StatelessWidget {
  const _WaveTelemetryBottomCard({required this.onOpenWeather});

  final VoidCallback onOpenWeather;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onOpenWeather,
      child: Container(
        padding: const EdgeInsets.fromLTRB(18, 16, 18, 16),
        decoration: BoxDecoration(
          color: const Color(0xFF10254A).withValues(alpha: 0.94),
          borderRadius: BorderRadius.circular(24),
          border: Border.all(color: Colors.white.withValues(alpha: 0.14)),
          boxShadow: const [
            BoxShadow(
              color: Color(0x40050E22),
              blurRadius: 24,
              offset: Offset(0, 10),
            ),
          ],
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Row(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                const Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'GELOMBANG SAAT INI',
                      style: TextStyle(
                        color: Color(0xFFAEC3E3),
                        fontSize: 9.2,
                        fontWeight: FontWeight.w700,
                        letterSpacing: 0.4,
                      ),
                    ),
                    SizedBox(height: 6),
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.baseline,
                      textBaseline: TextBaseline.alphabetic,
                      children: [
                        Text(
                          '1,2',
                          style: TextStyle(
                            color: Colors.white,
                            fontSize: 36,
                            fontWeight: FontWeight.w800,
                            height: 1.0,
                          ),
                        ),
                        SizedBox(width: 3),
                        Text(
                          'm',
                          style: TextStyle(
                            color: Color(0xFFDBEAFE),
                            fontSize: 17,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 8,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: const Color(0xFF16A34A).withValues(alpha: 0.25),
                          borderRadius: BorderRadius.circular(99),
                        ),
                        child: const Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Icon(
                              Icons.circle,
                              size: 6,
                              color: Color(0xFF4ADE80),
                            ),
                            SizedBox(width: 4),
                            Flexible(
                              child: Text(
                                'Layak berlayar',
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: TextStyle(
                                  color: Color(0xFF86EFAC),
                                  fontSize: 9.5,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 6),
                      const SmoothAreaLineChart(
                        values: [0.44, 0.50, 0.56, 0.62, 0.58, 0.42],
                        labels: ['Sekarang', '+6 jam'],
                        lineColor: Color(0xFF7DD3FC),
                        highlightIndex: 0,
                        highlightDotColor: Colors.white,
                        highlightRingColor: Color(0x5538BDF8),
                        safeLimitRatio: 0.88,
                        safeLimitLabel: 'batas aman 2,0 m',
                        strokeWidth: 2.5,
                        height: 62,
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Divider(height: 1, color: Colors.white.withValues(alpha: 0.14)),
            const SizedBox(height: 10),
            const Row(
              children: [
                _DarkWaveMeta(Icons.air_rounded, '12 kn SE', 'Angin'),
                _DarkWaveMeta(Icons.visibility_outlined, '8 km', 'Visibilitas'),
                _DarkWaveMeta(Icons.thermostat_rounded, '29°C', 'Suhu'),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _DarkWaveMeta extends StatelessWidget {
  const _DarkWaveMeta(this.icon, this.value, this.label);

  final IconData icon;
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Icon(icon, size: 15, color: const Color(0xFF93C5FD)),
          const SizedBox(width: 4),
          Flexible(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              mainAxisSize: MainAxisSize.min,
              children: [
                Text(
                  value,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: Colors.white,
                    fontSize: 10.6,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                Text(
                  label,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(
                    color: Color(0xFFAEC3E3),
                    fontSize: 8.8,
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

class _GlassCircleBtn extends StatelessWidget {
  const _GlassCircleBtn({
    required this.icon,
    required this.onTap,
    this.filledWhite = false,
  });

  final IconData icon;
  final VoidCallback onTap;
  final bool filledWhite;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 42,
        height: 42,
        decoration: BoxDecoration(
          color: filledWhite
              ? Colors.white
              : Colors.white.withValues(alpha: 0.16),
          shape: BoxShape.circle,
          border: Border.all(
            color: filledWhite
                ? Colors.white
                : Colors.white.withValues(alpha: 0.34),
          ),
        ),
        child: Icon(
          icon,
          color: filledWhite ? OceanicColors.navy : Colors.white,
          size: 20,
        ),
      ),
    );
  }
}

class _StatCell extends StatelessWidget {
  const _StatCell(this.value, this.label);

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
              fontWeight: FontWeight.w800,
              color: OceanicColors.navy,
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: const TextStyle(
              fontSize: 10.0,
              color: OceanicColors.textSecondary,
            ),
          ),
        ],
      ),
    );
  }
}

class _LayerOption extends StatelessWidget {
  const _LayerOption({
    required this.title,
    required this.subtitle,
    required this.selected,
    required this.onTap,
  });

  final String title;
  final String subtitle;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: OceanicCard(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        color: selected ? OceanicColors.blueSurface : Colors.white,
        borderColor: selected ? OceanicColors.primary : OceanicColors.border,
        onTap: onTap,
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w700,
                      color: OceanicColors.navy,
                    ),
                  ),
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
            Icon(
              selected
                  ? Icons.radio_button_checked_rounded
                  : Icons.radio_button_off_rounded,
              color: selected ? OceanicColors.primary : OceanicColors.textLight,
            ),
          ],
        ),
      ),
    );
  }
}
