import 'dart:async';

import 'package:flutter/foundation.dart';

import '../domain/models/oceanic_models.dart';
import 'dashboard_api_service.dart';
import 'seed_data.dart';

class CatchDraft {
  CatchDraft({
    this.tankNumber = 2,
    this.species = 'Tongkol',
    this.weightKg = 42,
    this.aiDetectedSpecies = 'Tongkol',
    this.aiConfidence = 92,
    this.hasPhoto = false,
  });

  int tankNumber;
  String species;
  int weightKg;
  String aiDetectedSpecies;
  int aiConfidence;
  bool hasPhoto;
}

class AppStore extends ChangeNotifier {
  AppStore({DashboardApiClient? apiClient})
      : api = apiClient ?? DashboardApiClient(),
        _tanks = List.of(SeedData.initialTanks()),
        _checklist = List.of(SeedData.initialChecklist()),
        _reports = List.of(SeedData.initialReports()),
        _safetyGear = List.of(SeedData.initialSafetyGear()),
        _history = List.of(SeedData.initialHistory()),
        _expenses = List.of(SeedData.initialExpenses()),
        _notifications = List.of(SeedData.initialNotifications());

  final DashboardApiClient api;

  static const List<String> mainTabPaths = [
    '/beranda',
    '/pelayaran',
    '/laporan',
    '/logistik',
    '/riwayat',
    '/akun',
    '/tangkapan',
  ];

  /// Dedicated tab notifier so switching bottom tabs NEVER rebuilds AppScope
  /// or re-runs GoRouter URI parsing.
  final ValueNotifier<int> mainTabIndex = ValueNotifier<int>(0);

  void selectMainTab(int index) {
    if (index < 0 || index >= mainTabPaths.length) return;
    if (mainTabIndex.value != index) {
      mainTabIndex.value = index;
    }
  }

  void selectMainTabByPath(String path) {
    final idx = mainTabPaths.indexOf(path);
    if (idx >= 0) selectMainTab(idx);
  }

  bool _isSyncingServer = false;
  bool get isSyncingServer => _isSyncingServer;
  bool get isServerConnected => api.isAuthenticated;

  int _serverPushedCount = 0;
  int get serverPushedCount => _serverPushedCount;

  UserAccount? _currentUser;
  UserAccount? get currentUser => _currentUser;
  bool get isLoggedIn => _currentUser != null;
  UserRole get activeRole => _currentUser?.role ?? UserRole.nahkoda;

  bool _rememberMe = true;
  bool get rememberMe => _rememberMe;

  bool _offlineMode = false;
  bool get offlineMode => _offlineMode;

  bool _scheduleConfirmed = false;
  bool get scheduleConfirmed => _scheduleConfirmed;

  PermitStatus _permitStatus = PermitStatus.menunggu;
  PermitStatus get permitStatus => _permitStatus;

  MapMode _mapMode = MapMode.berlayar;
  MapMode get mapMode => _mapMode;

  String _lastSyncLabel = '13.05 WIB';
  String get lastSyncLabel => _lastSyncLabel;

  int _fuelLiters = 800;
  int get fuelLiters => _fuelLiters;

  int _iceKg = 300;
  int get iceKg => _iceKg;

  int _waterLiters = 200;
  int get waterLiters => _waterLiters;

  bool _refuelOtherPort = true;
  bool get refuelOtherPort => _refuelOtherPort;

  String _sosEmergencyType = 'Mesin rusak';
  String get sosEmergencyType => _sosEmergencyType;

  bool _sosQueuedOffline = false;
  bool get sosQueuedOffline => _sosQueuedOffline;

  bool _sosActive = false;
  bool get sosActive => _sosActive;

  String _selectedReportId = 'LTK-0031';
  String get selectedReportId => _selectedReportId;

  final CatchDraft catchDraft = CatchDraft();

  final List<TankRecord> _tanks;
  List<TankRecord> get tanks => List.unmodifiable(_tanks);

  final List<ChecklistItem> _checklist;
  List<ChecklistItem> get checklist => List.unmodifiable(_checklist);

