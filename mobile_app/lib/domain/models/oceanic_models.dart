enum UserRole { nahkoda, kru }

enum PermitStatus { menunggu, disetujui, ditolak }

enum CatchReportStatus { perluPengesahan, terkirim, ditolak }

enum SyncStatus { tersinkron, menunggu }

enum NotificationCategory { tersimpan, terkirim, diterima }

enum MapMode { berlayar, gelombang, bersandar }

class UserAccount {
  const UserAccount({
    required this.id,
    required this.name,
    required this.initials,
    required this.role,
    required this.vesselId,
    required this.vesselName,
    required this.vesselReg,
    required this.vesselGt,
    required this.phone,
    required this.certificate,
    required this.totalVoyages,
    required this.totalCatchKg,
    required this.activeDocs,
    required this.totalDocs,
    this.requiresPasswordChange = false,
  });

  final String id;
  final String name;
  final String initials;
  final UserRole role;
  final String vesselId;
  final String vesselName;
  final String vesselReg;
  final int vesselGt;
  final String phone;
  final String certificate;
  final int totalVoyages;
  final int totalCatchKg;
  final int activeDocs;
  final int totalDocs;
  final bool requiresPasswordChange;

  String get roleLabel => role == UserRole.nahkoda ? 'Nakhoda' : 'Kru';

  UserAccount copyWith({
    bool? requiresPasswordChange,
    int? totalCatchKg,
    int? totalVoyages,
  }) {
    return UserAccount(
      id: id,
      name: name,
      initials: initials,
      role: role,
      vesselId: vesselId,
      vesselName: vesselName,
      vesselReg: vesselReg,
      vesselGt: vesselGt,
      phone: phone,
      certificate: certificate,
      totalVoyages: totalVoyages ?? this.totalVoyages,
      totalCatchKg: totalCatchKg ?? this.totalCatchKg,
      activeDocs: activeDocs,
      totalDocs: totalDocs,
      requiresPasswordChange:
          requiresPasswordChange ?? this.requiresPasswordChange,
    );
  }
}

class FishCatchLine {
  const FishCatchLine({
    required this.species,
    required this.weightKg,
    required this.pricePerKg,
  });

  final String species;
  final int weightKg;
  final int pricePerKg;

  int get subtotal => weightKg * pricePerKg;
}

class TankRecord {
  const TankRecord({
    required this.number,
    required this.code,
    required this.capacityKg,
    required this.brutoKg,
    required this.iceKg,
    required this.waterKg,
    required this.tempC,
    required this.grade,
    required this.aiConfidence,
    required this.gear,
    required this.zone,
    required this.sector,
    required this.coordinates,
    required this.recordedBy,
    required this.recordedAt,
    required this.syncStatus,
    required this.aiMatched,
    required this.lines,
    required this.note,
  });

  final int number;
  final String code;
  final int capacityKg;
  final int brutoKg;
  final int iceKg;
  final int waterKg;
  final double tempC;
  final String grade;
  final int aiConfidence;
  final String gear;
  final String zone;
  final String sector;
  final String coordinates;
  final String recordedBy;
  final String recordedAt;
  final SyncStatus syncStatus;
  final bool aiMatched;
  final List<FishCatchLine> lines;
  final String note;

  int get netKg => lines.fold<int>(0, (sum, item) => sum + item.weightKg);
  bool get isFilled => netKg > 0;
  int get totalAssetRp => lines.fold<int>(0, (sum, item) => sum + item.subtotal);
  String get primarySpecies => lines.isEmpty ? 'Kosong' : lines.first.species;
  double get fillRatio => capacityKg == 0 ? 0 : (netKg / capacityKg).clamp(0, 1);

  TankRecord copyWith({
    int? brutoKg,
    int? iceKg,
    int? waterKg,
    int? aiConfidence,
    bool? aiMatched,
    SyncStatus? syncStatus,
    String? recordedBy,
    String? recordedAt,
    List<FishCatchLine>? lines,
    String? note,
  }) {
    return TankRecord(
      number: number,
      code: code,
      capacityKg: capacityKg,
      brutoKg: brutoKg ?? this.brutoKg,
      iceKg: iceKg ?? this.iceKg,
      waterKg: waterKg ?? this.waterKg,
      tempC: tempC,
      grade: grade,
      aiConfidence: aiConfidence ?? this.aiConfidence,
      gear: gear,
      zone: zone,
      sector: sector,
      coordinates: coordinates,
      recordedBy: recordedBy ?? this.recordedBy,
      recordedAt: recordedAt ?? this.recordedAt,
      syncStatus: syncStatus ?? this.syncStatus,
      aiMatched: aiMatched ?? this.aiMatched,
      lines: lines ?? this.lines,
      note: note ?? this.note,
    );
  }
}

class ChecklistItem {
  const ChecklistItem({
    required this.id,
    required this.category,
    required this.label,
    required this.done,
  });

  final String id;
  final String category;
  final String label;
  final bool done;

  ChecklistItem copyWith({bool? done}) {
    return ChecklistItem(
      id: id,
      category: category,
      label: label,
      done: done ?? this.done,
    );
  }
}

class CatchReportItem {
  const CatchReportItem({
    required this.id,
    required this.title,
    required this.vesselName,
    required this.vesselCode,
    required this.tankCount,
    required this.totalKg,
    required this.fuelOtherPortLiters,
    required this.receiptCount,
    required this.reportedBy,
    required this.reportedAt,
    required this.status,
    required this.aiMatchedCount,
    required this.crewCorrectedCount,
    required this.queuedOffline,
    this.signedBy,
    this.signedAt,
    this.rejectReason,
  });

