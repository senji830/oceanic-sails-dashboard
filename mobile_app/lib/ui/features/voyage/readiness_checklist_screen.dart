import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class ReadinessChecklistScreen extends StatelessWidget {
  const ReadinessChecklistScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final items = store.checklist;
    final doneCount = store.checklistDoneCount;
    final pct = (doneCount / items.length * 100).round();

    final grouped = <String, List<ChecklistItem>>{};
    for (final item in items) {
      grouped.putIfAbsent(item.category, () => []).add(item);
    }

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Checklist Kesiapan Kapal',
                subtitle: 'Verifikasi Pra-Keberangkatan · Pelabuhan Cilacap',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Ship Identity Banner.
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          gradient: OceanicGradients.heroBlue,
                          borderRadius: BorderRadius.circular(20),
                          boxShadow: OceanicShadows.button,
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  'IDENTITAS KAPAL DIPERIKSA',
                                  style: TextStyle(
                                    color: Color(0xFFCFE0FF),
                                    fontSize: 10,
                                    fontWeight: FontWeight.w700,
                                    letterSpacing: 0.6,
                                  ),
                                ),
                                OceanicPill(
                                  label: 'ID: KPL-014',
                                  backgroundColor: Color(0x33FFFFFF),
                                  foregroundColor: Colors.white,
                                  fontSize: 10,
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            const Text(
                              'KM Samudra Jaya',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 18,
                                fontWeight: FontWeight.w800,
                              ),
                            ),
                            const Text(
                              'Reg: 8821/CLC · GT 48 · Nakhoda: Budi Santoso',
                              style: TextStyle(
                                color: Color(0xFFDBEAFE),
                                fontSize: 11.5,
                              ),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                const Text(
                                  'Progress Pengecekan',
                                  style: TextStyle(
                                    color: Colors.white70,
                                    fontSize: 11.5,
                                  ),
                                ),
                                Text(
                                  '$doneCount / ${items.length} Item ($pct%)',
                                  style: const TextStyle(
                                    color: Color(0xFF86EFAC),
                                    fontSize: 12,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            ClipRRect(
                              borderRadius: BorderRadius.circular(99),
                              child: LinearProgressIndicator(
                                value: doneCount / items.length,
                                minHeight: 7,
                                backgroundColor: Colors.white24,
                                valueColor: const AlwaysStoppedAnimation<Color>(
                                  Color(0xFF4ADE80),
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),

                      const SectionHeader(
                        title: 'Rincian Pengecekan Kesiapan',
                        actionLabel: '5 Kategori',
                      ),
                      const SizedBox(height: 10),
                      ...grouped.entries.map((entry) {
                        final catDone = entry.value.where((e) => e.done).length;
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 12),
                          child: OceanicCard(
                            padding: const EdgeInsets.all(14),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        entry.key,
                                        style: const TextStyle(
                                          fontSize: 13,
                                          fontWeight: FontWeight.w700,
                                          color: OceanicColors.navy,
                                        ),
                                      ),
                                    ),
                                    OceanicPill(
                                      label: '$catDone/${entry.value.length}',
                                      backgroundColor:
                                          catDone == entry.value.length
                                              ? OceanicColors.greenBg
                                              : OceanicColors.amberBg,
                                      foregroundColor:
                                          catDone == entry.value.length
                                              ? OceanicColors.greenDark
                                              : OceanicColors.amberDark,
                                      fontSize: 10,
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 8),
                                ...entry.value.map(
                                  (item) => InkWell(
                                    onTap: () => store.toggleChecklist(item.id),
                                    borderRadius: BorderRadius.circular(10),
                                    child: Padding(
                                      padding: const EdgeInsets.symmetric(
                                        vertical: 7,
                                      ),
                                      child: Row(
                                        children: [
                                          Icon(
                                            item.done
                                                ? Icons.check_box_rounded
                                                : Icons
                                                    .check_box_outline_blank_rounded,
                                            size: 21,
                                            color: item.done
                                                ? OceanicColors.green
                                                : OceanicColors.textMuted,
                                          ),
                                          const SizedBox(width: 9),
                                          Expanded(
                                            child: Text(
                                              item.label,
                                              style: TextStyle(
                                                fontSize: 12.2,
                                                color: item.done
                                                    ? OceanicColors.textPrimary
                                                    : OceanicColors
                                                        .textSecondary,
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
                        );
                      }),
                      const SizedBox(height: 6),
                      OceanicPrimaryButton(
                        label: 'Kirim Checklist & Ajukan Izin',
                        icon: Icons.send_rounded,
                        onPressed: () {
                          store.submitChecklist();
                          showOceanicSnack(
                            context,
                            'Checklist kesiapan 18/18 dikirim ke Admin Sari.',
                          );
                          context.push('/izin/status');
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
