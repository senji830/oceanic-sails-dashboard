import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

/// 17-logistik-kru
class LogisticsScreen extends StatelessWidget {
  const LogisticsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final safetyReady = store.safetyGear.where((s) => s.checked).length;

    return MaritimePageBg(
      child: SafeArea(
        bottom: false,
        child: Column(
          children: [
            OceanicHeader(
              title: 'Logistik',
              subtitle: 'Stok kapal sebelum berlayar · KM Samudra Jaya',
              showBack: false,
              trailing: OceanicPill(
                label: store.offlineMode
                    ? 'Offline'
                    : 'Tersinkron ${store.lastSyncLabel}',
                backgroundColor: store.offlineMode
                    ? OceanicColors.amberBg
                    : OceanicColors.greenBg,
                foregroundColor: store.offlineMode
                    ? OceanicColors.amberDark
                    : OceanicColors.greenDark,
                dotColor: store.offlineMode
                    ? OceanicColors.amber
                    : OceanicColors.green,
                fontSize: 9.8,
              ),
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 32),
                child: Column(
                  children: [
                    // Card 1: Stok Perbekalan with steppers.
                    OceanicCard(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              Text(
                                'Stok Perbekalan',
                                style: TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.textPrimary,
                                ),
                              ),
                              OceanicPill(
                                label: '3 Kategori',
                                backgroundColor: OceanicColors.blueSoft,
                                foregroundColor: Color(0xFF1D4ED8),
                                fontSize: 10,
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          _StepperStockTile(
                            icon: Icons.local_gas_station_rounded,
                            iconBg: OceanicColors.blueTint,
                            iconColor: OceanicColors.primary,
                            title: 'BBM (liter)',
                            subtitle: 'Target berlayar 1.200 L',
                            value: store.fuelLiters,
                            onMinus: () => store.adjustFuel(-50),
                            onPlus: () => store.adjustFuel(50),
                          ),
                          const SizedBox(height: 10),
                          _StepperStockTile(
                            icon: Icons.ac_unit_rounded,
                            iconBg: OceanicColors.cyanBg,
                            iconColor: OceanicColors.cyan,
                            title: 'Es (kg)',
                            subtitle: 'Pendingin palka ikan',
                            value: store.iceKg,
                            onMinus: () => store.adjustIce(-50),
                            onPlus: () => store.adjustIce(50),
                          ),
                          const SizedBox(height: 10),
                          _StepperStockTile(
                            icon: Icons.water_drop_rounded,
                            iconBg: const Color(0xFFECFEFF),
                            iconColor: const Color(0xFF0891B2),
                            title: 'Air (liter)',
                            subtitle: 'Air tawar & sanitasi',
                            value: store.waterLiters,
                            onMinus: () => store.adjustWater(-50),
                            onPlus: () => store.adjustWater(50),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Card 2: Alat Keselamatan checklist.
                    OceanicCard(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            mainAxisAlignment: MainAxisAlignment.spaceBetween,
                            children: [
                              const Text(
                                'Alat keselamatan',
                                style: TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.textPrimary,
                                ),
                              ),
                              OceanicPill(
                                label: '$safetyReady / ${store.safetyGear.length} Siap',
                                backgroundColor:
                                    safetyReady == store.safetyGear.length
                                        ? OceanicColors.greenBg
                                        : OceanicColors.amberBg,
                                foregroundColor:
                                    safetyReady == store.safetyGear.length
                                        ? OceanicColors.greenDark
                                        : OceanicColors.amberDark,
                                fontSize: 10,
                              ),
                            ],
                          ),
                          const SizedBox(height: 10),
                          ...store.safetyGear.map(
                            (gear) => Padding(
                              padding: const EdgeInsets.only(bottom: 8),
                              child: InkWell(
                                borderRadius: BorderRadius.circular(12),
                                onTap: () => store.toggleSafetyGear(gear.id),
                                child: Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 12,
                                    vertical: 10,
                                  ),
                                  decoration: BoxDecoration(
                                    color: gear.checked
                                        ? OceanicColors.surfaceMuted
                                        : OceanicColors.amberSoft,
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(
                                      color: gear.checked
                                          ? OceanicColors.border
                                          : OceanicColors.amberBorder,
                                    ),
                                  ),
                                  child: Row(
                                    children: [
                                      Icon(
                                        gear.checked
                                            ? Icons.check_box_rounded
                                            : Icons
                                                .check_box_outline_blank_rounded,
                                        color: gear.checked
                                            ? OceanicColors.primary
                                            : OceanicColors.amber,
                                        size: 21,
                                      ),
                                      const SizedBox(width: 10),
                                      Expanded(
                                        child: Text(
                                          gear.label,
                                          style: const TextStyle(
                                            fontSize: 13,
                                            fontWeight: FontWeight.w600,
                                            color: OceanicColors.textPrimary,
                                          ),
                                        ),
                                      ),
                                      Text(
                                        gear.checked
                                            ? gear.readyNote
                                            : 'Belum dicek',
                                        style: TextStyle(
                                          fontSize: 11,
                                          fontWeight: FontWeight.w600,
                                          color: gear.checked
                                              ? OceanicColors.greenDark
                                              : OceanicColors.amberDark,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Card 3: Isi BBM di pelabuhan lain.
                    OceanicCard(
                      color: OceanicColors.blueSurface,
                      borderColor: OceanicColors.blueBorder,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Isi BBM di pelabuhan lain?',
                                      style: TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                    Text(
                                      'Isi di luar pelabuhan asal?',
                                      style: TextStyle(
                                        fontSize: 11.2,
                                        color: OceanicColors.textBody,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              Container(
                                padding: const EdgeInsets.all(3),
                                decoration: BoxDecoration(
                                  color: Colors.white,
                                  borderRadius: BorderRadius.circular(99),
                                  border: Border.all(
                                    color: OceanicColors.blueBorder,
                                  ),
                                ),
                                child: Row(
                                  mainAxisSize: MainAxisSize.min,
                                  children: [
                                    _ToggleSeg(
                                      'Tidak',
                                      !store.refuelOtherPort,
                                      () => store.setRefuelOtherPort(false),
                                    ),
                                    _ToggleSeg(
                                      'Ya',
                                      store.refuelOtherPort,
                                      () => store.setRefuelOtherPort(true),
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ),
                          if (store.refuelOtherPort) ...[
                            const SizedBox(height: 14),
                            OceanicSecondaryButton(
                              label: 'Catat Pengisian BBM',
                              foregroundColor: OceanicColors.primary,
                              borderColor: const Color(0xFF93C5FD),
                              height: 44,
                              onPressed: () => context.push('/logistik/bbm'),
                            ),
                          ],
                        ],
                      ),
                    ),
                    const SizedBox(height: 18),

                    OceanicPrimaryButton(
                      label: 'Simpan dan Sinkronkan',
                      onPressed: () {
                        store.saveLogistics();
                        showOceanicSnack(
                          context,
                          store.offlineMode
                              ? 'Stok logistik disimpan lokal (menunggu sinyal MA-02).'
                              : 'Stok logistik disimpan dan tersinkron ke pelabuhan.',
                        );
                      },
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Terakhir tersinkron ${store.lastSyncLabel} · MA-02 Terhubung',
                      style: const TextStyle(
                        fontSize: 11,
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
    );
  }
}

class _StepperStockTile extends StatelessWidget {
  const _StepperStockTile({
    required this.icon,
    required this.iconBg,
    required this.iconColor,
    required this.title,
    required this.subtitle,
    required this.value,
    required this.onMinus,
    required this.onPlus,
  });

  final IconData icon;
  final Color iconBg;
  final Color iconColor;
  final String title;
  final String subtitle;
  final int value;
  final VoidCallback onMinus;
  final VoidCallback onPlus;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(11),
      decoration: BoxDecoration(
        color: OceanicColors.surfaceMuted,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: OceanicColors.border),
      ),
      child: Row(
        children: [
          Container(
            width: 38,
            height: 38,
            decoration: BoxDecoration(
              color: iconBg,
              borderRadius: BorderRadius.circular(11),
            ),
            child: Icon(icon, color: iconColor, size: 20),
          ),
          const SizedBox(width: 10),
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
                Text(
                  subtitle,
                  style: const TextStyle(
                    fontSize: 10.5,
                    color: OceanicColors.textSecondary,
                  ),
                ),
              ],
            ),
          ),
          _StepBtn('-', Colors.white, OceanicColors.navy, onMinus),
          const SizedBox(width: 4),
          Container(
            width: 48,
            height: 34,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: OceanicColors.blueSurface,
              borderRadius: BorderRadius.circular(10),
              border: Border.all(color: OceanicColors.blueBorder),
            ),
            child: Text(
              '$value',
              style: const TextStyle(
                fontSize: 12.5,
                fontWeight: FontWeight.w700,
                color: OceanicColors.navy,
              ),
            ),
          ),
          const SizedBox(width: 4),
          _StepBtn('+', OceanicColors.navy, Colors.white, onPlus),
        ],
      ),
    );
  }
}

class _StepBtn extends StatelessWidget {
  const _StepBtn(this.label, this.bg, this.fg, this.onTap);

  final String label;
  final Color bg;
  final Color fg;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 30,
        height: 34,
        alignment: Alignment.center,
        decoration: BoxDecoration(
          color: bg,
          borderRadius: BorderRadius.circular(10),
          border: bg == Colors.white
              ? Border.all(color: OceanicColors.borderStrong)
              : null,
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w700,
            color: fg,
          ),
        ),
      ),
    );
  }
}

class _ToggleSeg extends StatelessWidget {
  const _ToggleSeg(this.label, this.active, this.onTap);

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 6),
        decoration: BoxDecoration(
          color: active ? OceanicColors.navy : Colors.transparent,
          borderRadius: BorderRadius.circular(99),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11.2,
            fontWeight: FontWeight.w700,
            color: active ? Colors.white : OceanicColors.textSecondary,
          ),
        ),
      ),
    );
  }
}

