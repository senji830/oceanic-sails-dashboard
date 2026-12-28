import 'package:flutter/material.dart';

import '../../../app.dart';
import '../../../data/dashboard_api_service.dart';
import '../../core/app_widgets.dart';
import '../../core/oceanic_motion.dart';
import '../../core/theme.dart';

class AdminConnectionScreen extends StatefulWidget {
  const AdminConnectionScreen({super.key});

  @override
  State<AdminConnectionScreen> createState() => _AdminConnectionScreenState();
}

class _AdminConnectionScreenState extends State<AdminConnectionScreen> {
  final _urlCtrl = TextEditingController(text: DashboardApiClient.defaultBaseUrl);
  final _crewIdCtrl = TextEditingController(text: '555-001');
  final _crewPinCtrl = TextEditingController();
  final _adminIdCtrl = TextEditingController(text: 'ADM-001');
  final _adminPasswordCtrl = TextEditingController();
  bool _useAdminMode = false;
  bool _obscurePassword = true;
  bool _initialized = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_initialized) return;
    _initialized = true;
    final store = AppScope.of(context);
    _urlCtrl.text = store.api.baseUrl;
    if (store.api.lastHealth == null) {
      Future<void>.microtask(() => store.checkDashboardHealth(_urlCtrl.text));
    }
  }

  @override
  void dispose() {
    _urlCtrl.dispose();
    _crewIdCtrl.dispose();
    _crewPinCtrl.dispose();
    _adminIdCtrl.dispose();
    _adminPasswordCtrl.dispose();
    super.dispose();
  }

  Future<void> _checkHealth() async {
    final store = AppScope.of(context);
    final info = await store.checkDashboardHealth(_urlCtrl.text);
    if (!mounted) return;
    showOceanicSnack(
      context,
      info.ok
          ? 'Server online · ${info.database} (MySQL ${info.version})'
          : (store.api.lastError ?? 'Server belum dapat dihubungi.'),
      isError: !info.ok,
    );
  }

  Future<void> _connectCrew() async {
    final store = AppScope.of(context);
    if (_crewPinCtrl.text.isEmpty) {
      showOceanicSnack(
        context,
        'Masukkan PIN atau kata sandi akun Nahkoda/Kru.',
        isError: true,
      );
      return;
    }
    final err = await store.connectAsCrew(
      baseUrl: _urlCtrl.text,
      accountCode: _crewIdCtrl.text,
      pin: _crewPinCtrl.text,
    );
    if (!mounted) return;
    if (err != null) {
      showOceanicSnack(context, err, isError: true);
    } else {
      _crewPinCtrl.clear();
      showOceanicSnack(
        context,
        'Terhubung sebagai ${store.api.connectedCrew?.name ?? "Awak Kapal"} (RBAC terbatas kapal sendiri).',
      );
    }
  }

  Future<void> _connectAdmin() async {
    final store = AppScope.of(context);
    if (_adminPasswordCtrl.text.isEmpty) {
      showOceanicSnack(
        context,
        'Masukkan kata sandi akun Admin Dashboard.',
        isError: true,
      );
      return;
    }
    final err = await store.connectToDashboard(
      baseUrl: _urlCtrl.text,
      adminId: _adminIdCtrl.text,
      password: _adminPasswordCtrl.text,
    );
    if (!mounted) return;
    if (err != null) {
      showOceanicSnack(context, err, isError: true);
    } else {
      _adminPasswordCtrl.clear();
      showOceanicSnack(
        context,
        'Terhubung ke Dashboard Admin & data berhasil disinkronkan!',
      );
    }
  }

  Future<void> _syncNow() async {
    final store = AppScope.of(context);
    final ok = await store.syncWithDashboard();
    if (!mounted) return;
    showOceanicSnack(
      context,
      ok
          ? 'Data berhasil disinkronkan dengan Aiven MySQL.'
          : 'Gagal menyinkronkan data. Periksa koneksi server.',
      isError: !ok,
    );
  }

  @override
  Widget build(BuildContext context) {
    final store = AppScope.of(context);
    final api = store.api;
    final health = api.lastHealth;
    final connected = store.isServerConnected;
    final activeIdentity = api.isCrewSession
        ? '${api.connectedCrew?.name} (${api.connectedCrew?.role} · ${api.connectedCrew?.vesselName})'
        : '${api.connectedAdmin?.fullName} (${api.connectedAdmin?.role})';

    return Scaffold(
      body: MaritimePageBg(
        child: SafeArea(
          child: Column(
            children: [
              const OceanicHeader(
                title: 'Koneksi Dashboard Admin',
                subtitle: 'Sinkronisasi aman via HTTPS & Keystore',
              ),
              Expanded(
                child: SingleChildScrollView(
                  padding: const EdgeInsets.fromLTRB(20, 6, 20, 28),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      StaggeredEntrance(
                        index: 0,
                        child: Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            gradient: connected
                                ? OceanicGradients.heroGreen
                                : (health?.ok == true)
                                    ? OceanicGradients.heroBlue
                                    : OceanicGradients.heroAmber,
                            borderRadius: BorderRadius.circular(22),
                            boxShadow: OceanicShadows.button,
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                children: [
                                  OceanicPill(
                                    label: connected
                                        ? (api.isCrewSession
                                            ? 'Tersambung (ID Awak)'
                                            : 'Tersambung (Admin)')
                                        : (health?.ok == true)
                                            ? 'Server Online'
                                            : 'Mode Lokal',
                                    backgroundColor:
                                        Colors.white.withValues(alpha: 0.2),
                                    foregroundColor: Colors.white,
                                    dotColor: connected
                                        ? const Color(0xFF4ADE80)
                                        : (health?.ok == true)
                                            ? const Color(0xFF93C5FD)
                                            : const Color(0xFFFDE047),
                                  ),
                                  const Spacer(),
                                  if (store.isSyncingServer)
                                    const SizedBox(
                                      width: 18,
                                      height: 18,
                                      child: CircularProgressIndicator(
                                        strokeWidth: 2,
                                        color: Colors.white,
                                      ),
                                    ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              Text(
                                connected
                                    ? activeIdentity
                                    : (health?.ok == true)
                                        ? 'Database ${health!.database} (MySQL ${health.version})'
                                        : 'Belum terhubung ke Dashboard',
                                style: const TextStyle(
                                  color: Colors.white,
                                  fontSize: 15.5,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                connected
                                    ? 'Sinkron terakhir: ${api.lastSyncTime ?? "-"} · ${store.serverPushedCount} perubahan terkirim'
                                    : 'Masuk memakai ID Nahkoda/Kru tanpa perlu akun admin, atau pilih mode Admin bila diperlukan.',
                                style: const TextStyle(
                                  color: Colors.white70,
                                  fontSize: 11.6,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 12),

                      // Security posture badge.
                      const OceanicCard(
                        color: OceanicColors.blueSurface,
                        borderColor: OceanicColors.blueBorder,
                        padding: EdgeInsets.all(12),
                        child: Row(
                          children: [
                            Icon(
                              Icons.verified_user_rounded,
                              color: OceanicColors.primary,
                              size: 20,
                            ),
                            SizedBox(width: 10),
                            Expanded(
                              child: Text(
                                'Proteksi aktif: HTTPS/TLS wajib · Token dienkripsi Android Keystore AES-256-GCM · Server hanya menyimpan SHA-256 hash · RBAC kapal terpisah.',
                                style: TextStyle(
                                  fontSize: 10.8,
                                  color: OceanicColors.navy,
                                  fontWeight: FontWeight.w600,
                                  height: 1.35,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),

                      StaggeredEntrance(
                        index: 1,
                        child: OceanicCard(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'Alamat Server Dashboard',
                                style: TextStyle(
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w700,
                                  color: OceanicColors.textPrimary,
                                ),
                              ),
                              const SizedBox(height: 8),
                              TextField(
                                controller: _urlCtrl,
                                keyboardType: TextInputType.url,
                                decoration: const InputDecoration(
                                  hintText: 'https://oceanic-sails-dashboard.vercel.app',
                                  prefixIcon: Icon(Icons.lock_rounded, size: 19),
                                ),
                              ),
                              const SizedBox(height: 10),
                              Wrap(
                                spacing: 8,
                                runSpacing: 8,
                                children: [
                                  ActionChip(
                                    label: const Text('Produksi Vercel (HTTPS)'),
                                    onPressed: () {
                                      _urlCtrl.text =
                                          DashboardApiClient.defaultBaseUrl;
                                      _checkHealth();
                                    },
                                  ),
                                  ActionChip(
                                    label: const Text('Emulator Lokal'),
                                    onPressed: () {
                                      _urlCtrl.text = DashboardApiClient
                                          .localAndroidEmulatorUrl;
                                      _checkHealth();
                                    },
                                  ),
                                ],
                              ),
                              const SizedBox(height: 12),
                              OceanicSecondaryButton(
                                label: 'Cek Koneksi Server (/api/health)',
                                icon: Icons.wifi_tethering_rounded,
                                height: 42,
                                onPressed:
                                    store.isSyncingServer ? null : _checkHealth,
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),

                      if (!connected)
                        StaggeredEntrance(
                          index: 2,
                          child: OceanicCard(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                // Segmented mode selector: Crew ID vs Optional Admin.
                                Container(
                                  padding: const EdgeInsets.all(4),
                                  decoration: BoxDecoration(
                                    color: OceanicColors.surfaceMuted,
                                    borderRadius: BorderRadius.circular(12),
                                    border: Border.all(color: OceanicColors.border),
                                  ),
                                  child: Row(
                                    children: [
                                      Expanded(
                                        child: _AuthModeTab(
                                          label: 'ID Nahkoda / Kru',
                                          active: !_useAdminMode,
                                          onTap: () => setState(
                                            () => _useAdminMode = false,
                                          ),
                                        ),
                                      ),
                                      Expanded(
                                        child: _AuthModeTab(
                                          label: 'Akun Admin',
                                          active: _useAdminMode,
                                          onTap: () => setState(
                                            () => _useAdminMode = true,
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                ),
                                const SizedBox(height: 14),
                                if (!_useAdminMode) ...[
                                  const Text(
                                    'Masuk Sinkronisasi Tanpa Akun Admin',
                                    style: TextStyle(
                                      fontSize: 13.5,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.navy,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  const Text(
                                    'Endpoint POST /api/mobile/auth/login · Token dibatasi hanya untuk data kapal akun Anda sendiri (rate limit 5x / 15 menit).',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                  const SizedBox(height: 12),
                                  TextField(
                                    controller: _crewIdCtrl,
                                    decoration: const InputDecoration(
                                      labelText: 'ID Nahkoda / Kru',
                                      hintText: 'Contoh: 555-001 atau 333-001',
                                      prefixIcon: Icon(Icons.badge_outlined),
                                    ),
                                  ),
                                  const SizedBox(height: 12),
                                  TextField(
                                    controller: _crewPinCtrl,
                                    obscureText: _obscurePassword,
                                    onSubmitted: (_) => _connectCrew(),
                                    decoration: InputDecoration(
                                      labelText: 'PIN / Kata Sandi',
                                      hintText: 'Masukkan PIN atau kata sandi',
                                      prefixIcon:
                                          const Icon(Icons.password_rounded),
                                      suffixIcon: IconButton(
                                        icon: Icon(
                                          _obscurePassword
                                              ? Icons.visibility_outlined
                                              : Icons.visibility_off_outlined,
                                        ),
                                        onPressed: () => setState(
                                          () => _obscurePassword =
                                              !_obscurePassword,
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(height: 16),
                                  OceanicPrimaryButton(
                                    label: store.isSyncingServer
                                        ? 'Memverifikasi...'
                                        : 'Sinkronkan dengan ID Awak',
                                    icon: Icons.sync_rounded,
                                    enabled: !store.isSyncingServer,
                                    onPressed: _connectCrew,
                                  ),
                                ] else ...[
                                  const Text(
                                    'Autentikasi API Admin (Opsional)',
                                    style: TextStyle(
                                      fontSize: 13.5,
                                      fontWeight: FontWeight.w700,
                                      color: OceanicColors.textPrimary,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  const Text(
                                    'Menggunakan POST /api/auth/login untuk akses penuh seluruh kapal oleh administrator pelabuhan.',
                                    style: TextStyle(
                                      fontSize: 11,
                                      color: OceanicColors.textSecondary,
                                    ),
                                  ),
                                  const SizedBox(height: 12),
                                  TextField(
                                    controller: _adminIdCtrl,
                                    decoration: const InputDecoration(
                                      labelText: 'ID Admin',
                                      hintText: 'Contoh: ADM-001',
                                      prefixIcon: Icon(
                                        Icons.admin_panel_settings_outlined,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(height: 12),
                                  TextField(
                                    controller: _adminPasswordCtrl,
                                    obscureText: _obscurePassword,
                                    onSubmitted: (_) => _connectAdmin(),
                                    decoration: InputDecoration(
                                      labelText: 'Kata Sandi Admin',
                                      hintText: 'Masukkan kata sandi admin',
                                      prefixIcon: const Icon(
                                        Icons.lock_outline_rounded,
                                      ),
                                      suffixIcon: IconButton(
                                        icon: Icon(
                                          _obscurePassword
                                              ? Icons.visibility_outlined
                                              : Icons.visibility_off_outlined,
                                        ),
                                        onPressed: () => setState(
                                          () => _obscurePassword =
                                              !_obscurePassword,
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(height: 16),
                                  OceanicPrimaryButton(
                                    label: store.isSyncingServer
                                        ? 'Menghubungkan...'
                                        : 'Hubungkan sebagai Admin',
                                    icon: Icons.sync_rounded,
                                    enabled: !store.isSyncingServer,
                                    onPressed: _connectAdmin,
                                  ),
                                ],
                              ],
                            ),
                          ),
                        )
                      else
                        StaggeredEntrance(
                          index: 2,
                          child: Column(
                            children: [
                              OceanicCard(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    const Text(
                                      'Ringkasan Data Live di MySQL',
                                      style: TextStyle(
                                        fontSize: 13.5,
                                        fontWeight: FontWeight.w700,
                                        color: OceanicColors.navy,
                                      ),
                                    ),
                                    const SizedBox(height: 8),
                                    InfoKeyValueRow(
                                      label: 'Mercusuar Apung',
                                      value: '${api.counts.buoys} unit',
                                    ),
                                    InfoKeyValueRow(
                                      label: 'Izin Berlayar',
                                      value: '${api.counts.permits} pengajuan',
                                    ),
                                    InfoKeyValueRow(
                                      label: 'Laporan Tangkapan',
                                      value: '${api.counts.catchReports} laporan',
                                    ),
                                    InfoKeyValueRow(
                                      label: 'Pengajuan BBM',
                                      value: '${api.counts.fuelRequests} data',
                                    ),
                                    InfoKeyValueRow(
                                      label: 'Insiden SOS',
                                      value: '${api.counts.sosIncidents} insiden',
                                    ),
                                    InfoKeyValueRow(
                                      label: 'Cakupan Akses',
                                      value: api.isCrewSession
                                          ? 'Kapal sendiri (${api.connectedCrew?.vesselName})'
                                          : 'Seluruh armada (Admin)',
                                      valueColor: OceanicColors.greenDark,
                                      showDivider: false,
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 14),
                              OceanicPrimaryButton(
                                label: 'Sinkronkan Ulang Sekarang',
                                icon: Icons.refresh_rounded,
                                enabled: !store.isSyncingServer,
                                onPressed: _syncNow,
                              ),
                              const SizedBox(height: 10),
                              OceanicSecondaryButton(
                                label: 'Putuskan Sesi & Hapus Token',
                                foregroundColor: OceanicColors.red,
                                borderColor: OceanicColors.redBorder,
                                onPressed: () async {
                                  await store.disconnectFromDashboard();
                                  if (!context.mounted) return;
                                  showOceanicSnack(
                                    context,
                                    'Sesi diputuskan dan token Keystore dihapus.',
                                  );
                                },
                              ),
                            ],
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

class _AuthModeTab extends StatelessWidget {
  const _AuthModeTab({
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
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 180),
        padding: const EdgeInsets.symmetric(vertical: 9),
        decoration: BoxDecoration(
          color: active ? OceanicColors.navy : Colors.transparent,
          borderRadius: BorderRadius.circular(9),
        ),
        child: Text(
          label,
          textAlign: TextAlign.center,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: TextStyle(
            fontSize: 11.8,
            fontWeight: FontWeight.w700,
            color: active ? Colors.white : OceanicColors.textSecondary,
          ),
        ),
      ),
    );
  }
}