  final List<CatchReportItem> _reports;
  List<CatchReportItem> get reports => List.unmodifiable(_reports);

  final List<SafetyGearItem> _safetyGear;
  List<SafetyGearItem> get safetyGear => List.unmodifiable(_safetyGear);

  final List<CrewHistoryEntry> _history;
  List<CrewHistoryEntry> get history => List.unmodifiable(_history);

  final List<FuelRefillEntry> _fuelRefills = [
    const FuelRefillEntry(
      id: 'BBM-0149',
      portName: 'SPBN Logending (Pelabuhan lain)',
      liters: 200,
      fuelType: 'Solar',
      amountRp: 1360000,
      timestamp: '5 Des 2026 · 10.20 WIB',
      syncStatus: SyncStatus.tersinkron,
    ),
  ];
  List<FuelRefillEntry> get fuelRefills => List.unmodifiable(_fuelRefills);

  final List<OperationalExpense> _expenses;
  List<OperationalExpense> get expenses => List.unmodifiable(_expenses);

  final List<VesselNotification> _notifications;
  List<VesselNotification> get notifications => List.unmodifiable(_notifications);

  int get filledTankCount => _tanks.where((t) => t.isFilled).length;
  int get totalStoredCatchKg => _tanks.fold<int>(0, (s, t) => s + t.netKg);
  int get totalStoredAssetRp => _tanks.fold<int>(0, (s, t) => s + t.totalAssetRp);
  int get targetTripKg => 1500;
  int get checklistDoneCount => _checklist.where((c) => c.done).length;
  int get pendingReportCount =>
      _reports.where((r) => r.status == CatchReportStatus.perluPengesahan).length;
  int get pendingSyncCount =>
      _history.where((h) => h.syncStatus == SyncStatus.menunggu).length;
  int get unreadNotificationCount => _notifications.where((n) => !n.read).length;

  int get totalMonthlyModalRp => 442600000;
  int get usedModalRp =>
      389200000 + _expenses.skip(8).fold<int>(0, (s, e) => s + e.amountRp);
  int get remainingModalRp =>
      (totalMonthlyModalRp - usedModalRp).clamp(0, totalMonthlyModalRp);

  TankRecord tankByNumber(int number) =>
      _tanks.firstWhere((t) => t.number == number, orElse: () => _tanks.first);

  CatchReportItem reportById(String id) =>
      _reports.firstWhere((r) => r.id == id, orElse: () => _reports.first);

  Future<DashboardHealthInfo> checkDashboardHealth([String? urlOverride]) async {
    if (urlOverride != null && urlOverride.trim().isNotEmpty) {
      api.setBaseUrl(urlOverride);
    }
    _isSyncingServer = true;
    notifyListeners();
    try {
      return await api.checkHealth();
    } finally {
      _isSyncingServer = false;
      notifyListeners();
    }
  }

  Future<String?> connectAsCrew({
    required String baseUrl,
    required String accountCode,
    required String pin,
  }) async {
    api.setBaseUrl(baseUrl);
    _isSyncingServer = true;
    notifyListeners();
    try {
      final err = await api.loginCrew(
        accountCode: accountCode,
        pin: pin,
        rememberMe: _rememberMe,
      );
      if (err != null) return err;
      final c = api.connectedCrew;
      if (c != null) {
        mainTabIndex.value = 0;
        _currentUser = UserAccount(
          id: c.id,
          name: c.name,
          initials: c.initials,
          role: c.role == 'Nahkoda' ? UserRole.nahkoda : UserRole.kru,
          vesselId: 'KPL-014',
          vesselName: c.vesselName,
          vesselReg: '8821/CLC',
          vesselGt: 48,
          phone: _currentUser?.phone ?? '0812-3456-7801',
          certificate: _currentUser?.certificate ?? 'Aktif',
          totalVoyages: c.voyagesCompleted,
          totalCatchKg: _currentUser?.totalCatchKg ?? 0,
          activeDocs: 3,
          totalDocs: 3,
          requiresPasswordChange: !c.passwordChanged,
        );
      }
      await syncWithDashboard();
      return null;
    } finally {
      _isSyncingServer = false;
      notifyListeners();
    }
  }

