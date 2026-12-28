import 'dart:convert';

import 'package:http/http.dart' as http;

import 'secure_token_store.dart';

enum ApiAuthMode { none, crew, admin }

class DashboardHealthInfo {
  const DashboardHealthInfo({
    required this.ok,
    required this.database,
    required this.version,
  });

  final bool ok;
  final String database;
  final String version;
}

class ConnectedAdminInfo {
  const ConnectedAdminInfo({
    required this.adminCode,
    required this.fullName,
    required this.initials,
    required this.role,
  });

  final String adminCode;
  final String fullName;
  final String initials;
  final String role;
}

class ConnectedCrewInfo {
  const ConnectedCrewInfo({
    required this.id,
    required this.initials,
    required this.name,
    required this.role,
    required this.vesselName,
    required this.passwordChanged,
    required this.voyagesCompleted,
  });

  final String id;
  final String initials;
  final String name;
  final String role;
  final String vesselName;
  final bool passwordChanged;
  final int voyagesCompleted;
}

class DashboardSnapshotCounts {
  const DashboardSnapshotCounts({
    this.vessels = 0,
    this.buoys = 0,
    this.permits = 0,
    this.catchReports = 0,
    this.fuelRequests = 0,
    this.sosIncidents = 0,
    this.schedules = 0,
    this.crewAccounts = 0,
  });

  final int vessels;
  final int buoys;
  final int permits;
  final int catchReports;
  final int fuelRequests;
  final int sosIncidents;
  final int schedules;
  final int crewAccounts;
}

class DashboardApiClient {
  DashboardApiClient({http.Client? httpClient})
      : _client = httpClient ?? http.Client();

  static const String defaultBaseUrl = 'https://oceanic-sails-dashboard.vercel.app';
  static const String localAndroidEmulatorUrl = 'http://10.0.2.2:3000';
  static const String _crewTokenKey = 'os_crew_bearer_token';

  final http.Client _client;

  String baseUrl = defaultBaseUrl;
  String? _sessionCookie;
  String? _crewBearerToken;
  ApiAuthMode authMode = ApiAuthMode.none;
  ConnectedAdminInfo? connectedAdmin;
  ConnectedCrewInfo? connectedCrew;
  DashboardHealthInfo? lastHealth;
  DashboardSnapshotCounts counts = const DashboardSnapshotCounts();
  String? lastSyncTime;
  String? lastError;

  bool get isAuthenticated =>
      (authMode == ApiAuthMode.crew &&
          _crewBearerToken != null &&
          connectedCrew != null) ||
      (authMode == ApiAuthMode.admin &&
          _sessionCookie != null &&
          connectedAdmin != null);

  bool get isCrewSession => authMode == ApiAuthMode.crew && isAuthenticated;
  bool get isAdminSession => authMode == ApiAuthMode.admin && isAuthenticated;

  /// Enforces HTTPS/TLS for remote servers; allows HTTP only for local dev loopbacks.
  static bool isSecureEndpoint(String rawUrl) {
    final uri = Uri.tryParse(rawUrl.trim());
    if (uri == null || !uri.hasScheme || uri.host.isEmpty) return false;
    if (uri.scheme == 'https') return true;
    if (uri.scheme == 'http') {
      final host = uri.host.toLowerCase();
      return host == 'localhost' || host == '127.0.0.1' || host == '10.0.2.2';
    }
    return false;
  }

  void setBaseUrl(String rawUrl) {
    final cleaned = rawUrl.trim().replaceAll(RegExp(r'/+$'), '');
    if (cleaned.isNotEmpty) {
      baseUrl = cleaned;
    }
  }

  Map<String, String> _headers({bool jsonBody = false, bool useCrewToken = false}) {
    final h = <String, String>{'Accept': 'application/json'};
    if (jsonBody) h['Content-Type'] = 'application/json';
    if (useCrewToken && _crewBearerToken != null) {
      h['Authorization'] = 'Bearer $_crewBearerToken';
    } else if (!useCrewToken && _sessionCookie != null) {
      h['Cookie'] = _sessionCookie!;
    }
    return h;
  }

