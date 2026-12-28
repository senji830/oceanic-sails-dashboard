import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

/// 15-pin-pengesahan
class PinSigningScreen extends StatefulWidget {
  const PinSigningScreen({super.key, required this.reportId});

  final String reportId;

  @override
  State<PinSigningScreen> createState() => _PinSigningScreenState();
}

class _PinSigningScreenState extends State<PinSigningScreen> {
  String _pin = '';

  void _pressDigit(String digit) {
    if (_pin.length >= 6) return;
    setState(() => _pin += digit);
    if (_pin.length == 6) {
      Future<void>.delayed(const Duration(milliseconds: 220), () {
        if (!mounted) return;
        final store = AppScope.of(context);
        store.signReport(widget.reportId);
        context.go('/laporan/${widget.reportId}/terkirim');
      });
    }
  }

  void _backspace() {
    if (_pin.isEmpty) return;
    setState(() => _pin = _pin.substring(0, _pin.length - 1));
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final report = store.reportById(widget.reportId);
    final name = store.currentUser?.name ?? 'Budi Santoso';

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Pengesahan',
                subtitle: 'Tanda tangan digital laporan',
              ),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(24, 6, 24, 20),
                  child: Column(
                    children: [
                      OceanicCard(
                        padding: const EdgeInsets.all(14),
                        child: Row(
                          children: [
                            const Icon(
                              Icons.lock_outline_rounded,
                              color: OceanicColors.primary,
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    '${report.title} · ${report.vesselName}',
                                    style: const TextStyle(
                                      fontSize: 12.5,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.navy,
                                    ),
                                  ),
                                  Text(
                                    '${report.tankCount} tangki · ${report.totalKg} kg · BBM ${report.fuelOtherPortLiters} L',
                                    style: const TextStyle(
                                      fontSize: 11,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 22),
                      const Text(
                        'Masukkan PIN Nahkoda',
                        style: TextStyle(
                          fontSize: 19,
                          fontWeight: FontWeight.w700,
                          color: OceanicColors.navy,
                        ),
                      ),
                      const SizedBox(height: 6),
                      const Text(
                        'PIN 6 digit dipakai sebagai tanda tangan laporan.',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                          fontSize: 12.5,
                          color: OceanicColors.textSecondary,
                        ),
                      ),
                      const SizedBox(height: 6),
                      OceanicPill(
                        label: 'Nakhoda: $name',
                        backgroundColor: OceanicColors.blueSoft,
                        foregroundColor: OceanicColors.navy,
                      ),
                      const SizedBox(height: 24),
                      // 6 PIN dots.
                      Row(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: List.generate(6, (i) {
                          final filled = i < _pin.length;
                          return Container(
                            width: 18,
                            height: 18,
                            margin: const EdgeInsets.symmetric(horizontal: 9),
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: filled
                                  ? OceanicColors.navy
                                  : Colors.white,
                              border: Border.all(
                                color: filled
                                    ? OceanicColors.navy
                                    : OceanicColors.borderInput,
                                width: 1.8,
                              ),
                            ),
                          );
                        }),
                      ),
                      const Spacer(),
                      _NumericKeypad(
                        onDigit: _pressDigit,
                        onBackspace: _backspace,
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Masukkan 6 digit apa saja untuk simulasi pengesahan.',
                        style: TextStyle(
                          fontSize: 10.5,
                          color: OceanicColors.textLight,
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

class _NumericKeypad extends StatelessWidget {
  const _NumericKeypad({
    required this.onDigit,
    required this.onBackspace,
  });

  final ValueChanged<String> onDigit;
  final VoidCallback onBackspace;

  @override
  Widget build(BuildContext context) {
    final rows = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'del'],
    ];

    return Column(
      children: rows.map((row) {
        return Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: row.map((key) {
              if (key.isEmpty) return const SizedBox(width: 72, height: 58);
              final isDel = key == 'del';
              return Material(
                color: isDel ? Colors.transparent : Colors.white,
                shape: const CircleBorder(),
                elevation: 0,
                child: InkWell(
                  customBorder: const CircleBorder(),
                  onTap: isDel ? onBackspace : () => onDigit(key),
                  child: Container(
                    width: 72,
                    height: 58,
                    alignment: Alignment.center,
                    decoration: isDel
                        ? null
                        : BoxDecoration(
                            shape: BoxShape.circle,
                            border: Border.all(color: OceanicColors.border),
                            boxShadow: OceanicShadows.soft,
                          ),
                    child: isDel
                        ? const Icon(
                            Icons.backspace_outlined,
                            color: OceanicColors.navy,
                          )
                        : Text(
                            key,
                            style: const TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.w700,
                              color: OceanicColors.navy,
                            ),
                          ),
                  ),
                ),
              );
            }).toList(),
          ),
        );
      }).toList(),
    );
  }
}

/// 16-laporan-terkirim
class ReportLockedScreen extends StatelessWidget {
  const ReportLockedScreen({super.key, required this.reportId});

  final String reportId;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final report = store.reportById(reportId);

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: SizedBox.expand(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(22, 24, 22, 24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                const Spacer(),
                Container(
                  width: 84,
                  height: 84,
                  decoration: BoxDecoration(
                    color: OceanicColors.greenBg,
                    shape: BoxShape.circle,
                    border: Border.all(
                      color: OceanicColors.greenBorder,
                      width: 3,
                    ),
                  ),
                  child: const Icon(
                    Icons.verified_rounded,
                    color: OceanicColors.greenDark,
                    size: 46,
                  ),
                ),
                const SizedBox(height: 16),
                const OceanicPill(
                  label: '✓ PENGESAHAN SELESAI',
                  backgroundColor: OceanicColors.greenBg,
                  foregroundColor: OceanicColors.greenDark,
                ),
                const SizedBox(height: 12),
                const Text(
                  'Laporan dikunci',
                  style: TextStyle(
                    fontSize: 23,
                    fontWeight: FontWeight.w800,
                    color: OceanicColors.navy,
                  ),
                ),
                const SizedBox(height: 6),
                const Text(
                  'Laporan dikirim ke admin saat kapal\ndalam jangkauan mercusuar apung.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 12.8,
                    color: OceanicColors.textSecondary,
                  ),
                ),
                const SizedBox(height: 12),
                OceanicPill(
                  label: report.queuedOffline
                      ? 'Antre sinkronisasi'
                      : 'Terkirim ke Admin Cilacap',
                  backgroundColor: report.queuedOffline
                      ? OceanicColors.amberBg
                      : OceanicColors.blueSoft,
                  foregroundColor: report.queuedOffline
                      ? OceanicColors.amberDark
                      : OceanicColors.primary,
                  dotColor: report.queuedOffline
                      ? OceanicColors.amber
                      : OceanicColors.primary,
                ),
                const SizedBox(height: 20),
                OceanicCard(
                  child: Column(
                    children: [
                      InfoKeyValueRow(
                        label: 'Pelayaran',
                        value: report.title,
                      ),
                      InfoKeyValueRow(
                        label: 'Kapal',
                        value: '${report.vesselName} (${report.vesselCode})',
                      ),
                      InfoKeyValueRow(
                        label: 'Ringkasan Muatan',
                        value: '${report.tankCount} tangki · ${report.totalKg} kg',
                      ),
                      InfoKeyValueRow(
                        label: 'BBM Pelabuhan Lain',
                        value:
                            '${report.fuelOtherPortLiters} liter · ${report.receiptCount} Struk',
                      ),
                      InfoKeyValueRow(
                        label: 'Disahkan Oleh',
                        value: report.signedBy ?? 'Budi Santoso',
                        valueColor: OceanicColors.greenDark,
                        showDivider: false,
                      ),
                    ],
                  ),
                ),
                const Spacer(),
                OceanicPrimaryButton(
                  label: 'Kembali ke Daftar Laporan',
                  onPressed: () => context.go('/laporan'),
                ),
                const SizedBox(height: 10),
                OceanicSecondaryButton(
                  label: 'Ke Beranda',
                  onPressed: () {
                    AppScope.of(context).selectMainTab(0);
                    context.go('/beranda');
                  },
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
