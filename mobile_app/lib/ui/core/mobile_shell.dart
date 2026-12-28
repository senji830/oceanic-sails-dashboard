import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../app.dart';
import '../../domain/models/oceanic_models.dart';
import '../features/home/home_screen.dart';
import '../features/logistics/logistics_screens.dart';
import '../features/profile/profile_screens.dart';
import '../features/reports/reports_list_screen.dart';
import '../features/voyage/voyage_screen.dart';
import 'app_widgets.dart';
import 'oceanic_motion.dart';
import 'theme.dart';

/// Zero-latency bottom-tab container with crisp GPU-composited micro-motion.
///
/// Uses a synchronous [ValueNotifier<int>] + pre-built `const` [RepaintBoundary]
/// tab children inside a single [IndexedStack], driven directly by
/// [Listener.onPointerDown] (0ms response) and an Edge-to-Edge safe hitbox.
class OceanicMainTabsScreen extends StatefulWidget {
  const OceanicMainTabsScreen({super.key});

  @override
  State<OceanicMainTabsScreen> createState() => _OceanicMainTabsScreenState();
}

class _OceanicMainTabsScreenState extends State<OceanicMainTabsScreen>
    with SingleTickerProviderStateMixin {
  static const List<Widget> _tabs = [
    RepaintBoundary(child: HomeScreen()),
    RepaintBoundary(child: VoyageScreen()),
    RepaintBoundary(child: ReportsListScreen()),
    RepaintBoundary(child: LogisticsScreen()),
    RepaintBoundary(child: HistoryScreen()),
    RepaintBoundary(child: ProfileScreen()),
  ];

  late final AnimationController _tabMotion;
  late final Animation<double> _tabFade;
  late final Animation<Offset> _tabSlide;
  ValueNotifier<int>? _boundTabNotifier;
  bool _mapPrecached = false;

  @override
  void initState() {
    super.initState();
    _tabMotion = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 160),
      value: 1.0,
    );
    final curved = CurvedAnimation(
      parent: _tabMotion,
      curve: Curves.easeOutCubic,
    );
    _tabFade = Tween<double>(begin: 0.45, end: 1.0).animate(curved);
    _tabSlide = Tween<Offset>(
      begin: const Offset(0, 0.014),
      end: Offset.zero,
    ).animate(curved);
  }

  void _onTabChanged() {
    if (!mounted) return;
    if (MediaQuery.disableAnimationsOf(context)) {
      _tabMotion.value = 1.0;
    } else {
      _tabMotion.forward(from: 0.0);
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final notifier = AppScope.of(context).mainTabIndex;
    if (_boundTabNotifier != notifier) {
      _boundTabNotifier?.removeListener(_onTabChanged);
      _boundTabNotifier = notifier;
      notifier.addListener(_onTabChanged);
    }
    if (!_mapPrecached) {
      _mapPrecached = true;
      precacheImage(const AssetImage('assets/ui/Peta.png'), context);
    }
  }

  @override
  void dispose() {
    _boundTabNotifier?.removeListener(_onTabChanged);
    _tabMotion.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final isKru = store.activeRole == UserRole.kru;
    final bottomInset = MediaQuery.paddingOf(context).bottom;
    const navContentHeight = 62.0;
    final navTotalHeight = navContentHeight + bottomInset;

    return Scaffold(
      backgroundColor: OceanicColors.bgBottom,
      body: Stack(
        children: [
          Positioned.fill(
            child: Padding(
              padding: EdgeInsets.only(bottom: navTotalHeight),
              child: FadeTransition(
                opacity: _tabFade,
                child: SlideTransition(
                  position: _tabSlide,
                  child: ValueListenableBuilder<int>(
                    valueListenable: store.mainTabIndex,
                    builder: (context, activeIndex, _) {
                      return IndexedStack(
                        index: activeIndex,
                        children: _tabs,
                      );
                    },
                  ),
                ),
              ),
            ),
          ),
          Positioned(
            right: 16,
            bottom: navTotalHeight + 16,
            child: FloatingSosFab(
              onTap: () => context.push('/sos'),
              showHoldHint: isKru,
              animatePulse: true,
            ),
          ),
          Positioned(
            left: 0,
            right: 0,
            bottom: 0,
            child: ValueListenableBuilder<int>(
              valueListenable: store.mainTabIndex,
              builder: (context, activeIndex, _) {
                return _OceanicBottomNavBar(
                  activeIndex: activeIndex,
                  isKru: isKru,
                  bottomInset: bottomInset,
                  navContentHeight: navContentHeight,
                  onSelectIndex: store.selectMainTab,
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _OceanicBottomNavBar extends StatelessWidget {
  const _OceanicBottomNavBar({
    required this.activeIndex,
    required this.isKru,
    required this.bottomInset,
    required this.navContentHeight,
    required this.onSelectIndex,
  });

  final int activeIndex;
  final bool isKru;
  final double bottomInset;
  final double navContentHeight;
  final ValueChanged<int> onSelectIndex;

  @override
  Widget build(BuildContext context) {
    final items = isKru
        ? const [
            _NavItemData(0, 'Beranda', Icons.home_outlined, Icons.home_rounded),
            _NavItemData(3, 'Logistik', Icons.inventory_2_outlined, Icons.inventory_2_rounded),
            _NavItemData(-1, 'Tangkapan', Icons.add_rounded, Icons.add_rounded, isCenter: true),
            _NavItemData(4, 'Riwayat', Icons.history_rounded, Icons.history_rounded),
            _NavItemData(5, 'Akun', Icons.person_outline_rounded, Icons.person_rounded),
          ]
        : const [
            _NavItemData(0, 'Beranda', Icons.home_outlined, Icons.home_rounded),
            _NavItemData(1, 'Pelayaran', Icons.directions_boat_outlined, Icons.directions_boat_rounded),
            _NavItemData(-1, 'Peta', Icons.explore_outlined, Icons.explore_rounded, isCenter: true),
            _NavItemData(2, 'Laporan', Icons.description_outlined, Icons.description_rounded),
            _NavItemData(5, 'Akun', Icons.person_outline_rounded, Icons.person_rounded),
          ];

    final barTotalHeight = navContentHeight + bottomInset;
    const fabOverflowTop = 18.0;

    return SizedBox(
      height: barTotalHeight + fabOverflowTop,
      child: Stack(
        alignment: Alignment.bottomCenter,
        clipBehavior: Clip.none,
        children: [
          Container(
            height: barTotalHeight,
            decoration: BoxDecoration(
              color: Colors.white,
              border: const Border(top: BorderSide(color: OceanicColors.border)),
              boxShadow: OceanicShadows.nav,
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: items.map((item) {
                if (item.isCenter) {
                  return Expanded(
                    child: Padding(
                      padding: EdgeInsets.only(top: 34, bottom: bottomInset),
                      child: Text(
                        isKru ? item.label : '',
                        textAlign: TextAlign.center,
                        style: const TextStyle(
                          fontSize: 10,
                          fontWeight: FontWeight.w500,
                          color: OceanicColors.textMuted,
                        ),
                      ),
                    ),
                  );
                }
                final active = activeIndex == item.tabIndex;
                return Expanded(
                  child: Listener(
                    behavior: HitTestBehavior.opaque,
                    onPointerDown: (_) => onSelectIndex(item.tabIndex),
                    child: Padding(
                      padding: EdgeInsets.only(bottom: bottomInset),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          AnimatedContainer(
                            duration: const Duration(milliseconds: 160),
                            curve: Curves.easeOutCubic,
                            padding: EdgeInsets.symmetric(
                              horizontal: active ? 14 : 10,
                              vertical: 3,
                            ),
                            decoration: BoxDecoration(
                              color: active
                                  ? OceanicColors.blueSoft
                                  : Colors.transparent,
                              borderRadius: BorderRadius.circular(99),
                            ),
                            child: AnimatedScale(
                              scale: active ? 1.08 : 1.0,
                              duration: const Duration(milliseconds: 160),
                              curve: Curves.easeOutCubic,
                              child: Icon(
                                active ? item.activeIcon : item.icon,
                                size: 21,
                                color: active
                                    ? OceanicColors.navy
                                    : OceanicColors.textMuted,
                              ),
                            ),
                          ),
                          const SizedBox(height: 2),
                          AnimatedDefaultTextStyle(
                            duration: const Duration(milliseconds: 140),
                            curve: Curves.easeOutCubic,
                            style: TextStyle(
                              fontSize: 10.2,
                              fontWeight:
                                  active ? FontWeight.w700 : FontWeight.w500,
                              color: active
                                  ? OceanicColors.navy
                                  : OceanicColors.textMuted,
                            ),
                            child: Text(item.label),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              }).toList(),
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
    this.tabIndex,
    this.label,
    this.icon,
    this.activeIcon, {
    this.isCenter = false,
  });

  final int tabIndex;
  final String label;
  final IconData icon;
  final IconData activeIcon;
  final bool isCenter;
}