  Uri _uri(String path) => Uri.parse('$baseUrl$path');

  String _formatNow() {
    final now = DateTime.now();
    return '${now.hour.toString().padLeft(2, '0')}.${now.minute.toString().padLeft(2, '0')} WIB';
  }

  Future<DashboardHealthInfo> checkHealth() async {
    if (!isSecureEndpoint(baseUrl)) {
      lastError = 'Wajib menggunakan koneksi HTTPS/TLS terenkripsi.';
      lastHealth = const DashboardHealthInfo(ok: false, database: '-', version: '-');
      return lastHealth!;
    }
    try {
      final res = await _client
          .get(_uri('/api/health'), headers: _headers())
          .timeout(const Duration(seconds: 12));
      final body = jsonDecode(res.body) as Map<String, dynamic>;
      if (res.statusCode == 200 && body['ok'] == true) {
        final info = DashboardHealthInfo(
          ok: true,
          database: (body['database'] ?? 'oceanic_sails_admin').toString(),
          version: (body['version'] ?? 'unknown').toString(),
        );
        lastHealth = info;
        lastError = null;
        return info;
      }
      lastError = (body['error'] ?? 'Database tidak dapat dihubungi.').toString();
      lastHealth = const DashboardHealthInfo(ok: false, database: '-', version: '-');
      return lastHealth!;
    } catch (_) {
      lastError = 'Tidak dapat terhubung ke $baseUrl.';
      lastHealth = const DashboardHealthInfo(ok: false, database: '-', version: '-');
      return lastHealth!;
    }
  }

  /// Authenticates Nahkoda/Kru directly with account ID (e.g. 555-001 / 333-001) & PIN.
  /// Stores bearer token encrypted inside Android Keystore (AES-256-GCM).
  Future<String?> loginCrew({
    required String accountCode,
    required String pin,
    bool rememberMe = true,
  }) async {
    if (!isSecureEndpoint(baseUrl)) {
      lastError = 'Koneksi ditolak: server wajib menggunakan HTTPS/TLS.';
      return lastError;
    }
    try {
      final res = await _client
          .post(
            _uri('/api/mobile/auth/login'),
            headers: _headers(jsonBody: true),
            body: jsonEncode({
              'accountCode': accountCode.trim(),
              'pin': pin,
              'rememberMe': rememberMe,
            }),
          )
          .timeout(const Duration(seconds: 15));

      final body = _tryDecodeObject(res.body);
      if (res.statusCode == 404) {
        lastError =
            'Endpoint /api/mobile/auth/login belum aktif di server ini. Deploy pembaruan backend terlebih dahulu.';
        return lastError;
      }
      if (res.statusCode != 200 || body == null || body['ok'] != true) {
        final msg = (body?['error'] ?? 'Login ID Nahkoda/Kru gagal.').toString();
        lastError = msg;
        return msg;
      }

      final token = body['token']?.toString() ?? '';
      if (token.length != 64) {
        lastError = 'Respons token sesi tidak valid.';
        return lastError;
      }

      _crewBearerToken = token;
      _sessionCookie = null;
      connectedAdmin = null;
      authMode = ApiAuthMode.crew;
      await SecureTokenStore.write(_crewTokenKey, token);

      final userMap = body['user'] as Map<String, dynamic>?;
      if (userMap != null) {
        connectedCrew = ConnectedCrewInfo(
          id: (userMap['id'] ?? accountCode).toString(),
          initials: (userMap['initials'] ?? 'OS').toString(),
          name: (userMap['name'] ?? 'Awak Kapal').toString(),
          role: (userMap['role'] ?? 'Kru').toString(),
          vesselName: (userMap['vesselName'] ?? 'KM Samudra Jaya').toString(),
          passwordChanged: userMap['passwordChanged'] == true,
          voyagesCompleted: (userMap['voyagesCompleted'] as num?)?.toInt() ?? 0,
        );
      }

      lastError = null;
      return null;
    } catch (_) {
      lastError = 'Gagal terhubung ke server ($baseUrl).';
      return lastError;
    }
  }

