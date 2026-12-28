import 'package:flutter/material.dart';

import 'data/app_store.dart';
import 'routing/app_router.dart';
import 'ui/core/theme.dart';

class AppScope extends InheritedNotifier<AppStore> {
  const AppScope({
    super.key,
    required AppStore store,
    required super.child,
  }) : super(notifier: store);

  static AppStore of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<AppScope>();
    assert(scope != null, 'AppScope not found in widget tree.');
    return scope!.notifier!;
  }
}

class OceanicSailsApp extends StatefulWidget {
  const OceanicSailsApp({super.key, this.initialStore});

  final AppStore? initialStore;

  @override
  State<OceanicSailsApp> createState() => _OceanicSailsAppState();
}

class _OceanicSailsAppState extends State<OceanicSailsApp> {
  late final AppStore _store;
  late final _router = createAppRouter(_store);

  @override
  void initState() {
    super.initState();
    _store = widget.initialStore ?? AppStore();
  }

  @override
  void dispose() {
    if (widget.initialStore == null) {
      _store.dispose();
    }
    _router.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      store: _store,
      child: MaterialApp.router(
        title: 'Oceanic Sails Mobile',
        debugShowCheckedModeBanner: false,
        theme: buildOceanicTheme(),
        routerConfig: _router,
        builder: (context, child) {
          if (child == null) return const SizedBox.shrink();
          return LayoutBuilder(
            builder: (context, constraints) {
              // Frame at 440px on wide desktop/web screens; fill edge-to-edge on phones.
              if (constraints.maxWidth <= 520) return child;
              final availableH = constraints.maxHeight - 24;
              final frameHeight = availableH < 956.0
                  ? (availableH < 320.0 ? constraints.maxHeight : availableH)
                  : 956.0;
              return ColoredBox(
                color: OceanicColors.desktopBackdrop,
                child: Center(
                  child: Container(
                    width: 440,
                    height: frameHeight,
                    margin: const EdgeInsets.symmetric(vertical: 12),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(32),
                      boxShadow: const [
                        BoxShadow(
                          color: Color(0x280F172A),
                          blurRadius: 42,
                          offset: Offset(0, 18),
                        ),
                      ],
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: child,
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }
}
