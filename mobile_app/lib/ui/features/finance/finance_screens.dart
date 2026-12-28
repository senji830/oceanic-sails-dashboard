import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../data/seed_data.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

/// 2682:712 Laporan Modal / Modal Operasional
class OperationalModalScreen extends StatelessWidget {
  const OperationalModalScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final usedRatio = (store.usedModalRp / store.totalMonthlyModalRp).clamp(0.0, 1.0);

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              OceanicHeader(
                title: 'Modal Operasional',
                subtitle: 'Desember 2026',
                trailing: TextButton.icon(
                  onPressed: () => context.push('/keuangan/tambah'),
                  icon: const Icon(Icons.add_rounded, size: 18),
                  label: const Text('Catat'),
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          gradient: OceanicGradients.heroBlue,
                          borderRadius: BorderRadius.circular(22),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Total modal bulan ini',
                              style: TextStyle(
                                color: Color(0xFFCFE0FF),
                                fontSize: 12,
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              FormatHelper.rupiah(store.totalMonthlyModalRp),
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 28,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            const SizedBox(height: 12),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(99),
                              child: LinearProgressIndicator(
                                value: usedRatio,
                                minHeight: 7,
                                backgroundColor: Colors.white24,
                                valueColor: const AlwaysStoppedAnimation<Color>(
                                  Color(0xFF60A5FA),
                                ),
                              ),
                            ),
                            const SizedBox(height: 8),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  'Terpakai ${FormatHelper.shortJuta(store.usedModalRp)}',
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                Text(
                                  'Sisa ${FormatHelper.shortJuta(store.remainingModalRp)}',
                                  style: const TextStyle(
                                    color: Color(0xFF86EFAC),
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      const Row(
                        children: [
                          _MiniStatCard('8', 'Kategori'),
                          SizedBox(width: 8),
                          _MiniStatCard('5', 'Kapal'),
                          SizedBox(width: 8),
                          _MiniStatCard('29', 'Kru bertugas'),
                        ],
                      ),
                      const SizedBox(height: 12),
                      OceanicCard(
                        color: OceanicColors.amberSoft,
                        borderColor: OceanicColors.amberBorder,
                        padding: const EdgeInsets.all(13),
                        child: const Row(
                          children: [
                            Icon(
                              Icons.schedule_rounded,
                              color: OceanicColors.amberDark,
                              size: 20,
                            ),
                            SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                '2 tagihan jatuh tempo · PBB gudang es 30 Des, servis KM Laut Biru',
                                style: TextStyle(
                                  fontSize: 11.8,
                                  fontWeight: FontWeight.w600,
                                  color: OceanicColors.amberDeep,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      Row(
                        children: [
                          Expanded(
                            child: OceanicSecondaryButton(
                              label: 'Kategori Biaya',
                              height: 44,
                              onPressed: () => context.push('/keuangan/kategori'),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: OceanicSecondaryButton(
                              label: 'Biaya Pelayaran',
                              height: 44,
                              onPressed: () =>
                                  context.push('/keuangan/biaya-pelayaran'),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),
                      SectionHeader(
                        title: 'Pengeluaran terbaru',
                        actionLabel: '+ Catat',
                        onAction: () => context.push('/keuangan/tambah'),
                      ),
                      const SizedBox(height: 10),
                      ...store.expenses.take(6).map(
                            (e) => Padding(
                              padding: const EdgeInsets.only(bottom: 10),
                              child: OceanicCard(
                                padding: const EdgeInsets.all(14),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            e.title,
                                            style: const TextStyle(
                                              fontSize: 13.2,
                                              fontWeight: FontWeight.w700,
                                              color: OceanicColors.textPrimary,
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            '${e.vesselOrLocation} · ${e.dateLabel}',
                                            style: const TextStyle(
                                              fontSize: 11.2,
                                              color: OceanicColors.textSecondary,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                    Column(
                                      crossAxisAlignment:
                                          CrossAxisAlignment.end,
                                      children: [
                                        Text(
                                          FormatHelper.shortJuta(e.amountRp),
                                          style: const TextStyle(
                                            fontSize: 13.5,
                                            fontWeight: FontWeight.w800,
                                            color: OceanicColors.navy,
                                          ),
                                        ),
                                        Text(
                                          e.paid ? 'Lunas' : 'Menunggu',
                                          style: TextStyle(
                                            fontSize: 10,
                                            fontWeight: FontWeight.w600,
                                            color: e.paid
                                                ? OceanicColors.greenDark
                                                : OceanicColors.amberDark,
                                          ),
                                        ),
                                      ],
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
            ],
          ),
        ),
      ),
    );
  }
}

/// 2682:800 Kategori Biaya
class CostCategoriesScreen extends StatelessWidget {
  const CostCategoriesScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final cats = SeedData.initialCostCategories();
    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Kategori Biaya',
                subtitle: '8 kategori · Rp 442,6 jt · Des 2026',
              ),
              Expanded(
                child: ListView.separated(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  itemCount: cats.length,
                  separatorBuilder: (_, _) => const SizedBox(height: 10),
                  itemBuilder: (context, idx) {
                    final cat = cats[idx];
                    return OceanicCard(
                      padding: const EdgeInsets.all(14),
                      child: Column(
                        children: [
                          Row(
                            children: [
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      cat.name,
                                      style: const TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.textPrimary,
                                      ),
                                    ),
                                    Text(
                                      cat.subtitle,
                                      style: const TextStyle(
                                        fontSize: 11.2,
                                        color: OceanicColors.textSecondary,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              Text(
                                FormatHelper.shortJuta(cat.amountRp),
                                style: const TextStyle(
                                  fontSize: 14,
                                  fontWeight: FontWeight.w800,
                                  color: OceanicColors.navy,
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 8),
                          ClipRRect(
                            borderRadius: BorderRadius.circular(99),
                            child: LinearProgressIndicator(
                              value: cat.percent / 30,
                              minHeight: 5,
                              backgroundColor: OceanicColors.blueSoft,
                              valueColor: const AlwaysStoppedAnimation<Color>(
                                OceanicColors.primary,
                              ),
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// 2682:895 Biaya Pelayaran
class VoyageCostsScreen extends StatelessWidget {
  const VoyageCostsScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final voyageItems = store.expenses
        .where((e) => e.category == 'Biaya Pelayaran')
        .toList();

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Biaya Pelayaran',
                subtitle: 'Rp 38.200.000 · 8 pelayaran · Des 2026',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    children: [
                      const Row(
                        children: [
                          _MiniStatCard('Rp 4,8 jt', 'Rata-rata'),
                          SizedBox(width: 8),
                          _MiniStatCard('Es', 'Terbesar'),
                          SizedBox(width: 8),
                          _MiniStatCard('+6%', 'vs November'),
                        ],
                      ),
                      const SizedBox(height: 16),
                      ...voyageItems.map(
                        (e) => Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: OceanicCard(
                            padding: const EdgeInsets.all(14),
                            child: Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment:
                                        CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        e.title,
                                        style: const TextStyle(
                                          fontSize: 13.2,
                                          fontWeight: FontWeight.w700,
                                          color: OceanicColors.textPrimary,
                                        ),
                                      ),
                                      Text(
                                        '${e.vesselOrLocation} · ${e.dateLabel}',
                                        style: const TextStyle(
                                          fontSize: 11.2,
                                          color: OceanicColors.textSecondary,
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                Text(
                                  FormatHelper.shortJuta(e.amountRp),
                                  style: const TextStyle(
                                    fontSize: 13.5,
                                    fontWeight: FontWeight.w800,
                                    color: OceanicColors.navy,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),
                      OceanicPrimaryButton(
                        label: '+ Catat pengeluaran',
                        onPressed: () => context.push('/keuangan/tambah'),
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

/// 2682:986 Catat Pengeluaran
class AddExpenseScreen extends StatefulWidget {
  const AddExpenseScreen({super.key});

  @override
  State<AddExpenseScreen> createState() => _AddExpenseScreenState();
}

class _AddExpenseScreenState extends State<AddExpenseScreen> {
  final _titleCtrl = TextEditingController(text: 'PBB gudang es & dermaga');
  final _amountCtrl = TextEditingController(text: '4200000');
  String _category = 'Pajak Bangunan Tetap';
  String _location = 'Gudang es & dermaga';
  bool _paid = false;

  @override
  void dispose() {
    _titleCtrl.dispose();
    _amountCtrl.dispose();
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
                title: 'Catat Pengeluaran',
                subtitle: 'Isi sesuai nota atau tagihan',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      OceanicCard(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Kategori',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 6),
                            DropdownButtonFormField<String>(
                              initialValue: _category,
                              items: const [
                                'Pajak Bangunan Tetap',
                                'Biaya Pelayaran',
                                'Bahan Bakar (BBM)',
                                'Perawatan Kapal',
                                'Gaji Kru',
                                'Lainnya',
                              ]
                                  .map(
                                    (c) => DropdownMenuItem(
                                      value: c,
                                      child: Text(c),
                                    ),
                                  )
                                  .toList(),
                              onChanged: (v) =>
                                  setState(() => _category = v ?? _category),
                            ),
                            const SizedBox(height: 14),
                            const Text(
                              'Kapal / lokasi',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 6),
                            DropdownButtonFormField<String>(
                              initialValue: _location,
                              items: const [
                                'Gudang es & dermaga',
                                'KM Samudra Jaya',
                                'KM Bahari 07',
                                'KM Mutiara',
                                'KM Laut Biru',
                              ]
                                  .map(
                                    (l) => DropdownMenuItem(
                                      value: l,
                                      child: Text(l),
                                    ),
                                  )
                                  .toList(),
                              onChanged: (v) =>
                                  setState(() => _location = v ?? _location),
                            ),
                            const SizedBox(height: 14),
                            const Text(
                              'Keterangan',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextField(controller: _titleCtrl),
                            const SizedBox(height: 14),
                            const Text(
                              'Nominal (Rp)',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 6),
                            TextField(
                              controller: _amountCtrl,
                              keyboardType: TextInputType.number,
                              decoration: const InputDecoration(prefixText: 'Rp '),
                            ),
                            const SizedBox(height: 14),
                            const Text(
                              'Status bayar',
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                ChoiceChip(
                                  label: const Text('Lunas'),
                                  selected: _paid,
                                  selectedColor: OceanicColors.greenBg,
                                  onSelected: (_) => setState(() => _paid = true),
                                ),
                                const SizedBox(width: 8),
                                ChoiceChip(
                                  label: const Text('Menunggu'),
                                  selected: !_paid,
                                  selectedColor: OceanicColors.amberBg,
                                  onSelected: (_) =>
                                      setState(() => _paid = false),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 20),
                      OceanicPrimaryButton(
                        label: 'Simpan Pengeluaran',
                        onPressed: () {
                          final raw = _amountCtrl.text
                              .replaceAll('.', '')
                              .replaceAll(',', '')
                              .trim();
                          final amount = int.tryParse(raw) ?? 4200000;
                          store.addExpense(
                            category: _category,
                            vesselOrLocation: _location,
                            amountRp: amount,
                            title: _titleCtrl.text.trim(),
                            dueDateLabel: '30 Des 2026',
                            paid: _paid,
                          );
                          showOceanicSnack(
                            context,
                            'Pengeluaran ${FormatHelper.rupiah(amount)} berhasil dicatat.',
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

class _MiniStatCard extends StatelessWidget {
  const _MiniStatCard(this.value, this.label);

  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: OceanicCard(
        padding: const EdgeInsets.symmetric(vertical: 11, horizontal: 8),
        radius: 14,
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
            Text(
              label,
              style: const TextStyle(
                fontSize: 10,
                color: OceanicColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