  Future<String?> connectToDashboard({
    required String baseUrl,
    required String adminId,
    required String password,
  }) async {
    api.setBaseUrl(baseUrl);
    _isSyncingServer = true;
    notifyListeners();
    try {
      final err = await api.loginAdmin(
        adminId: adminId,
        password: password,
        rememberMe: _rememberMe,
      );
      if (err != null) return err;
      await syncWithDashboard();
      return null;
    } finally {
      _isSyncingServer = false;
      notifyListeners();
    }
  }

  Future<void> disconnectFromDashboard() async {
    _isSyncingServer = true;
    notifyListeners();
    try {
      await api.disconnect();
    } finally {
      _isSyncingServer = false;
      notifyListeners();
    }
  }

  Future<bool> syncWithDashboard() async {
    if (!api.isAuthenticated) return false;
    _isSyncingServer = true;
    notifyListeners();
    try {
      final snapshot = api.isCrewSession
          ? await api.pullCrewSync()
          : await api.pullAllAdminModules();
      if (snapshot == null) return false;

      // Apply live permit status for KM Samudra Jaya / current vessel if available.
      final targetVessel = _currentUser?.vesselName ?? 'KM Samudra Jaya';
      final permits = snapshot['permits'] as List<dynamic>? ?? const [];
      for (final raw in permits) {
        if (raw is Map &&
            (raw['shipName']?.toString().contains(targetVessel) ?? false)) {
          final statusStr = raw['status']?.toString() ?? '';
          if (statusStr == 'Disetujui') {
            _permitStatus = PermitStatus.disetujui;
          } else if (statusStr == 'Ditolak') {
            _permitStatus = PermitStatus.ditolak;
          } else if (statusStr == 'Menunggu') {
            _permitStatus = PermitStatus.menunggu;
          }
          break;
        }
      }

      syncPendingData();
      _lastSyncLabel = api.lastSyncTime ?? 'Baru saja';
      _pushNotification(
        title: 'Sinkronisasi Dashboard Berhasil',
        description:
            '${api.counts.buoys} mercusuar · ${api.counts.permits} izin · ${api.counts.sosIncidents} SOS',
        subtext: api.isCrewSession
            ? 'Mode ID ${api.connectedCrew?.id ?? ""} (terbatas kapal sendiri)'
            : 'Mode Admin · ${api.baseUrl}',
        category: NotificationCategory.diterima,
      );
      notifyListeners();
      return true;
    } finally {
      _isSyncingServer = false;
      notifyListeners();
    }
  }

  void _pushInBackground(Future<bool> task) {
    if (!api.isAuthenticated) return;
    unawaited(
      task.then((ok) {
        if (ok) {
          _serverPushedCount++;
          notifyListeners();
        }
      }),
    );
  }

  void setRememberMe(bool value) {
    _rememberMe = value;
    notifyListeners();
  }

  void setOfflineMode(bool value) {
    _offlineMode = value;
    notifyListeners();
  }

  void setMapMode(MapMode mode) {
    _mapMode = mode;
    notifyListeners();
  }

  void setPermitStatus(PermitStatus status) {
    _permitStatus = status;
    final label = switch (status) {
      PermitStatus.disetujui => 'Disetujui',
      PermitStatus.ditolak => 'Ditolak',
      PermitStatus.menunggu => 'Menunggu',
    };
    _pushInBackground(
      api.pushPermitStatus(
        id: 'IZN-2026-1226-018',
        shipName: _currentUser?.vesselName ?? 'KM Samudra Jaya',
        statusLabel: label,
      ),
    );
    _pushNotification(
      title: status == PermitStatus.disetujui
          ? 'Izin Berlayar Disetujui (SPB-2026-089)'
          : status == PermitStatus.ditolak
              ? 'Izin Berlayar Ditolak - Perlu Revisi'
              : 'Pengajuan Izin Berlayar Menunggu Tinjauan',
      description: 'KM Samudra Jaya · IZN-2026-1226-018',
      subtext: status == PermitStatus.disetujui
          ? 'QR Code Laik Laut aktif untuk pemeriksaan dermaga'
          : status == PermitStatus.ditolak
              ? 'Perbarui dokumen BPJS Kru Andi Pratama'
              : 'Sedang ditinjau oleh Admin Sari',
      category: NotificationCategory.diterima,
    );
    notifyListeners();
  }