  Future<String?> changeCrewPassword({
    required String currentPin,
    required String newPassword,
  }) async {
    if (!isCrewSession) return 'Tidak terhubung dengan sesi Nahkoda/Kru.';
    try {
      final res = await _client
          .post(
            _uri('/api/mobile/auth/change-password'),
            headers: _headers(jsonBody: true, useCrewToken: true),
            body: jsonEncode({
              'currentPin': currentPin,
              'newPassword': newPassword,
            }),
          )
          .timeout(const Duration(seconds: 15));
      final body = _tryDecodeObject(res.body);
      if (res.statusCode == 200 && body?['ok'] == true) {
        return null;
      }
      return (body?['error'] ?? 'Gagal memperbarui kata sandi.').toString();
    } catch (_) {
      return 'Gagal menghubungi server untuk mengganti kata sandi.';
    }
  }

  Future<Map<String, dynamic>?> pullCrewSync() async {
    if (!isCrewSession) return null;
    try {
      final res = await _client
          .get(_uri('/api/mobile/sync'), headers: _headers(useCrewToken: true))
          .timeout(const Duration(seconds: 15));
      if (res.statusCode == 401) {
        await _clearCrewSession();
        return null;
      }
      if (res.statusCode != 200) return null;
      final body = _tryDecodeObject(res.body);
      if (body == null || body['ok'] != true) return null;

      counts = DashboardSnapshotCounts(
        vessels: 1,
        buoys: (body['buoys'] as List?)?.length ?? 0,
        permits: (body['permits'] as List?)?.length ?? 0,
        catchReports: (body['catchReports'] as List?)?.length ?? 0,
        fuelRequests: (body['fuelRequests'] as List?)?.length ?? 0,
        sosIncidents: (body['sosIncidents'] as List?)?.length ?? 0,
        schedules: (body['schedules'] as List?)?.length ?? 0,
        crewAccounts: 1,
      );
      lastSyncTime = _formatNow();
      return body;
    } catch (_) {
      return null;
    }
  }

  Future<bool> pushCrewAction(Map<String, dynamic> payload) async {
    if (!isCrewSession) return false;
    try {
      final res = await _client
          .post(
            _uri('/api/mobile/sync'),
            headers: _headers(jsonBody: true, useCrewToken: true),
            body: jsonEncode(payload),
          )
          .timeout(const Duration(seconds: 15));
      if (res.statusCode == 401) {
        await _clearCrewSession();
        return false;
      }
      return res.statusCode >= 200 && res.statusCode < 300;
    } catch (_) {
      return false;
    }
  }

  /// Optional admin authentication mode (for port administrators).
  Future<String?> loginAdmin({
    required String adminId,
    required String password,
    bool rememberMe = true,
  }) async {
    if (!isSecureEndpoint(baseUrl)) {
      lastError = 'Koneksi ditolak: server wajib menggunakan HTTPS/TLS.';
      return lastError;
    }
    try {
      final res = await _client
          .post(
            _uri('/api/auth/login'),
            headers: _headers(jsonBody: true),
            body: jsonEncode({
              'adminId': adminId.trim(),
              'password': password,
              'rememberMe': rememberMe,
            }),
          )
          .timeout(const Duration(seconds: 15));

      final body = _tryDecodeObject(res.body);
      if (res.statusCode != 200 || body == null || body['ok'] != true) {
        final msg = (body?['error'] ?? 'Login ke server gagal.').toString();
        lastError = msg;
        return msg;
      }

      final setCookie = res.headers['set-cookie'];
      if (setCookie != null) {
        final match = RegExp(r'os_session=[^;\s,]+').firstMatch(setCookie);
        if (match != null) {
          _sessionCookie = match.group(0);
        }
      }

      final adminMap = body['admin'] as Map<String, dynamic>?;
      if (adminMap != null) {
        connectedAdmin = ConnectedAdminInfo(
          adminCode: (adminMap['adminCode'] ?? adminId).toString(),
          fullName: (adminMap['fullName'] ?? 'Admin').toString(),
          initials: (adminMap['initials'] ?? 'AD').toString(),
          role: (adminMap['role'] ?? 'Admin Pelabuhan').toString(),
        );
      }

      await _clearCrewSession();
      authMode = ApiAuthMode.admin;
      lastError = null;
      return null;
    } catch (_) {
      lastError = 'Gagal terhubung ke server dashboard ($baseUrl).';
      return lastError;
    }
  }

