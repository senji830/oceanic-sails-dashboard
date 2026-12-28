import 'package:flutter/material.dart';

import '../../../app.dart';
import '../../../domain/models/oceanic_models.dart';
import '../../core/app_widgets.dart';
import '../../core/theme.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  NotificationCategory? _selected;

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final all = store.notifications;
    final savedCount =
        all.where((n) => n.category == NotificationCategory.tersimpan).length;
    final sentCount =
        all.where((n) => n.category == NotificationCategory.terkirim).length;
    final receivedCount =
        all.where((n) => n.category == NotificationCategory.diterima).length;
    final filtered = _selected == null
        ? all
        : all.where((n) => n.category == _selected).toList();

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              OceanicHeader(
                title: 'Notifikasi Data Kapal',
                subtitle: 'KM Samudra Jaya · ID KPL-014 · Ringkasan',
                trailing: TextButton(
                  onPressed: () {
                    store.markAllNotificationsRead();
                    showOceanicSnack(context, 'Semua notifikasi ditandai baca.');
                  },
                  child: const Text(
                    'Tandai Baca',
                    style: TextStyle(fontSize: 11.5, fontWeight: FontWeight.w700),
                  ),
                ),
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 4, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Hero Status Summary (2750:1376).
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
                            Row(
                              children: [
                                const Expanded(
                                  child: Text(
                                    'RINGKASAN STATUS DATA KAPAL',
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: TextStyle(
                                      color: Color(0xFFCFE0FF),
                                      fontSize: 10,
                                      fontWeight: FontWeight.w700,
                                      letterSpacing: 0.6,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                OceanicPill(
                                  label: '${all.length} Notifikasi',
                                  backgroundColor: const Color(0xFF1D4ED8),
                                  foregroundColor: Colors.white,
                                  fontSize: 10,
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                _NotifSummaryBox(
                                  '$savedCount Data',
                                  'Tersimpan',
                                  const Color(0xFF93C5FD),
                                ),
                                const SizedBox(width: 8),
                                _NotifSummaryBox(
                                  '$sentCount Data',
                                  'Terkirim',
                                  const Color(0xFF86EFAC),
                                ),
                                const SizedBox(width: 8),
                                _NotifSummaryBox(
                                  '$receivedCount Data',
                                  'Diterima',
                                  const Color(0xFFFDE047),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Filter pills.
                      SingleChildScrollView(
                        scrollDirection: Axis.horizontal,
                        child: Row(
                          children: [
                            _CatChip('Semua (${all.length})', _selected == null,
                                () => setState(() => _selected = null)),
                            const SizedBox(width: 8),
                            _CatChip(
                              'Tersimpan ($savedCount)',
                              _selected == NotificationCategory.tersimpan,
                              () => setState(
                                () => _selected = NotificationCategory.tersimpan,
                              ),
                            ),
                            const SizedBox(width: 8),
                            _CatChip(
                              'Terkirim ($sentCount)',
                              _selected == NotificationCategory.terkirim,
                              () => setState(
                                () => _selected = NotificationCategory.terkirim,
                              ),
                            ),
                            const SizedBox(width: 8),
                            _CatChip(
                              'Diterima ($receivedCount)',
                              _selected == NotificationCategory.diterima,
                              () => setState(
                                () => _selected = NotificationCategory.diterima,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      ...filtered.map((n) {
                        final (bg, fg, label) = switch (n.category) {
                          NotificationCategory.terkirim => (
                              OceanicColors.greenBg,
                              OceanicColors.greenDark,
                              'Terkirim',
                            ),
                          NotificationCategory.diterima => (
                              OceanicColors.amberBg,
                              OceanicColors.amberDark,
                              'Diterima',
                            ),
                          NotificationCategory.tersimpan => (
                              OceanicColors.blueSoft,
                              OceanicColors.primary,
                              'Tersimpan',
                            ),
                        };
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: OceanicCard(
                            accentLeftColor: n.read ? null : fg,
                            padding: const EdgeInsets.all(14),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Expanded(
                                      child: Text(
                                        n.title,
                                        style: const TextStyle(
                                          fontSize: 13,
                                          fontWeight: FontWeight.w700,
                                          color: OceanicColors.textPrimary,
                                        ),
                                      ),
                                    ),
                                    OceanicPill(
                                      label: label,
                                      backgroundColor: bg,
                                      foregroundColor: fg,
                                      fontSize: 9.5,
                                    ),
                                  ],
                                ),
                                const SizedBox(height: 4),
                                Text(
                                  n.description,
                                  style: const TextStyle(
                                    fontSize: 11.8,
                                    color: OceanicColors.textBody,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  '${n.timeLabel} · ${n.subtext}',
                                  style: const TextStyle(
                                    fontSize: 10.8,
                                    color: OceanicColors.textSecondary,
                                  ),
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
      ),
    );
  }
}

class _NotifSummaryBox extends StatelessWidget {
  const _NotifSummaryBox(this.value, this.label, this.color);

  final String value;
  final String label;
  final Color color;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          color: OceanicColors.navyDeep.withValues(alpha: 0.34),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          children: [
            Text(
              value,
              style: TextStyle(
                color: color,
                fontSize: 13.5,
                fontWeight: FontWeight.w800,
              ),
            ),
            Text(
              label,
              style: const TextStyle(color: Colors.white, fontSize: 10.5),
            ),
          ],
        ),
      ),
    );
  }
}

class _CatChip extends StatelessWidget {
  const _CatChip(this.label, this.active, this.onTap);

  final String label;
  final bool active;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 7),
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
            fontSize: 11.2,
            fontWeight: FontWeight.w600,
            color: active ? Colors.white : OceanicColors.textBody,
          ),
        ),
      ),
    );
  }
}