  void confirmSchedule() {
    _scheduleConfirmed = true;
    if (api.isCrewSession) {
      _pushInBackground(
        api.pushCrewAction({
          'action': 'schedule_confirm',
          'scheduleId': 'JDW-2612',
        }),
      );
    }
    _pushNotification(
      title: 'Jadwal JDW-2612 Dikonfirmasi',
      description: 'Budi Santoso & 5 Kru siap berangkat Sabtu, 5 Des 05.30',
      subtext: 'Status dikirim ke Admin Pelabuhan Cilacap',
      category: NotificationCategory.terkirim,
    );
    notifyListeners();
  }

  String? login(String rawUserId, String password) {
    final normalized = rawUserId.trim().toLowerCase();
    if (normalized.isEmpty) return 'Masukkan User ID terlebih dahulu.';
    if (password.trim().length < 4) return 'Kata sandi minimal 4 karakter.';

    final matched = SeedData.demoAccounts.where((acc) {
      final shortId = acc.id.toLowerCase();
      final paddedId = acc.id.replaceAll('-', '-0').toLowerCase();
      return normalized == shortId ||
          normalized == paddedId ||
          normalized == acc.roleLabel.toLowerCase();
    });

    if (matched.isNotEmpty) {
      _currentUser = matched.first;
    } else if (normalized.startsWith('333')) {
      _currentUser = SeedData.demoAccounts[1];
    } else {
      _currentUser = SeedData.demoAccounts.first;
    }

    mainTabIndex.value = 0;
    notifyListeners();
    return null;
  }

  void quickLogin(UserRole role, {bool firstLogin = false}) {
    if (firstLogin) {
      _currentUser = SeedData.demoAccounts[2];
    } else {
      _currentUser = role == UserRole.nahkoda
          ? SeedData.demoAccounts[0]
          : SeedData.demoAccounts[1];
    }
    mainTabIndex.value = 0;
    notifyListeners();
  }

  void switchRoleDemo() {
    final next = activeRole == UserRole.nahkoda
        ? SeedData.demoAccounts[1]
        : SeedData.demoAccounts[0];
    _currentUser = next;
    mainTabIndex.value = 0;
    notifyListeners();
  }

  void completeFirstPasswordChange() {
    if (_currentUser != null) {
      _currentUser = _currentUser!.copyWith(requiresPasswordChange: false);
      notifyListeners();
    }
  }

  void logout() {
    _currentUser = null;
    mainTabIndex.value = 0;
    notifyListeners();
  }

  void toggleChecklist(String id) {
    final idx = _checklist.indexWhere((c) => c.id == id);
    if (idx == -1) return;
    _checklist[idx] = _checklist[idx].copyWith(done: !_checklist[idx].done);
    notifyListeners();
  }

  void submitChecklist() {
    for (var i = 0; i < _checklist.length; i++) {
      _checklist[i] = _checklist[i].copyWith(done: true);
    }
    _pushInBackground(
      api.pushPermitStatus(
        id: 'IZN-2026-1226-018',
        shipName: _currentUser?.vesselName ?? 'KM Samudra Jaya',
        statusLabel: 'Menunggu',
      ),
    );
    _pushNotification(
      title: 'Ceklis Kesiapan Kapal Terkirim',
      description: '18 / 18 item (100%) terpenuhi · KM Samudra Jaya',
      subtext: 'Pengajuan izin IZN-2026-1226-018 diteruskan ke admin',
      category: NotificationCategory.terkirim,
    );
    notifyListeners();
  }

  void adjustFuel(int delta) {
    _fuelLiters = (_fuelLiters + delta).clamp(0, 3000);
    notifyListeners();
  }

