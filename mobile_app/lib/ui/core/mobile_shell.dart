import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../app.dart';
import '../../domain/models/oceanic_models.dart';
import 'app_widgets.dart';
import 'oceanic_motion.dart';
import 'theme.dart';

class OceanicMobileShell extends StatefulWidget {
  const OceanicMobileShell({
    super.key,
    required this.currentPath,
    required this.child,
    this.onSelectTab,
    this.showSosFab = true,
  });

  final String currentPath;
  final Widget child;
  final ValueChanged<String>? onSelectTab;
  final bool showSosFab;

  @override
  State<OceanicMobileShell> createState() => _OceanicMobileShellState();
}

class _OceanicMobileShellState extends State<OceanicMobileShell> {
  bool _mapPrecached = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (!_mapPrecached) {
      _mapPrecached = true;
      precacheImage(const AssetImage('assets/ui/Peta.png'), context);
    }
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final isKru = store.activeRole == UserRole.kru;

    return Scaffold(
      backgroundColor: OceanicColors.bgBottom,
      body: Stack(
        children: [
          Positioned.fill(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 72),
              child: widget.child,
            ),
          ),
          if (widget.showSosFab)
            Positioned(
              right: 16,
              bottom: 88,
              child: FloatingSosFab(
                onTap: () => context.push('/sos'),
                showHoldHint: isKru,
              ),
            ),
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: _OceanicBottomNavBar(
              currentPath: widget.currentPath,
              isKru: isKru,
              onSelectTab: widget.onSelectTab,
            ),
          ),
        ],
      ),
    );
  }
}

class _OceanicBottomNavBar extends StatelessWidget {
  const _OceanicBottomNavBar({
    required this.currentPath,
    required this.isKru,
    this.onSelectTab,
  });

  final String currentPath;
  final bool isKru;
  final ValueChanged<String>? onSelectTab;

  @override
  Widget build(BuildContext context) {
    final items = isKru
        ? const [
            _NavItemData('/beranda', 'Beranda', Icons.home_outlined, Icons.home_rounded),
            _NavItemData('/logistik', 'Logistik', Icons.inventory_2_outlined, Icons.inventory_2_rounded),
            _NavItemData('/tangkapan-kru', 'Tangkapan', Icons.add_rounded, Icons.add_rounded, isCenter: true),
            _NavItemData('/riwayat', 'Riwayat', Icons.history_rounded, Icons.history_rounded),
            _NavItemData('/akun', 'Akun', Icons.person_outline_rounded, Icons.person_rounded),
          ]
        : const [
            _NavItemData('/beranda', 'Beranda', Icons.home_outlined, Icons.home_rounded),
            _NavItemData('/pelayaran', 'Pelayaran', Icons.directions_boat_outlined, Icons.directions_boat_rounded),
            _NavItemData('/peta', 'Peta', Icons.explore_outlined, Icons.explore_rounded, isCenter: true),
            _NavItemData('/laporan', 'Laporan', Icons.description_outlined, Icons.description_rounded),
            _NavItemData('/akun', 'Akun', Icons.person_outline_rounded, Icons.person_rounded),
          ];

    return SizedBox(
      height: 86,
      child: Stack(
        alignment: Alignment.bottomCenter,
        clipBehavior: Clip.none,
        children: [
          Container(
            height: 72,
            decoration: BoxDecoration(
              color: Colors.white,
              border: const Border(top: BorderSide(color: OceanicColors.border)),
              boxShadow: OceanicShadows.nav,
            ),
            child: Material(
              color: Colors.transparent,
              child: SafeArea(
                top: false,
                child: Row(
                  children: items.map((item) {
                    if (item.isCenter) {
                      return Expanded(
                        child: Padding(
                          padding: const EdgeInsets.only(top: 32),
                          child: Text(
                            isKru ? item.label : '',
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 10,
                              fontWeight: currentPath == item.path
                                  ? FontWeight.w700
                                  : FontWeight.w500,
                              color: currentPath == item.path
                                  ? OceanicColors.primary
                                  : OceanicColors.textMuted,
                            ),
                          ),
                        ),
                      );
                    }
                    final active = currentPath == item.path;
                    return Expanded(
                      child: GestureDetector(
                        behavior: HitTestBehavior.opaque,
                        onTapDown: (_) {
                          if (onSelectTab != null) {
                            onSelectTab!(item.path);
                          } else {
                            context.go(item.path);
                          }
                        },
                        child: Column(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(
                                horizontal: 12,
                                vertical: 3,
                              ),
                              decoration: BoxDecoration(
                                color: active
                                    ? OceanicColors.blueSoft
                                    : Colors.transparent,
                                borderRadius: BorderRadius.circular(99),
                              ),
                              child: Icon(
                                active ? item.activeIcon : item.icon,
                                size: 21,
                                color: active
                                    ? OceanicColors.navy
                                    : OceanicColors.textMuted,
                              ),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              item.label,
                              style: TextStyle(
                                fontSize: 10.2,
                                fontWeight:
                                    active ? FontWeight.w700 : FontWeight.w500,
                                color: active
                                    ? OceanicColors.navy
                                    : OceanicColors.textMuted,
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  }).toList(),
                ),
              ),
            ),
          ),
          // Elevated center FAB.
          Positioned(
            top: 0,
            child: OceanicTapScale(
              pressedScale: 0.92,
              onTap: () => context.push(isKru ? '/tangkapan-kru' : '/peta'),
              child: GestureDetector(
                onTap: () => context.push(isKru ? '/tangkapan-kru' : '/peta'),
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
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: isKru ? OceanicColors.primary : OceanicColors.navy,
                  ),
                  child: Icon(
                    isKru ? Icons.add_rounded : Icons.explore_rounded,
                    color: Colors.white,
                    size: isKru ? 28 : 26,
                  ),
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

class _NavItemData {
  const _NavItemData(
    this.path,
    this.label,
    this.icon,
    this.activeIcon, {
    this.isCenter = false,
  });

  final String path;
  final String label;
  final IconData icon;
  final IconData activeIcon;
  final bool isCenter;
}