/// 18-isi-bbm
class FuelRefillScreen extends StatefulWidget {
  const FuelRefillScreen({super.key});

  @override
  State<FuelRefillScreen> createState() => _FuelRefillScreenState();
}

class _FuelRefillScreenState extends State<FuelRefillScreen> {
  final _portCtrl = TextEditingController(text: 'SPBN Logending (Pelabuhan lain)');
  final _litersCtrl = TextEditingController(text: '200');
  final _priceCtrl = TextEditingController(text: '1360000');
  String _fuelType = 'Solar';
  bool _receiptCaptured = false;

  @override
  void dispose() {
    _portCtrl.dispose();
    _litersCtrl.dispose();
    _priceCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Isi BBM di Pelabuhan Lain',
                subtitle: 'Laporan & struk akan dikirim ke admin',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Nama pelabuhan',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextField(controller: _portCtrl),
                            const SizedBox(height: 14),
                            const Text(
                              'Jumlah (liter)',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextField(
                              controller: _litersCtrl,
                              keyboardType: TextInputType.number,
                              decoration: const InputDecoration(
                                hintText: 'Contoh: 200',
                                suffixText: 'Liter',
                              ),
                            ),
                            const SizedBox(height: 14),
                            const Text(
                              'Jenis BBM',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Wrap(
                              spacing: 8,
                              children: ['Solar', 'Biosolar', 'Dexlite']
                                  .map(
                                    (t) => ChoiceChip(
                                      label: Text(t),
                                      selected: _fuelType == t,
                                      selectedColor: OceanicColors.navy,
                                      labelStyle: TextStyle(
                                        color: _fuelType == t
                                            ? Colors.white
                                            : OceanicColors.navy,
                                        fontWeight: FontWeight.w600,
                                      ),
                                      onSelected: (_) =>
                                          setState(() => _fuelType = t),
                                    ),
                                  )
                                  .toList(),
                            ),
                            const SizedBox(height: 14),
                            const Text(
                              'Total biaya (Rp)',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.textPrimary,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextField(
                              controller: _priceCtrl,
                              keyboardType: TextInputType.number,
                              decoration: const InputDecoration(
                                prefixText: 'Rp ',
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      OceanicCard(
                        color: _receiptCaptured
                            ? OceanicColors.greenSoft
                            : OceanicColors.blueSurface,
                        borderColor: _receiptCaptured
                            ? OceanicColors.greenBorder
                            : OceanicColors.blueBorder,
                        child: Column(
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                const Text(
                                  'Foto struk',
                                  style: TextStyle(
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w700,
                                    color: OceanicColors.navy,
                                  ),
                                ),
                                OceanicPill(
                                  label: _receiptCaptured
                                      ? 'Terlampir'
                                      : 'Wajib Foto',
                                  backgroundColor: _receiptCaptured
                                      ? OceanicColors.greenBg
                                      : OceanicColors.amberBg,
                                  foregroundColor: _receiptCaptured
                                      ? OceanicColors.greenDark
                                      : OceanicColors.amberDark,
                                  fontSize: 10,
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Icon(
                              _receiptCaptured
                                  ? Icons.check_circle_rounded
                                  : Icons.receipt_long_rounded,
                              size: 40,
                              color: _receiptCaptured
                                  ? OceanicColors.green
                                  : OceanicColors.primary,
                            ),
                            const SizedBox(height: 8),
                            const Text(
                              'FOTO STRUK SPBN',
                              style: TextStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w700,
                                color: OceanicColors.navy,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              _receiptCaptured
                                  ? 'Struk SPBN terbaca jelas (simulasi OCR OK).'
                                  : 'Pastikan nominal, liter, dan tanggal terbaca jelas',
                              textAlign: TextAlign.center,
                              style: const TextStyle(
                                fontSize: 11.2,
                                color: OceanicColors.textSecondary,
                              ),
                            ),
                            const SizedBox(height: 12),
                            OceanicSecondaryButton(
                              label: _receiptCaptured
                                  ? 'Ambil Ulang Foto'
                                  : 'Ambil foto',
                              icon: Icons.camera_alt_outlined,
                              height: 42,
                              onPressed: () =>
                                  setState(() => _receiptCaptured = true),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 20),
                      OceanicPrimaryButton(
                        label: 'Kirim Laporan BBM ke Admin',
                        icon: Icons.send_rounded,
                        onPressed: () {
                          final liters =
                              int.tryParse(_litersCtrl.text.trim()) ?? 200;
                          final amount =
                              int.tryParse(_priceCtrl.text.trim()) ?? 1360000;
                          store.addFuelRefill(
                            portName: _portCtrl.text.trim(),
                            liters: liters,
                            fuelType: _fuelType,
                            amountRp: amount,
                          );
                          showOceanicSnack(
                            context,
                            'Pengisian $liters L $_fuelType dicatat & dikirim ke admin.',
                          );
                          context.pop();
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

/// 24-riwayat-kru
class HistoryScreen extends StatefulWidget {
  const HistoryScreen({super.key});

  @override
  State<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends State<HistoryScreen> {
  String _filter = 'semua';

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final all = store.history;
    final pendingCount = store.pendingSyncCount;
    final syncedCount = all.length - pendingCount;
    final filtered = switch (_filter) {
      'menunggu' => all.where((h) => h.syncStatus == SyncStatus.menunggu).toList(),
      'tersinkron' => all.where((h) => h.syncStatus == SyncStatus.tersinkron).toList(),
      _ => all,
    };

    return MaritimePageBg(
      child: SafeArea(
        bottom: false,
        child: Column(
          children: [
            OceanicHeader(
              title: 'Riwayat',
              subtitle: 'Pencatatan tangkapan & logistik · Kru',
              showBack: false,
              trailing: OceanicPill(
                label: '$pendingCount Pending',
                backgroundColor: pendingCount > 0
                    ? OceanicColors.amberBg
                    : OceanicColors.greenBg,
                foregroundColor: pendingCount > 0
                    ? OceanicColors.amberDark
                    : OceanicColors.greenDark,
              ),
            ),
            Expanded(
              child: SingleChildScrollView(
                padding: const EdgeInsets.fromLTRB(20, 4, 20, 32),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Sync status banner.
                    OceanicCard(
                      color: pendingCount > 0
                          ? OceanicColors.amberSoft
                          : OceanicColors.greenSoft,
                      borderColor: pendingCount > 0
                          ? OceanicColors.amberBorder
                          : OceanicColors.greenBorder,
                      child: Row(
                        children: [
                          Icon(
                            pendingCount > 0
                                ? Icons.sync_problem_rounded
                                : Icons.cloud_done_rounded,
                            color: pendingCount > 0
                                ? OceanicColors.amberDark
                                : OceanicColors.greenDark,
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  pendingCount > 0
                                      ? '$pendingCount data menunggu sinkronisasi'
                                      : 'Semua data sudah tersinkron',
                                  style: TextStyle(
                                    fontSize: 12.5,
                                    fontWeight: FontWeight.w700,
                                    color: pendingCount > 0
                                        ? OceanicColors.amberDeep
                                        : OceanicColors.greenDeep,
                                  ),
                                ),
                                Text(
                                  'Terakhir tersinkron ${store.lastSyncLabel}',
                                  style: const TextStyle(
                                    fontSize: 11,
                                    color: OceanicColors.textSecondary,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          if (pendingCount > 0)
                            ElevatedButton(
                              onPressed: () {
                                store.syncPendingData();
                                showOceanicSnack(
                                  context,
                                  'Semua catatan berhasil disinkronkan via MA-02.',
                                );
                              },
                              style: ElevatedButton.styleFrom(
                                backgroundColor: OceanicColors.navy,
                                foregroundColor: Colors.white,
                                padding: const EdgeInsets.symmetric(
                                  horizontal: 12,
                                  vertical: 8,
                                ),
                                minimumSize: Size.zero,
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(10),
                                ),
                              ),
                              child: const Text(
                                'Sinkronkan',
                                style: TextStyle(
                                  fontSize: 11.2,
                                  fontWeight: FontWeight.w700,
                                ),
                              ),
                            ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    // Filter chips.
                    SingleChildScrollView(
                      scrollDirection: Axis.horizontal,
                      child: Row(
                        children: [
                          _HistTab(
                            'Semua (${all.length})',
                            _filter == 'semua',
                            () => setState(() => _filter = 'semua'),
                          ),
                          const SizedBox(width: 8),
                          _HistTab(
                            'Menunggu ($pendingCount)',
                            _filter == 'menunggu',
                            () => setState(() => _filter = 'menunggu'),
                          ),
                          const SizedBox(width: 8),
                          _HistTab(
                            'Tersinkron ($syncedCount)',
                            _filter == 'tersinkron',
                            () => setState(() => _filter = 'tersinkron'),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 14),

                    const SectionHeader(
                      title: 'Daftar Catatan Kru',
                      actionLabel: 'Urutan Terbaru',
                    ),
                    const SizedBox(height: 10),
                    ...filtered.map((entry) {
                      final pending = entry.syncStatus == SyncStatus.menunggu;
                      return Padding(
                        padding: const EdgeInsets.only(bottom: 10),
                        child: OceanicCard(
                          padding: const EdgeInsets.all(14),
                          accentLeftColor: pending
                              ? OceanicColors.amberBright
                              : OceanicColors.green,
                          child: Row(
                            children: [
                              Container(
                                width: 40,
                                height: 40,
                                decoration: BoxDecoration(
                                  color: entry.type == 'BBM'
                                      ? OceanicColors.blueSoft
                                      : entry.type == 'Logistik'
                                          ? OceanicColors.cyanBg
                                          : OceanicColors.greenBg,
                                  borderRadius: BorderRadius.circular(12),
                                ),
                                child: Icon(
                                  entry.type == 'BBM'
                                      ? Icons.local_gas_station_rounded
                                      : entry.type == 'Logistik'
                                          ? Icons.inventory_2_rounded
                                          : Icons.set_meal_rounded,
                                  color: entry.type == 'BBM'
                                      ? OceanicColors.primary
                                      : entry.type == 'Logistik'
                                          ? OceanicColors.cyan
                                          : OceanicColors.greenDark,
                                  size: 20,
                                ),
                              ),
                              const SizedBox(width: 11),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      entry.title,
                                      style: const TextStyle(
                                        fontSize: 13,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.textPrimary,
                                      ),
                                    ),
                                    const SizedBox(height: 2),
                                    Text(
                                      entry.subtitle,
                                      style: const TextStyle(
                                        fontSize: 11,
                                        color: OceanicColors.textSecondary,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              OceanicPill(
                                label: pending ? 'Pending' : 'Tersinkron',
                                backgroundColor: pending
                                    ? OceanicColors.amberBg
                                    : OceanicColors.greenBg,
                                foregroundColor: pending
                                    ? OceanicColors.amberDark
                                    : OceanicColors.greenDark,
                                fontSize: 9.8,
                              ),
                            ],
                          ),
                        ),
                      );
                    }),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _HistTab extends StatelessWidget {
  const _HistTab(this.label, this.active, this.onTap);

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: active ? OceanicColors.navy : Colors.white,
          borderRadius: BorderRadius.circular(99),
          border: Border.all(
            color: active ? OceanicColors.navy : OceanicColors.blueBorder,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            fontSize: 11.5,
            fontWeight: FontWeight.w600,
            color: active ? Colors.white : OceanicColors.textBody,
          ),
        ),
      ),
    );
  }
}