  void adjustIce(int delta) {
    _iceKg = (_iceKg + delta).clamp(0, 4000);
    notifyListeners();
  }

  void adjustWater(int delta) {
    _waterLiters = (_waterLiters + delta).clamp(0, 2000);
    notifyListeners();
  }

  void setRefuelOtherPort(bool value) {
    _refuelOtherPort = value;
    notifyListeners();
  }

  void toggleSafetyGear(String id) {
    final idx = _safetyGear.indexWhere((s) => s.id == id);
    if (idx == -1) return;
    _safetyGear[idx] = _safetyGear[idx].copyWith(checked: !_safetyGear[idx].checked);
    notifyListeners();
  }

  void saveLogistics() {
    final status = _offlineMode ? SyncStatus.menunggu : SyncStatus.tersinkron;
    if (!_offlineMode) {
      _lastSyncLabel = 'Baru saja';
    }
    _history.insert(
      0,
      CrewHistoryEntry(
        id: 'h-${DateTime.now().millisecondsSinceEpoch}',
        title: 'Stok BBM & Perbekalan',
        subtitle:
            'BBM ${FormatHelper.numberDot(_fuelLiters)} L · Es $_iceKg kg · Air $_waterLiters L',
        syncStatus: status,
        type: 'Logistik',
        timestamp: 'Baru saja',
      ),
    );
    _pushNotification(
      title: 'Data Kesiapan & Perbekalan Disimpan',
      description:
          'BBM ${FormatHelper.numberDot(_fuelLiters)} L · Es $_iceKg kg · Air $_waterLiters L',
      subtext: _offlineMode
          ? 'Tersimpan lokal, antre sinkron ke MA-02'
          : 'Tersinkron ke Admin Pelabuhan Cilacap',
      category: NotificationCategory.tersimpan,
    );
    notifyListeners();
  }

  void addFuelRefill({
    required String portName,
    required int liters,
    required String fuelType,
    required int amountRp,
  }) {
    final id = 'BBM-0${150 + _fuelRefills.length}';
    final status = _offlineMode ? SyncStatus.menunggu : SyncStatus.tersinkron;
    final entry = FuelRefillEntry(
      id: id,
      portName: portName,
      liters: liters,
      fuelType: fuelType,
      amountRp: amountRp,
      timestamp: 'Baru saja',
      syncStatus: status,
    );
    _fuelRefills.insert(0, entry);
    _fuelLiters = (_fuelLiters + liters).clamp(0, 3000);
    _history.insert(
      0,
      CrewHistoryEntry(
        id: 'hf-${DateTime.now().millisecondsSinceEpoch}',
        title: 'Isi BBM $portName',
        subtitle: '$liters liter $fuelType · ${FormatHelper.rupiah(amountRp)}',
        syncStatus: status,
        type: 'BBM',
        timestamp: 'Baru saja',
      ),
    );
    _pushInBackground(
      api.pushFuelRequest(
        id: id,
        vesselName: _currentUser?.vesselName ?? 'KM Samudra Jaya',
        station: portName,
        volumeL: liters,
        amountRp: amountRp,
      ),
    );
    notifyListeners();
  }