  Future<void> disconnect() async {
    try {
      if (isCrewSession) {
        await _client
            .post(
              _uri('/api/mobile/auth/logout'),
              headers: _headers(useCrewToken: true),
            )
            .timeout(const Duration(seconds: 8));
      } else if (isAdminSession) {
        await _client
            .post(_uri('/api/auth/logout'), headers: _headers())
            .timeout(const Duration(seconds: 8));
      }
    } catch (_) {
      // Ignore network errors while wiping local credentials.
    } finally {
      await _clearCrewSession();
      _sessionCookie = null;
      connectedAdmin = null;
      authMode = ApiAuthMode.none;
    }
  }

  Future<void> _clearCrewSession() async {
    _crewBearerToken = null;
    connectedCrew = null;
    if (authMode == ApiAuthMode.crew) {
      authMode = ApiAuthMode.none;
    }
    await SecureTokenStore.delete(_crewTokenKey);
  }

  Future<Map<String, dynamic>?> getAdminJson(String path) async {
    if (!isAdminSession) return null;
    try {
      final res = await _client
          .get(_uri(path), headers: _headers())
          .timeout(const Duration(seconds: 15));
      if (res.statusCode != 200) {
        if (res.statusCode == 401) {
          _sessionCookie = null;
          connectedAdmin = null;
          authMode = ApiAuthMode.none;
        }
        return null;
      }
      return _tryDecodeObject(res.body);
    } catch (_) {
      return null;
    }
  }

  Future<bool> postAdminJson(String path, Map<String, dynamic> payload) async {
    if (!isAdminSession) return false;
    try {
      final res = await _client
          .post(
            _uri(path),
            headers: _headers(jsonBody: true),
            body: jsonEncode(payload),
          )
          .timeout(const Duration(seconds: 15));
      if (res.statusCode == 401) {
        _sessionCookie = null;
        connectedAdmin = null;
        authMode = ApiAuthMode.none;
        return false;
      }
      return res.statusCode >= 200 && res.statusCode < 300;
    } catch (_) {
      return false;
    }
  }

  Future<Map<String, dynamic>?> pullAllAdminModules() async {
    if (!isAdminSession) return null;
    final results = await Future.wait([
      getAdminJson('/api/dashboard'),
      getAdminJson('/api/modules/permits'),
      getAdminJson('/api/modules/catch-reports'),
      getAdminJson('/api/modules/fuel'),
      getAdminJson('/api/modules/sos'),
      getAdminJson('/api/modules/vessels'),
      getAdminJson('/api/modules/buoys'),
      getAdminJson('/api/modules/schedules'),
      getAdminJson('/api/accounts'),
    ]);

    final permits = (results[1]?['items'] as List?) ?? const [];
    final catches = (results[2]?['items'] as List?) ?? const [];
    final fuel = (results[3]?['records'] as List?) ?? const [];
    final sos = (results[4]?['items'] as List?) ?? const [];
    final vessels = (results[5]?['items'] as List?) ?? const [];
    final buoys = (results[6]?['items'] as List?) ?? const [];
    final schedules = (results[7]?['items'] as List?) ?? const [];
    final accounts = (results[8]?['accounts'] as List?) ?? const [];

    counts = DashboardSnapshotCounts(
      vessels: vessels.length,
      buoys: buoys.length,
      permits: permits.length,
      catchReports: catches.length,
      fuelRequests: fuel.length,
      sosIncidents: sos.length,
      schedules: schedules.length,
      crewAccounts: accounts.length,
    );
    lastSyncTime = _formatNow();
    return {
      'dashboard': results[0],
      'permits': permits,
      'catchReports': catches,
      'fuel': fuel,
      'sos': sos,
      'vessels': vessels,
      'buoys': buoys,
      'schedules': schedules,
      'accounts': accounts,
    };
  }

