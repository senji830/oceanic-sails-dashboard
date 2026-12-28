import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class TankDetailScreen extends StatefulWidget {
  const TankDetailScreen({super.key, required this.tankNumber});

  final int tankNumber;

  @override
  State<TankDetailScreen> createState() => _TankDetailScreenState();
}

class _TankDetailScreenState extends State<TankDetailScreen> {
  int _page = 1; // 1 = Kalkulasi Netto, 2 = Harga & Estimasi Aset

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final tank = store.tankByNumber(widget.tankNumber);

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              OceanicHeader(
                title: _page == 1
                    ? 'Data Tangkapan · Tangki #0${tank.number}'
                    : 'Harga, Total Aset & Detail',
                subtitle: 'KM Samudra Jaya · Hal. $_page/2',
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 0, 20, 10),
                child: Container(
                  padding: const EdgeInsets.all(4),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: OceanicColors.border),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: _PagePill(
                          label: '1. Bobot Netto',
                          active: _page == 1,
                          onTap: () => setState(() => _page = 1),
                        ),
                      ),
                      Expanded(
                        child: _PagePill(
                          label: '2. Harga & Aset',
                          active: _page == 2,
                          onTap: () => setState(() => _page = 2),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: _page == 1
                      ? _buildPageOne(tank)
                      : _buildPageTwo(context, tank),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildPageOne(TankRecord tank) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(18),
          decoration: BoxDecoration(
            gradient: tank.isFilled
                ? OceanicGradients.heroBlue
                : const LinearGradient(
                    colors: [Color(0xFF475569), Color(0xFF64748B)],
                  ),
            borderRadius: BorderRadius.circular(22),
            boxShadow: OceanicShadows.button,
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'DATA TANGKAPAN TANGKI #0${tank.number}',
                    style: const TextStyle(
                      color: Colors.white70,
                      fontSize: 10,
                      fontWeight: FontWeight.w700,
                      letterSpacing: 0.6,
                    ),
                  ),
                  OceanicPill(
                    label: tank.isFilled
                        ? 'Terisi ${(tank.fillRatio * 100).round()}%'
                        : 'Kosong',
                    backgroundColor: Colors.white.withValues(alpha: 0.2),
                    foregroundColor: Colors.white,
                    fontSize: 10,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                '${tank.netKg} kg',
                style: const TextStyle(
                  color: Colors.white,
                  fontSize: 34,
                  fontWeight: FontWeight.w800,
                ),
              ),
              Text(
                'Berat estimasi ikan tersimpan · Kapasitas maks. ${tank.capacityKg} kg',
                style: const TextStyle(
                  color: Colors.white70,
                  fontSize: 11.5,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        OceanicCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'Jenis Ikan yang Ditangkap',
                style: TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w700,
                  color: OceanicColors.textPrimary,
                ),
              ),
              const SizedBox(height: 10),
              if (tank.lines.isEmpty)
                const Text(
                  'Belum ada tangkapan tercatat pada tangki ini.',
                  style: TextStyle(color: OceanicColors.textSecondary),
                )
              else
                ...tank.lines.map(
                  (line) => InfoKeyValueRow(
                    label: 'Ikan ${line.species}',
                    value: '${line.weightKg} kg',
                    showDivider: line != tank.lines.last,
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        OceanicCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Rincian Berat Tangki Terisi',
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w700,
                      color: OceanicColors.textPrimary,
                    ),
                  ),
                  OceanicPill(
                    label: 'Kalkulasi Netto',
                    backgroundColor: OceanicColors.blueSoft,
                    foregroundColor: OceanicColors.primary,
                    fontSize: 10,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              InfoKeyValueRow(
                label: '1. Berat Keseluruhan (Bruto)',
                value: '${tank.brutoKg} kg',
              ),
              InfoKeyValueRow(
                label: '2. Dikurangi Berat Es',
                value: '- ${tank.iceKg} kg',
                valueColor: OceanicColors.cyan,
              ),
              InfoKeyValueRow(
                label: '3. Dikurangi Berat Air',
                value: '- ${tank.waterKg} kg',
                valueColor: OceanicColors.cyan,
              ),
              InfoKeyValueRow(
                label: 'Berat Bersih Ikan (Netto)',
                value: '${tank.netKg} kg',
                valueColor: OceanicColors.greenDark,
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
                'Lokasi & Waktu Penjaringan',
                style: TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w700,
                  color: OceanicColors.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              InfoKeyValueRow(
                label: 'Zona & Sektor',
                value: '${tank.zone} · ${tank.sector}',
              ),
              InfoKeyValueRow(
                label: 'Koordinat',
                value: tank.coordinates,
              ),
              InfoKeyValueRow(
                label: 'Waktu Pencatatan',
                value: tank.recordedAt,
                showDivider: false,
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        OceanicPrimaryButton(
          label: 'Lihat Harga & Total Aset (Hal. 2) →',
          onPressed: () => setState(() => _page = 2),
        ),
      ],
    );
  }

  Widget _buildPageTwo(BuildContext context, TankRecord tank) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        OceanicCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Kalkulasi Harga × Berat Ikan',
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w700,
                      color: OceanicColors.textPrimary,
                    ),
                  ),
                  OceanicPill(
                    label: 'Estimasi Aset',
                    backgroundColor: OceanicColors.greenBg,
                    foregroundColor: OceanicColors.greenDark,
                    fontSize: 10,
                  ),
                ],
              ),
              const SizedBox(height: 12),
              if (tank.lines.isEmpty)
                const Text(
                  'Kosong - belum ada nilai aset tangki.',
                  style: TextStyle(color: OceanicColors.textSecondary),
                )
              else
                ...tank.lines.map(
                  (line) => Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: OceanicColors.surfaceMuted,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: OceanicColors.border),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Ikan ${line.species}',
                                style: const TextStyle(
                                  fontSize: 13,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.textPrimary,
                                ),
                              ),
                              Text(
                                '${FormatHelper.rupiah(line.pricePerKg)}/kg × ${line.weightKg} kg',
                                style: const TextStyle(
                                  fontSize: 11.2,
                                  color: OceanicColors.textSecondary,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Text(
                          FormatHelper.rupiah(line.subtotal),
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w700,
                            color: OceanicColors.navy,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              const SizedBox(height: 6),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  gradient: OceanicGradients.heroGreen,
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'TOTAL ESTIMASI ASET TANGKI #0${tank.number}',
                      style: const TextStyle(
                        color: Color(0xFFDCFCE7),
                        fontSize: 10,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      FormatHelper.rupiah(tank.totalAssetRp),
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 22,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                  ],
                ),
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
                'Detail Pendukung Tangki',
                style: TextStyle(
                  fontSize: 13.5,
                  fontWeight: FontWeight.w700,
                  color: OceanicColors.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              InfoKeyValueRow(
                label: 'Suhu Tangki & Es',
                value: '${FormatHelper.decimalComma(tank.tempC)} °C · Es Cukup',
              ),
              InfoKeyValueRow(
                label: 'Kualitas / Grade',
                value: tank.grade,
                valueColor: OceanicColors.greenDark,
              ),
              InfoKeyValueRow(
                label: 'Scan AI',
                value: '${tank.aiConfidence}% (${tank.aiMatched ? "Sesuai" : "Koreksi"})',
              ),
              InfoKeyValueRow(
                label: 'Alat Tangkap',
                value: tank.gear,
              ),
              InfoKeyValueRow(
                label: 'Dicatat Oleh',
                value: tank.recordedBy,
              ),
              InfoKeyValueRow(
                label: 'Catatan',
                value: tank.note,
                showDivider: false,
              ),
            ],
          ),
        ),
        const SizedBox(height: 18),
        OceanicPrimaryButton(
          label: 'Simpan & Laporkan',
          icon: Icons.check_circle_outline_rounded,
          onPressed: () {
            showOceanicSnack(
              context,
              'Data Tangki #0${tank.number} disimpan dan siap dilaporkan.',
            );
            context.pop();
          },
        ),
        const SizedBox(height: 10),
        OceanicSecondaryButton(
          label: 'Catat Tambahan di Tangki Ini',
          onPressed: () {
            AppScope.of(context).catchDraft.tankNumber = tank.number;
            context.push('/tangkapan-kru/input');
          },
        ),
      ],
    );
  }
}

class _PagePill extends StatelessWidget {
  const _PagePill({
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
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: active ? OceanicColors.navy : Colors.transparent,
          borderRadius: BorderRadius.circular(9),
        ),
        child: Text(
          label,
          textAlign: TextAlign.center,
          style: TextStyle(
            fontSize: 12,
            fontWeight: FontWeight.w700,
            color: active ? Colors.white : OceanicColors.textSecondary,
          ),
        ),
      ),
    );
  }
}