  void saveCatchDraft() {
    final idx = _tanks.indexWhere((t) => t.number == catchDraft.tankNumber);
    if (idx == -1) return;
    final current = _tanks[idx];
    final price = SeedData.fishReferencePrices[catchDraft.species] ?? 28000;
    final newLine = FishCatchLine(
      species: catchDraft.species,
      weightKg: catchDraft.weightKg,
      pricePerKg: price,
    );
    final updatedLines = List<FishCatchLine>.from(current.lines);
    final existingSpeciesIdx =
        updatedLines.indexWhere((l) => l.species == catchDraft.species);
    if (existingSpeciesIdx != -1) {
      final old = updatedLines[existingSpeciesIdx];
      updatedLines[existingSpeciesIdx] = FishCatchLine(
        species: old.species,
        weightKg: old.weightKg + catchDraft.weightKg,
        pricePerKg: price,
      );
    } else {
      updatedLines.add(newLine);
    }
    final netTotal = updatedLines.fold<int>(0, (s, l) => s + l.weightKg);
    final matched = catchDraft.species == catchDraft.aiDetectedSpecies;

    _tanks[idx] = current.copyWith(
      brutoKg: netTotal + 120,
      iceKg: 80,
      waterKg: 40,
      aiConfidence: catchDraft.aiConfidence,
      aiMatched: matched,
      syncStatus: SyncStatus.menunggu,
      recordedBy:
          '${_currentUser?.name ?? "Agus Setiawan"} (${_currentUser?.id ?? "333-001"})',
      recordedAt: 'Hari ini · Baru saja',
      lines: updatedLines,
      note: matched
          ? 'Hasil pindai AI terkonfirmasi (${catchDraft.aiConfidence}%).'
          : 'Dikoreksi oleh kru dari saran AI ${catchDraft.aiDetectedSpecies}.',
    );

    _history.insert(
      0,
      CrewHistoryEntry(
        id: 'hc-${DateTime.now().millisecondsSinceEpoch}',
        title: 'Tangki ${catchDraft.tankNumber} · ${catchDraft.species}',
        subtitle:
            '${catchDraft.weightKg} kg · Baru saja · ${matched ? "AI sesuai" : "Dikoreksi kru"}',
        syncStatus: SyncStatus.menunggu,
        type: 'Tangkapan',
        timestamp: 'Baru saja',
      ),
    );

    _pushNotification(
      title: 'Tangkapan Tangki #0${catchDraft.tankNumber} Tersimpan',
      description: '${catchDraft.species} · ${catchDraft.weightKg} kg',
      subtext: 'Menunggu sinkronisasi ke Mercusuar MA-02',
      category: NotificationCategory.tersimpan,
    );
    notifyListeners();
  }

  void updateTankLines(
    int tankNumber,
    List<FishCatchLine> lines,
    int iceKg,
    int waterKg,
  ) {
    final idx = _tanks.indexWhere((t) => t.number == tankNumber);
    if (idx == -1) return;
    final net = lines.fold<int>(0, (s, l) => s + l.weightKg);
    _tanks[idx] = _tanks[idx].copyWith(
      lines: lines,
      iceKg: iceKg,
      waterKg: waterKg,
      brutoKg: net + iceKg + waterKg,
      recordedAt: 'Diperbarui baru saja',
    );
    notifyListeners();
  }

  void syncPendingData() {
    for (var i = 0; i < _history.length; i++) {
      if (_history[i].syncStatus == SyncStatus.menunggu) {
        _history[i] = _history[i].copyWith(
          syncStatus: SyncStatus.tersinkron,
          subtitle: _history[i]
              .subtitle
              .replaceAll('Menunggu sinyal', 'Tersinkron MA-02'),
        );
      }
    }
    for (var i = 0; i < _tanks.length; i++) {
      if (_tanks[i].syncStatus == SyncStatus.menunggu) {
        _tanks[i] = _tanks[i].copyWith(syncStatus: SyncStatus.tersinkron);
      }
    }
    _lastSyncLabel = 'Baru saja';
    _offlineMode = false;
    notifyListeners();
  }

  void selectReport(String reportId) {
    _selectedReportId = reportId;
    notifyListeners();
  }

  void signReport(String reportId) {
    final idx = _reports.indexWhere((r) => r.id == reportId);
    if (idx == -1) return;
    final report = _reports[idx];
    _reports[idx] = report.copyWith(
      status: CatchReportStatus.terkirim,
      queuedOffline: _offlineMode,
      signedBy: _currentUser?.name ?? 'Budi Santoso',
      signedAt: 'Hari ini · Baru saja',
    );
    _pushInBackground(
      api.pushCatchReport(
        id: report.id,
        vesselName: report.vesselName,
        totalKg: report.totalKg,
        statusLabel: 'Perlu verifikasi',
      ),
    );
    _pushNotification(
      title: 'Laporan ${report.title} Disahkan',
      description:
          '${report.tankCount} tangki · ${report.totalKg} kg · PIN terverifikasi',
      subtext: _offlineMode
          ? 'Antre dikirim saat kapal terhubung ke MA-02'
          : 'Terkirim ke Admin Pelabuhan Cilacap',
      category: NotificationCategory.terkirim,
    );
    notifyListeners();
  }