  Future<bool> pushSosIncident({
    required String id,
    required String vesselName,
    required String skipperName,
    required String skipperCode,
    required String emergencyType,
  }) {
    if (isCrewSession) {
      return pushCrewAction({
        'action': 'sos',
        'id': id,
        'emergencyType': emergencyType,
        'coordinates': "7°49'S 109°02'E",
      });
    }
    final hhmm = _formatNow().replaceAll(' WIB', '');
    return postAdminJson('/api/modules/sos', {
      'item': {
        'id': id,
        'shipName': vesselName,
        'shipCode': 'KM',
        'skipper': skipperName,
        'skipperCode': skipperCode,
        'skipperPhone': '0812-3456-7801',
        'crew': 6,
        'gtNumber': 'GT-25-0883',
        'type': 'SOS',
        'timeText': 'Hari ini · $hhmm',
        'sinceText': 'Sejak $hhmm',
        'elapsedSeconds': 5,
        'location': 'Selatan Cilacap',
        'coordinates': "7°49'S 109°02'E",
        'receivedVia': 'MA-02 · Aplikasi Mobile',
        'buoyShort': 'MA-02',
        'speed': '0,4 knot',
        'wave': '1,2 m',
        'waveDanger': false,
        'wind': '14 km/j',
        'distanceKm': 38,
        'responseTime': '-',
        'status': 'Aktif',
        'focusShipId': vesselName,
        'currentStep': 1,
        'stepLabels': ['Diterima', 'Dikonfirmasi', 'Bantuan', 'Selesai'],
        'stepSubtitles': ['$hhmm · mobile', 'Menunggu admin', '-', '-'],
        'nextStepHint':
            'Sinyal SOS dikirim dari aplikasi mobile ($emergencyType).',
        'logs': [
          {
            'time': hhmm,
            'title': 'SOS dikirim dari Aplikasi Mobile',
            'detail': 'Jenis darurat: $emergencyType',
            'highlight': true,
          },
        ],
      },
    });
  }

  Future<bool> pushPermitStatus({
    required String id,
    required String shipName,
    required String statusLabel,
  }) {
    if (isCrewSession) {
      return pushCrewAction({
        'action': 'permit_submit',
        'id': id,
        'scheduleId': 'JDW-2612',
      });
    }
    return postAdminJson('/api/modules/permits', {
      'item': {
        'id': id,
        'scheduleId': 'JDW-2612',
        'shipName': shipName,
        'gtNumber': 'GT-25-0883',
        'pier': 'Dermaga PPS Cilacap',
        'skipperInitials': 'BS',
        'skipperName': 'Budi Santoso',
        'skipperCode': '555-001',
        'submittedLabel': 'Hari ini · Mobile',
        'submittedTimeOnly': 'Mobile',
        'countdownNote': 'Diajukan dari aplikasi',
        'departLabel': 'Sabtu, 5 Des · 05.30',
        'departTimeOnly': '05.30',
        'returnLabel': 'Kamis, 10 Des',
        'zoneLabel': 'Zona A · Selatan Cilacap',
        'zoneKey': 'Zona A',
        'routeSummary': 'PPS Cilacap -> Zona Tangkap A',
        'decisionLabel': statusLabel,
        'status': statusLabel,
        'passedReqs': statusLabel == 'Ditolak' ? 5 : 6,
        'totalReqs': 6,
        'summaryNote': 'Disinkronkan dari aplikasi Oceanic Sails Mobile.',
        'qrCode': 'SPB-2026-089',
        'approvedAtText': statusLabel == 'Disetujui' ? 'Hari ini' : '-',
        'requirements': const [],
        'crew': const [],
      },
    });
  }

