import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../core/app_widgets.dart';
import '../../core/maritime_map_canvas.dart';
import '../../core/theme.dart';

/// 07-sos-tahan & 08b-sos-antre
class SosHoldScreen extends StatefulWidget {
  const SosHoldScreen({super.key});

  @override
  State<SosHoldScreen> createState() => _SosHoldScreenState();
}

class _SosHoldScreenState extends State<SosHoldScreen>
    with SingleTickerProviderStateMixin {
  late final AnimationController _holdCtrl;
  bool _isHolding = false;
  bool _simulateOffline = false;

  @override
  void initState() {
    super.initState();
    _holdCtrl = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 3000),
    )..addStatusListener((status) {
        if (status == AnimationStatus.completed && mounted) {
          final store = AppScope.of(context);
          store.triggerSos(offline: _simulateOffline || store.offlineMode);
          context.go('/sos-aktif');
        }
      });
  }

  @override
  void dispose() {
    _holdCtrl.dispose();
    super.dispose();
  }

  void _startHold() {
    setState(() => _isHolding = true);
    _holdCtrl.forward(from: 0);
  }

  void _cancelHold() {
    if (_holdCtrl.status == AnimationStatus.completed) return;
    setState(() => _isHolding = false);
    _holdCtrl.reverse();
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final userName = store.currentUser?.name.split(' ').first ?? 'Budi';

    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(gradient: OceanicGradients.sosDark),
        child: SafeArea(
          child: SizedBox.expand(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(22, 12, 22, 22),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                Row(
                  children: [
                    GestureDetector(
                      onTap: () => context.canPop()
                          ? context.pop()
                          : context.go('/beranda'),
                      child: Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          shape: BoxShape.circle,
                          color: Colors.white.withValues(alpha: 0.14),
                        ),
                        child: const Icon(
                          Icons.close_rounded,
                          color: Colors.white,
                        ),
                      ),
                    ),
                    const Spacer(),
                    OceanicPill(
                      label: 'SIAGA DARURAT · SOS',
                      backgroundColor: const Color(0xFF7F1D1D),
                      foregroundColor: const Color(0xFFFECACA),
                      borderColor: OceanicColors.redBright,
                      dotColor: OceanicColors.redBright,
                    ),
                    const Spacer(),
                    const SizedBox(width: 40),
                  ],
                ),
                const SizedBox(height: 22),
                const Text(
                  'Kirim sinyal SOS?',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 25,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Sinyal berisi posisi kapal dan identitas\nNahkoda, dikirim ke admin pelabuhan.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: Color(0xFFFECACA),
                    fontSize: 13,
                    height: 1.4,
                  ),
                ),
                const Spacer(),

                // Giant Hold-to-Send SOS Button with progress ring.
                GestureDetector(
                  onTapDown: (_) => _startHold(),
                  onTapUp: (_) => _cancelHold(),
                  onTapCancel: _cancelHold,
                  child: AnimatedBuilder(
                    animation: _holdCtrl,
                    builder: (context, _) {
                      final secsLeft = (3 - (_holdCtrl.value * 3)).ceil().clamp(1, 3);
                      return Column(
                        children: [
                          SizedBox(
                            width: 224,
                            height: 224,
                            child: Stack(
                              alignment: Alignment.center,
                              children: [
                                Container(
                                  width: 224,
                                  height: 224,
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: OceanicColors.redBright
                                        .withValues(alpha: _isHolding ? 0.22 : 0.14),
                                  ),
                                ),
                                Container(
                                  width: 196,
                                  height: 196,
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: OceanicColors.redBright
                                        .withValues(alpha: 0.24),
                                  ),
                                ),
                                SizedBox(
                                  width: 184,
                                  height: 184,
                                  child: CircularProgressIndicator(
                                    value: _isHolding ? _holdCtrl.value : 0,
                                    strokeWidth: 7,
                                    backgroundColor:
                                        Colors.white.withValues(alpha: 0.22),
                                    valueColor: const AlwaysStoppedAnimation<Color>(
                                      Color(0xFFFDE047),
                                    ),
                                  ),
                                ),
                                Container(
                                  width: 162,
                                  height: 162,
                                  alignment: Alignment.center,
                                  decoration: BoxDecoration(
                                    shape: BoxShape.circle,
                                    gradient: const RadialGradient(
                                      center: Alignment(0, -0.25),
                                      colors: [
                                        Color(0xFFFF5A5A),
                                        OceanicColors.red,
                                        Color(0xFF991B1B),
                                      ],
                                    ),
                                    border: Border.all(
                                      color: Colors.white,
                                      width: 3,
                                    ),
                                  ),
                                  child: Column(
                                    mainAxisSize: MainAxisSize.min,
                                    children: [
                                      const Text(
                                        'SOS',
                                        style: TextStyle(
                                          color: Colors.white,
                                          fontSize: 38,
                                          fontWeight: FontWeight.w800,
                                          letterSpacing: 2,
                                          height: 1.0,
                                        ),
                                      ),
                                      const SizedBox(height: 6),
                                      Text(
                                        _isHolding
                                            ? 'SEDANG DITAHAN'
                                            : 'TAHAN 3 DETIK',
                                        style: const TextStyle(
                                          color: Color(0xFFFEE2E2),
                                          fontSize: 10.5,
                                          fontWeight: FontWeight.w700,
                                          letterSpacing: 1.0,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 18),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 20,
                              vertical: 10,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.14),
                              borderRadius: BorderRadius.circular(99),
                              border: Border.all(
                                color: _isHolding
                                    ? const Color(0xFFFDE047)
                                    : Colors.white24,
                              ),
                            ),
                            child: Text(
                              _isHolding
                                  ? 'Tahan terus... $secsLeft detik'
                                  : 'Tekan dan tahan tombol SOS',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 13.5,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                          const SizedBox(height: 8),
                          Text(
                            _isHolding
                                ? 'Lepas jari untuk membatalkan'
                                : 'Mencegah pengiriman darurat tidak sengaja',
                            style: const TextStyle(
                              color: Color(0xFFFCA5A5),
                              fontSize: 12,
                            ),
                          ),
                        ],
                      );
                    },
                  ),
                ),

                const Spacer(),

                // Offline queue toggle for testing 08b-sos-antre.
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Checkbox(
                      value: _simulateOffline,
                      activeColor: OceanicColors.amberBright,
                      checkColor: Colors.black,
                      side: const BorderSide(color: Colors.white54),
                      onChanged: (v) =>
                          setState(() => _simulateOffline = v ?? false),
                    ),
                    const Text(
                      'Simulasikan mode offline (antre sinyal)',
                      style: TextStyle(color: Colors.white70, fontSize: 11.5),
                    ),
                  ],
                ),
                const SizedBox(height: 8),

                // Auto-attached telemetry glass card.
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: Colors.white.withValues(alpha: 0.08),
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(
                      color: Colors.white.withValues(alpha: 0.16),
                    ),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text(
                        'DATA OTOMATIS YANG DIKIRIM',
                        style: TextStyle(
                          color: Color(0xFFFECACA),
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                          letterSpacing: 0.6,
                        ),
                      ),
                      const Divider(color: Colors.white12, height: 14),
                      _SosDataRow('Kapal & Nahkoda', 'KM Samudra Jaya · $userName'),
                      const _SosDataRow('Koordinat GPS', '07°49\'12"S 109°02\'45"E'),
                      _SosDataRow(
                        'Mercusuar Terhubung',
                        _simulateOffline
                            ? 'Di luar jangkauan (Antre)'
                            : 'MA-02 · Sinyal Kuat',
                        valColor: _simulateOffline
                            ? const Color(0xFFFDE047)
                            : const Color(0xFF86EFAC),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: OutlinedButton(
                    onPressed: () => context.canPop()
                        ? context.pop()
                        : context.go('/beranda'),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: Colors.white,
                      backgroundColor: Colors.white.withValues(alpha: 0.12),
                      side: BorderSide(
                        color: Colors.white.withValues(alpha: 0.35),
                      ),
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(24),
                      ),
                    ),
                  child: const Text(
                      'Batal',
                      style: TextStyle(
                        fontSize: 14.5,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
          ),
        ),
      ),
    );
  }
}