  void triggerSos({required bool offline}) {
    _sosActive = true;
    _sosQueuedOffline = offline;
    if (!offline) {
      final stamp = (DateTime.now().millisecondsSinceEpoch % 9000) + 1000;
      _pushInBackground(
        api.pushSosIncident(
          id: 'INS-M$stamp',
          vesselName: _currentUser?.vesselName ?? 'KM Samudra Jaya',
          skipperName: _currentUser?.name ?? 'Budi Santoso',
          skipperCode: _currentUser?.id ?? '555-001',
          emergencyType: _sosEmergencyType,
        ),
      );
    }
    _pushNotification(
      title: offline
          ? 'Sinyal SOS Diantrekan (Offline)'
          : 'Sinyal SOS Terkirim ke Admin',
      description: 'KM Samudra Jaya · 07°49\'12"S 109°02\'45"E',
      subtext: offline
          ? 'Kapal di luar jangkauan mercusuar, mencoba ulang otomatis'
          : 'Posko Pelabuhan Cilacap & SAR terhubung',
      category: offline
          ? NotificationCategory.tersimpan
          : NotificationCategory.terkirim,
    );
    notifyListeners();
  }

  void setSosEmergencyType(String type) {
    _sosEmergencyType = type;
    notifyListeners();
  }

  void cancelSos() {
    _sosActive = false;
    _sosQueuedOffline = false;
    notifyListeners();
  }

  void retrySosSend() {
    _offlineMode = false;
    _sosQueuedOffline = false;
    _sosActive = true;
    final stamp = (DateTime.now().millisecondsSinceEpoch % 9000) + 1000;
    _pushInBackground(
      api.pushSosIncident(
        id: 'INS-M$stamp',
        vesselName: _currentUser?.vesselName ?? 'KM Samudra Jaya',
        skipperName: _currentUser?.name ?? 'Budi Santoso',
        skipperCode: _currentUser?.id ?? '555-001',
        emergencyType: _sosEmergencyType,
      ),
    );
    notifyListeners();
  }

  void addExpense({
    required String category,
    required String vesselOrLocation,
    required int amountRp,
    required String title,
    required String dueDateLabel,
    required bool paid,
  }) {
    final id = 'EXP-M${_expenses.length + 1}';
    final resolvedTitle = title.isEmpty ? category : title;
    _expenses.insert(
      0,
      OperationalExpense(
        id: id,
        title: resolvedTitle,
        category: category,
        vesselOrLocation: vesselOrLocation,
        amountRp: amountRp,
        dateLabel: '28 Des 2026',
        dueDateLabel: dueDateLabel,
        paid: paid,
      ),
    );
    _pushInBackground(
      api.pushCapitalExpense(
        id: id,
        categoryLabel: category,
        title: resolvedTitle,
        amountRp: amountRp,
        note: '$vesselOrLocation · ${paid ? "Lunas" : "Menunggu"}',
      ),
    );
    notifyListeners();
  }

  void markAllNotificationsRead() {
    for (var i = 0; i < _notifications.length; i++) {
      _notifications[i] = _notifications[i].copyWith(read: true);
    }
    notifyListeners();
  }

  void _pushNotification({
    required String title,
    required String description,
    required String subtext,
    required NotificationCategory category,
  }) {
    _notifications.insert(
      0,
      VesselNotification(
        id: 'n-${DateTime.now().millisecondsSinceEpoch}',
        title: title,
        description: description,
        subtext: subtext,
        timeLabel: 'Baru saja',
        category: category,
        read: false,
      ),
    );
  }

  @override
  void dispose() {
    mainTabIndex.dispose();
    api.dispose();
    super.dispose();
  }
}