  final String id;
  final String title;
  final String vesselName;
  final String vesselCode;
  final int tankCount;
  final int totalKg;
  final int fuelOtherPortLiters;
  final int receiptCount;
  final String reportedBy;
  final String reportedAt;
  final CatchReportStatus status;
  final int aiMatchedCount;
  final int crewCorrectedCount;
  final bool queuedOffline;
  final String? signedBy;
  final String? signedAt;
  final String? rejectReason;

  CatchReportItem copyWith({
    CatchReportStatus? status,
    bool? queuedOffline,
    String? signedBy,
    String? signedAt,
    String? rejectReason,
  }) {
    return CatchReportItem(
      id: id,
      title: title,
      vesselName: vesselName,
      vesselCode: vesselCode,
      tankCount: tankCount,
      totalKg: totalKg,
      fuelOtherPortLiters: fuelOtherPortLiters,
      receiptCount: receiptCount,
      reportedBy: reportedBy,
      reportedAt: reportedAt,
      status: status ?? this.status,
      aiMatchedCount: aiMatchedCount,
      crewCorrectedCount: crewCorrectedCount,
      queuedOffline: queuedOffline ?? this.queuedOffline,
      signedBy: signedBy ?? this.signedBy,
      signedAt: signedAt ?? this.signedAt,
      rejectReason: rejectReason ?? this.rejectReason,
    );
  }
}

class SafetyGearItem {
  const SafetyGearItem({
    required this.id,
    required this.label,
    required this.readyNote,
    required this.checked,
  });

  final String id;
  final String label;
  final String readyNote;
  final bool checked;

  SafetyGearItem copyWith({bool? checked}) {
    return SafetyGearItem(
      id: id,
      label: label,
      readyNote: readyNote,
      checked: checked ?? this.checked,
    );
  }
}

class CrewHistoryEntry {
  const CrewHistoryEntry({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.syncStatus,
    required this.type,
    required this.timestamp,
  });

  final String id;
  final String title;
  final String subtitle;
  final SyncStatus syncStatus;
  final String type;
  final String timestamp;

  CrewHistoryEntry copyWith({SyncStatus? syncStatus, String? subtitle}) {
    return CrewHistoryEntry(
      id: id,
      title: title,
      subtitle: subtitle ?? this.subtitle,
      syncStatus: syncStatus ?? this.syncStatus,
      type: type,
      timestamp: timestamp,
    );
  }
}

class FuelRefillEntry {
  const FuelRefillEntry({
    required this.id,
    required this.portName,
    required this.liters,
    required this.fuelType,
    required this.amountRp,
    required this.timestamp,
    required this.syncStatus,
  });

  final String id;
  final String portName;
  final int liters;
  final String fuelType;
  final int amountRp;
  final String timestamp;
  final SyncStatus syncStatus;
}

class CostCategoryItem {
  const CostCategoryItem({
    required this.name,
    required this.subtitle,
    required this.amountRp,
    required this.percent,
  });

  final String name;
  final String subtitle;
  final int amountRp;
  final int percent;
}

class OperationalExpense {
  const OperationalExpense({
    required this.id,
    required this.title,
    required this.category,
    required this.vesselOrLocation,
    required this.amountRp,
    required this.dateLabel,
    required this.dueDateLabel,
    required this.paid,
  });

  final String id;
  final String title;
  final String category;
  final String vesselOrLocation;
  final int amountRp;
  final String dateLabel;
  final String dueDateLabel;
  final bool paid;
}

class VesselNotification {
  const VesselNotification({
    required this.id,
    required this.title,
    required this.description,
    required this.subtext,
    required this.timeLabel,
    required this.category,
    required this.read,
  });

  final String id;
  final String title;
  final String description;
  final String subtext;
  final String timeLabel;
  final NotificationCategory category;
  final bool read;

  VesselNotification copyWith({bool? read}) {
    return VesselNotification(
      id: id,
      title: title,
      description: description,
      subtext: subtext,
      timeLabel: timeLabel,
      category: category,
      read: read ?? this.read,
    );
  }
}

class WeatherZone {
  const WeatherZone({
    required this.name,
    required this.direction,
    required this.waveM,
    required this.safe,
    required this.windKmh,
  });

  final String name;
  final String direction;
  final double waveM;
  final bool safe;
  final int windKmh;
}

class ForecastPoint {
  const ForecastPoint({required this.time, required this.waveM});

  final String time;
  final double waveM;
}

class FormatHelper {
  static String rupiah(int value) {
    final digits = value.abs().toString();
    final buffer = StringBuffer();
    for (var i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 == 0) {
        buffer.write('.');
      }
      buffer.write(digits[i]);
    }
    return '${value < 0 ? '-Rp ' : 'Rp '}${buffer.toString()}';
  }

  static String shortJuta(int value) {
    final jt = value / 1000000.0;
    if (jt >= 10) {
      return '${jt.toStringAsFixed(1).replaceAll('.', ',')} jt';
    }
    return '${jt.toStringAsFixed(2).replaceAll('.', ',')} jt';
  }

  static String numberDot(int value) {
    final digits = value.abs().toString();
    final buffer = StringBuffer();
    for (var i = 0; i < digits.length; i++) {
      if (i > 0 && (digits.length - i) % 3 == 0) {
        buffer.write('.');
      }
      buffer.write(digits[i]);
    }
    return '${value < 0 ? '-' : ''}${buffer.toString()}';
  }

  static String decimalComma(double value, [int decimals = 1]) {
    return value.toStringAsFixed(decimals).replaceAll('.', ',');
  }
}