class _SosDataRow extends StatelessWidget {
  const _SosDataRow(
    this.label,
    this.value, {
    this.valColor = Colors.white,
  });

  final String label;
  final String value;
  final Color valColor;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 3),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: const TextStyle(color: Color(0xFFFCA5A5), fontSize: 11.5),
          ),
          Text(
            value,
            style: TextStyle(
              color: valColor,
              fontSize: 11.8,
              fontWeight: FontWeight.w700,
            ),
          ),
        ],
      ),
    );
  }
}

/// 2747:829 (SOS Active Intercom) & 08b-sos-antre (SOS Offline Queue)
class SosActiveScreen extends StatefulWidget {
  const SosActiveScreen({super.key});

  @override
  State<SosActiveScreen> createState() => _SosActiveScreenState();
}

class _SosActiveScreenState extends State<SosActiveScreen> {
  Timer? _timer;
  int _elapsedSec = 18;
  bool _pttPressed = false;
  bool _speakerOn = true;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _elapsedSec++);
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  String get _formattedTimer {
    final m = (_elapsedSec ~/ 60).toString().padLeft(2, '0');
    final s = (_elapsedSec % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final queued = store.sosQueuedOffline;

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              OceanicHeader(
                title: queued ? 'Status Sinyal SOS' : 'Permintaan Bantuan SOS',
                subtitle: queued
                    ? 'KM Samudra Jaya · Mode Offline'
                    : 'Panggilan Darurat Terhubung ke Admin',
                onBack: () => context.go('/beranda'),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    children: [
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          gradient: queued
                              ? OceanicGradients.heroAmber
                              : OceanicGradients.heroRed,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Column(
                          children: [
                            OceanicPill(
                              label: queued
                                  ? 'Antre, mencoba ulang'
                                  : 'MENGHUBUNGI ADMIN PUSAT...',
                              backgroundColor:
                                  Colors.white.withValues(alpha: 0.2),
                              foregroundColor: Colors.white,
                            ),
                            const SizedBox(height: 12),
                            Text(
                              queued ? 'SOS belum terkirim' : _formattedTimer,
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: queued ? 22 : 42,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              queued
                                  ? 'Kapal di luar jangkauan mercusuar. Sinyal dikirim otomatis saat terhubung.'
                                  : 'Posko Pelabuhan Cilacap · ID: SOS-2612-04\nLokasi GPS & data kapal otomatis disertakan',
                              textAlign: TextAlign.center,
                              style: const TextStyle(
                                color: Colors.white70,
                                fontSize: 12,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),

                      if (queued) ...[
                        const OceanicCard(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Detail Sinyal Darurat',
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              SizedBox(height: 6),
                              InfoKeyValueRow(
                                label: 'Penyimpanan',
                                value: 'Tersimpan Lokal',
                              ),
                              InfoKeyValueRow(
                                label: 'Waktu Pemicuan',
                                value: '13.24 WIB · Hari ini',
                              ),
                              InfoKeyValueRow(
                                label: 'Posisi Terakhir',
                                value: '7°41\'S 109°02\'E',
                              ),
                              InfoKeyValueRow(
                                label: 'Status Admin',
                                value: 'Menunggu konfirmasi',
                                valueColor: OceanicColors.amberDark,
                                showDivider: false,
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 18),
                        OceanicPrimaryButton(
                          label: 'Coba Kirim Ulang Sekarang',
                          icon: Icons.wifi_tethering_rounded,
                          onPressed: () {
                            store.retrySosSend();
                            showOceanicSnack(
                              context,
                              'Koneksi MA-02 pulih. Sinyal SOS berhasil terkirim!',
                            );
                          },
                        ),
                      ] else ...[
                        OceanicCard(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'Jenis darurat',
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                              const SizedBox(height: 10),
                              Wrap(
                                spacing: 8,
                                runSpacing: 8,
                                children: [
                                  'Mesin rusak',
                                  'Medis',
                                  'Kebocoran',
                                  'Kebakaran',
                                ]
                                    .map(
                                      (t) => ChoiceChip(
                                        label: Text(t),
                                        selected: store.sosEmergencyType == t,
                                        selectedColor: OceanicColors.red,
                                        labelStyle: TextStyle(
                                          color: store.sosEmergencyType == t
                                              ? Colors.white
                                              : OceanicColors.textPrimary,
                                          fontWeight: FontWeight.w600,
                                        ),
                                        onSelected: (_) =>
                                            store.setSosEmergencyType(t),
                                      ),
                                    )
                                    .toList(),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 14),
                        OceanicCard(
                          child: Column(
                            children: [
                              const Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    'Interkom Langsung ke Admin',
                                    style: TextStyle(
                                      fontSize: 13.5,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                  OceanicPill(
                                    label: 'Terhubung',
                                    backgroundColor: OceanicColors.greenBg,
                                    foregroundColor: OceanicColors.greenDark,
                                    dotColor: OceanicColors.green,
                                  ),
                                ],
                              ),
                              const SizedBox(height: 6),
                              const Align(
                                alignment: Alignment.centerLeft,
                                child: Text(
                                  'Saluran Suara: Admin Operasional & SAR (CH-16)',
                                  style: TextStyle(
                                    fontSize: 11.2,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 14),
                              GestureDetector(
                                onTapDown: (_) =>
                                    setState(() => _pttPressed = true),
                                onTapUp: (_) =>
                                    setState(() => _pttPressed = false),
                                onTapCancel: () =>
                                    setState(() => _pttPressed = false),
                                child: Container(
                                  width: double.infinity,
                                  padding: const EdgeInsets.symmetric(
                                    vertical: 14,
                                  ),
                                  decoration: BoxDecoration(
                                    color: _pttPressed
                                        ? OceanicColors.greenDark
                                        : OceanicColors.navy,
                                    borderRadius: BorderRadius.circular(14),
                                  ),
                                  child: Row(
                                    mainAxisAlignment: MainAxisAlignment.center,
                                    children: [
                                      const Icon(
                                        Icons.mic_rounded,
                                        color: Colors.white,
                                      ),
                                      const SizedBox(width: 8),
                                      Text(
                                        _pttPressed
                                            ? 'Sedang Bicara ke Admin...'
                                            : 'Tahan untuk Bicara ke Admin (PTT)',
                                        style: const TextStyle(
                                          color: Colors.white,
                                          fontWeight: FontWeight.w700,
                                          fontSize: 13,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                              const SizedBox(height: 10),
                              SwitchListTile(
                                value: _speakerOn,
                                contentPadding: EdgeInsets.zero,
                                title: const Text(
                                  'Speaker On',
                                  style: TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                onChanged: (v) =>
                                    setState(() => _speakerOn = v),
                              ),
                            ],
                          ),
                        ),
                      ],
                      const SizedBox(height: 14),
                      OceanicSecondaryButton(
                        label: 'Batalkan SOS',
                        foregroundColor: OceanicColors.red,
                        borderColor: OceanicColors.redBorder,
                        onPressed: () {
                          store.cancelSos();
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

/// 2747:711 Menerima panggilan SOS dari Admin
class SosDispatchScreen extends StatelessWidget {
  const SosDispatchScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Panggilan Darurat',
                subtitle: 'SOS dari Admin · 19:42 WIB',
                trailing: OceanicPill(
                  label: 'Prioritas Tinggi',
                  backgroundColor: OceanicColors.redBg,
                  foregroundColor: OceanicColors.redDark,
                  dotColor: OceanicColors.red,
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    children: [
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          gradient: OceanicGradients.heroRed,
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: const Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'SOS: KM Bahari Sejahtera butuh bantuan',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 15.5,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            SizedBox(height: 4),
                            Text(
                              'ID Kapal: KPL-008 · Jarak 14,2 km · Mesin mati & 1 kru cedera',
                              style: TextStyle(
                                color: Color(0xFFFEE2E2),
                                fontSize: 11.8,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(20),
                        child: const MaritimeMapCanvas(
                          height: 280,
                          showRescueRoute: true,
                        ),
                      ),
                      const SizedBox(height: 14),
                      const OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  'Rute Bantuan & Evakuasi',
                                  style: TextStyle(
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                OceanicPill(
                                  label: 'ETA 38 Menit',
                                  backgroundColor: OceanicColors.blueSoft,
                                  foregroundColor: OceanicColors.primary,
                                ),
                              ],
                            ),
                            SizedBox(height: 6),
                            InfoKeyValueRow(
                              label: 'Rute Menuju Kapal',
                              value: '14,2 km',
                            ),
                            InfoKeyValueRow(
                              label: 'Rute Evakuasi ke Dermaga',
                              value: '18,6 km',
                            ),
                            InfoKeyValueRow(
                              label: 'Koordinat KPL-008',
                              value: '07°52\'S 109°08\'E',
                            ),
                            InfoKeyValueRow(
                              label: 'Kanal Komunikasi',
                              value: 'Interkom Darurat CH-16',
                              showDivider: false,
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                      OceanicPrimaryButton(
                        label: 'Terima Tugas & Navigasi Bantuan',
                        color: OceanicColors.red,
                        onPressed: () {
                          showOceanicSnack(
                            context,
                            'Konfirmasi dikirim ke Admin Cilacap. Rute evakuasi dibuka.',
                          );
                          context.push('/peta');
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
