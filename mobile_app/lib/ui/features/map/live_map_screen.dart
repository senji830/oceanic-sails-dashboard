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

  void _showLayersSheet(BuildContext context, MapMode mode, ValueChanged<MapMode> onSelect) {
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
                onSelect(MapMode.berlayar);
                Navigator.of(ctx).pop();
              },
            ),
            _LayerOption(
              title: 'Gelombang',
              subtitle: 'Prakiraan tinggi gelombang per zona & angin',
              selected: mode == MapMode.gelombang,
              onTap: () {
                onSelect(MapMode.gelombang);
                Navigator.of(ctx).pop();
              },
            ),
            _LayerOption(
              title: 'Bersandar',
              subtitle: 'Posisi kapal di Dermaga PPS Cilacap',
              selected: mode == MapMode.bersandar,
              onTap: () {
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
    final isOffline = store.offlineMode || isKru;

    return Scaffold(
      backgroundColor: OceanicColors.seaTop,
      body: Stack(
        fit: StackFit.expand,
        children: [
          // Full-bleed interactive maritime map.
          Positioned.fill(
            child: InteractiveViewer(
              transformationController: _transformController,
              minScale: 0.9,
              maxScale: 2.8,
              child: MaritimeMapCanvas(
                isOffline: isOffline,
                showWaveOverlay: isWave,
                docked: mode == MapMode.bersandar,
              ),
            ),
          ),

          // Top floating card (MA-02) + Layers & Collapse buttons (Images 9, 10, 11).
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

          // Right-side vertical map controls + SOS FAB (hidden while sheet expanded).
          if (!_sheetExpanded)
            Positioned(
              right: 16,
              bottom: isWave ? 228 : 238,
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
                  const SizedBox(height: 10),
                  _GlassCircleBtn(
                    icon: Icons.cloud_outlined,
                    filledWhite: isWave,
                    onTap: () => store.setMapMode(
                      isWave ? MapMode.berlayar : MapMode.gelombang,
                    ),
                  ),
                  const SizedBox(height: 16),
                  FloatingSosFab(
                    showHoldHint: false,
                    onTap: () => context.push('/sos'),
                  ),
                ],
              ),
            ),

          // Bottom sheet: dark-navy Wave card (Image 11) OR white Berlayar sheet (Images 9 & 10).
          Positioned(
            left: isWave ? 16 : 0,
            right: isWave ? 16 : 0,
            bottom: isWave ? (18 + MediaQuery.paddingOf(context).bottom) : 0,
            child: isWave
                ? _WaveTelemetryBottomCard(
                    onOpenWeather: () => context.push('/cuaca'),
                  )
                : AnimatedContainer(
                    duration: const Duration(milliseconds: 240),
                    curve: Curves.easeOutCubic,
                    padding: EdgeInsets.fromLTRB(
                      20,
                      12,
                      20,
                      20 + MediaQuery.paddingOf(context).bottom,
                    ),
                    decoration: const BoxDecoration(
                      color: Colors.white,
                      borderRadius:
                          BorderRadius.vertical(top: Radius.circular(28)),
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
                          onTap: () =>
                              setState(() => _sheetExpanded = !_sheetExpanded),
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
                              if (!_sheetExpanded) ...[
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
                                    Text(
                                      'Geser ke atas untuk detail kapal',
                                      style: TextStyle(
                                        fontSize: 11.2,
                                        fontWeight: FontWeight.w600,
                                        color: OceanicColors.textSecondary,
                                      ),
                                    ),
                                  ],
                                ),
                              ] else ...[
                                const SizedBox(height: 14),
                                Row(
                                  children: [
                                    const Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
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
                                      label: mode == MapMode.bersandar
                                          ? 'Bersandar'
                                          : 'Live · Normal',
                                      backgroundColor: mode == MapMode.bersandar
                                          ? const Color(0xFFF1F5F9)
                                          : OceanicColors.greenBg,
                                      foregroundColor: mode == MapMode.bersandar
                                          ? OceanicColors.textSecondary
                                          : OceanicColors.greenDark,
                                      dotColor: mode == MapMode.bersandar
                                          ? OceanicColors.textMuted
                                          : OceanicColors.green,
                                    ),
                                  ],
                                ),
                              ],
                            ],
                          ),
                        ),
                        if (_sheetExpanded) ...[
                          const SizedBox(height: 14),
                          VesselTelemetryDiagram(
                            fuelText: '68%',
                            iceText: '2,1 ton',
                            engineText: 'Normal',
                            signalText: isOffline ? 'Lemah' : 'Kuat',
                          ),
                        ],
                        const SizedBox(height: 12),
                        Container(
                          padding: _sheetExpanded
                              ? const EdgeInsets.symmetric(
                                  horizontal: 14,
                                  vertical: 12,
                                )
                              : EdgeInsets.zero,
                          decoration: _sheetExpanded
                              ? BoxDecoration(
                                  color: Colors.white,
                                  borderRadius: BorderRadius.circular(18),
                                  border:
                                      Border.all(color: OceanicColors.border),
                                )
                              : null,
                          child: RouteBoatProgressSlider(
                            progress: mode == MapMode.bersandar ? 0.08 : 0.66,
                            statusLabel: mode == MapMode.bersandar
                                ? 'Sabtu, 5 Des · 05.30'
                                : _sheetExpanded
                                    ? '66% perjalanan · sisa 19 km'
                                    : '66% perjalanan',
                          ),
                        ),
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.symmetric(vertical: 12),
                          decoration: BoxDecoration(
                            color: _sheetExpanded
                                ? Colors.white
                                : const Color(0xFFF5F8FD),
                            borderRadius: BorderRadius.circular(16),
                            border: _sheetExpanded
                                ? Border.all(color: OceanicColors.border)
                                : null,
                          ),
                          child: Row(
                            children: [
                              const _StatCell('6,2 kn', 'Kecepatan'),
                              _vDivider(),
                              const _StatCell('142° SE', 'Arah'),
                              _vDivider(),
                              const _StatCell('38 km', 'Tempuh'),
                              _vDivider(),
                              _StatCell(
                                _sheetExpanded ? '8 km' : '19 km',
                                _sheetExpanded ? 'Ke MA-02' : 'Sisa',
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
    );
  }

  Widget _vDivider() {
    return Container(width: 1, height: 28, color: const Color(0xFFDCE4F0));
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