  Future<bool> pushFuelRequest({
    required String id,
    required String vesselName,
    required String station,
    required int volumeL,
    required int amountRp,
  }) {
    if (isCrewSession) {
      return pushCrewAction({
        'action': 'fuel_refill',
        'id': id,
        'station': station,
        'volumeL': volumeL,
        'amountRp': amountRp,
      });
    }
    final pricePerL = volumeL > 0 ? (amountRp / volumeL).round() : 6800;
    return postAdminJson('/api/modules/fuel', {
      'record': {
        'id': id,
        'vesselCode': 'KPL-014',
        'vesselName': vesselName,
        'skipperName': 'Budi Santoso',
        'dateTime': 'Hari ini · Mobile',
        'station': station,
        'stationType': 'Pelabuhan luar',
        'reason': 'Pengisian BBM luar pelabuhan (Mobile)',
        'reasonSub': 'Dilaporkan Kru melalui aplikasi mobile',
        'reasonCategory': 'Pelabuhan luar',
        'volumeL': volumeL,
        'pricePerL': pricePerL.clamp(500, 200000),
        'proofSummary': 'Nota & struk terlampir',
        'hasNota': true,
        'hasMeter': true,
        'hasPhoto': true,
        'status': 'Menunggu verifikasi',
        'accountLabel': 'Operasional Armada',
        'methodLabel': 'Reimburse transfer',
        'taskPct': 100,
        'taskLabel': 'Tercatat dari mobile',
        'zoneLabel': 'Pelabuhan luar',
        'reimburseStage': 1,
        'reimburseStageLabel': 'Diajukan',
        'disburseEstimate': 'Menunggu verifikasi',
        'checklist': const [],
        'showInOverview': true,
      },
    });
  }

  Future<bool> pushCapitalExpense({
    required String id,
    required String categoryLabel,
    required String title,
    required int amountRp,
    required String note,
  }) {
    if (!isAdminSession) return Future.value(false);
    final slug = switch (categoryLabel) {
      'Sewa / Beli Kapal' => 'kapal',
      'Gaji Kru' => 'gaji',
      'Bahan Bakar (BBM)' => 'bbm',
      'Perawatan Kapal' => 'perawatan',
      'Pajak Bangunan Tetap' => 'pajak',
      _ => 'pelayaran',
    };
    return postAdminJson('/api/modules/capital', {
      'item': {
        'id': id,
        'category': slug,
        'title': title,
        'amountRp': amountRp.clamp(1, 100000000000),
        'note': note,
        'dateLabel': 'Hari ini (Mobile)',
      },
    });
  }

  Future<bool> pushCatchReport({
    required String id,
    required String vesselName,
    required int totalKg,
    required String statusLabel,
  }) {
    if (isCrewSession) {
      return pushCrewAction({
        'action': 'catch_report_submit',
        'id': id,
        'totalKg': totalKg,
        'tanksCount': 3,
        'dominantSpecies': 'Tongkol',
      });
    }
    return postAdminJson('/api/modules/catch-reports', {
      'item': {
        'id': id,
        'scheduleId': 'JDW-2612',
        'shipName': vesselName,
        'skipperInitials': 'BS',
        'skipperShort': 'Budi',
        'skipperFull': 'Budi Santoso',
        'skipperCode': '555-001',
        'zoneLabel': 'Zona A · Selatan Cilacap',
        'voyageRange': '5 Des 2026',
        'returnedLabel': 'Hari ini',
        'sentAtLabel': 'Baru saja (Mobile)',
        'pinApprovedLabel': 'Disahkan PIN Nahkoda',
        'tanksCount': 3,
        'dominantSpecies': 'Tongkol',
        'dominantColor': '#1463FF',
        'totalKg': totalKg,
        'aiAccuracy': 94,
        'estimatedValue': totalKg * 29000,
        'status': statusLabel,
        'tanks': const [],
        'speciesRecap': const [],
        'fuelCilacap': 1200,
        'fuelOtherPort': 200,
        'operationalModal': 30695000,
      },
    });
  }

  Map<String, dynamic>? _tryDecodeObject(String raw) {
    try {
      final decoded = jsonDecode(raw);
      return decoded is Map<String, dynamic> ? decoded : null;
    } catch (_) {
      return null;
    }
  }

  void dispose() {
    _client.close();
  }
}
