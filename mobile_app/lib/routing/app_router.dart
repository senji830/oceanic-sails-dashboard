import 'package:go_router/go_router.dart';

import '../ui/core/mobile_shell.dart';
import '../ui/core/oceanic_motion.dart';
import '../ui/features/auth/change_password_screen.dart';
import '../ui/features/auth/login_screen.dart';
import '../ui/features/auth/splash_screen.dart';
import '../ui/features/auth/welcome_screen.dart';
import '../ui/features/catch_tank/catch_summary_screen.dart';
import '../ui/features/catch_tank/kru_catch_flow_screens.dart';
import '../ui/features/catch_tank/tank_detail_screen.dart';
import '../ui/features/finance/finance_screens.dart';
import '../ui/features/home/home_screen.dart';
import '../ui/features/logistics/logistics_screens.dart';
import '../ui/features/map/live_map_screen.dart';
import '../ui/features/notifications/notifications_screen.dart';
import '../ui/features/profile/profile_screens.dart';
import '../ui/features/reports/pin_signing_screen.dart';
import '../ui/features/reports/report_detail_screen.dart';
import '../ui/features/reports/reports_list_screen.dart';
import '../ui/features/settings/admin_connection_screen.dart';
import '../ui/features/sos/sos_screens.dart';
import '../ui/features/voyage/permit_status_screen.dart';
import '../ui/features/voyage/qr_laik_laut_screen.dart';
import '../ui/features/voyage/readiness_checklist_screen.dart';
import '../ui/features/voyage/schedule_handover_screen.dart';
import '../ui/features/voyage/voyage_screen.dart';
import '../ui/features/weather/weather_screen.dart';

GoRouter createAppRouter() {
  return GoRouter(
    initialLocation: '/splash',
    routes: [
      // Onboarding & Auth
      GoRoute(
        path: '/splash',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const SplashScreen()),
      ),
      GoRoute(
        path: '/welcome',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const WelcomeScreen()),
      ),
      GoRoute(
        path: '/login',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const LoginScreen()),
      ),
      GoRoute(
        path: '/ganti-kata-sandi',
        pageBuilder: (context, state) => oceanicPage(
          state: state,
          child: ChangePasswordScreen(
            isFirstLogin: state.uri.queryParameters['first'] == '1',
          ),
        ),
      ),

      // Persistent IndexedStack Shell (Instant tab switching, zero URI re-parse)
      StatefulShellRoute.indexedStack(
        builder: (context, state, navigationShell) {
          const branchIndexByPath = {
            '/beranda': 0,
            '/pelayaran': 1,
            '/laporan': 2,
            '/logistik': 3,
            '/riwayat': 4,
            '/akun': 5,
          };
          return OceanicMobileShell(
            currentPath: state.uri.path,
            onSelectTab: (path) {
              final idx = branchIndexByPath[path];
              if (idx != null) {
                navigationShell.goBranch(idx);
              }
            },
            child: navigationShell,
          );
        },
        branches: [
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/beranda',
                builder: (context, state) => const HomeScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/pelayaran',
                builder: (context, state) => const VoyageScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/laporan',
                builder: (context, state) => const ReportsListScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/logistik',
                builder: (context, state) => const LogisticsScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/riwayat',
                builder: (context, state) => const HistoryScreen(),
              ),
            ],
          ),
          StatefulShellBranch(
            routes: [
              GoRoute(
                path: '/akun',
                builder: (context, state) => const ProfileScreen(),
              ),
            ],
          ),
        ],
      ),

      // Admin Dashboard Connection & Sync
      GoRoute(
        path: '/koneksi-admin',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const AdminConnectionScreen()),
      ),

      // Map & Weather
      GoRoute(
        path: '/peta',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const LiveMapScreen()),
      ),
      GoRoute(
        path: '/cuaca',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const WeatherScreen()),
      ),

      // Voyage Sub-pages
      GoRoute(
        path: '/pelayaran/jadwal',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const ScheduleHandoverScreen()),
      ),
      GoRoute(
        path: '/pelayaran/checklist',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const ReadinessChecklistScreen()),
      ),
      GoRoute(
        path: '/izin/status',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const PermitStatusScreen()),
      ),
      GoRoute(
        path: '/izin/qr',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const QrLaikLautScreen()),
      ),

      // Catch & Tanks (Nahkoda Overview + Detail)
      GoRoute(
        path: '/tangkapan-ringkasan',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const CatchSummaryScreen()),
      ),
      GoRoute(
        path: '/tangki/:id',
        pageBuilder: (context, state) {
          final id = int.tryParse(state.pathParameters['id'] ?? '1') ?? 1;
          return oceanicPage(
            state: state,
            child: TankDetailScreen(tankNumber: id),
          );
        },
      ),

      // Catch Flow (Kru AI Recording)
      GoRoute(
        path: '/tangkapan-kru',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const KruSelectTankScreen()),
      ),
      GoRoute(
        path: '/tangkapan-kru/input',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const KruCatchInputScreen()),
      ),
      GoRoute(
        path: '/tangkapan-kru/foto-ai',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const KruAiCameraScreen()),
      ),
      GoRoute(
        path: '/tangkapan-kru/hasil-ai',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const KruAiResultScreen()),
      ),
      GoRoute(
        path: '/tangkapan-kru/tersimpan',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const KruCatchSavedScreen()),
      ),

      // Reports & PIN Signing
      GoRoute(
        path: '/laporan/:id',
        pageBuilder: (context, state) => oceanicPage(
          state: state,
          child: ReportDetailScreen(
            reportId: state.pathParameters['id'] ?? 'LTK-0031',
          ),
        ),
      ),
      GoRoute(
        path: '/laporan/:id/pin',
        pageBuilder: (context, state) => oceanicPage(
          state: state,
          child: PinSigningScreen(
            reportId: state.pathParameters['id'] ?? 'LTK-0031',
          ),
        ),
      ),
      GoRoute(
        path: '/laporan/:id/terkirim',
        pageBuilder: (context, state) => oceanicPage(
          state: state,
          child: ReportLockedScreen(
            reportId: state.pathParameters['id'] ?? 'LTK-0031',
          ),
        ),
      ),

      // Logistics Fuel Refill
      GoRoute(
        path: '/logistik/bbm',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const FuelRefillScreen()),
      ),

      // Finance / Modal Operasional
      GoRoute(
        path: '/keuangan',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const OperationalModalScreen()),
      ),
      GoRoute(
        path: '/keuangan/kategori',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const CostCategoriesScreen()),
      ),
      GoRoute(
        path: '/keuangan/biaya-pelayaran',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const VoyageCostsScreen()),
      ),
      GoRoute(
        path: '/keuangan/tambah',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const AddExpenseScreen()),
      ),

      // SOS Flows
      GoRoute(
        path: '/sos',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const SosHoldScreen()),
      ),
      GoRoute(
        path: '/sos-aktif',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const SosActiveScreen()),
      ),
      GoRoute(
        path: '/sos-masuk',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const SosDispatchScreen()),
      ),

      // Notifications & Profile Details
      GoRoute(
        path: '/notifikasi',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const NotificationsScreen()),
      ),
      GoRoute(
        path: '/akun/kapal',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const ShipInfoScreen()),
      ),
      GoRoute(
        path: '/akun/semua-data',
        pageBuilder: (context, state) =>
            oceanicPage(state: state, child: const AllDataScreen()),
      ),
    ],
  );
}
