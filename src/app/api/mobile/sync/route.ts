import { connection, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { execSql, formatTimeLabel, queryRows, recordActivity } from "@/lib/db";
import { getAuthenticatedCrew } from "@/lib/mobile-auth";
import {
  readJsonObject,
  requireEnum,
  requireFiniteNumber,
  requireSafeId,
  requireText,
  sanitizeText,
  ValidationError,
  validationErrorResponse,
} from "@/lib/security";

interface PayloadRow extends RowDataPacket {
  payload_json: unknown;
}

function parseJson<T>(raw: unknown): T {
  return typeof raw === "string" ? (JSON.parse(raw) as T) : (raw as T);
}

export async function GET(request: Request) {
  await connection();
  const crew = await getAuthenticatedCrew(request);
  if (!crew) {
    return NextResponse.json(
      { ok: false, error: "Sesi mobile tidak valid. Silakan login kembali." },
      { status: 401 }
    );
  }

  try {
    // Strictly scope vessel-specific operational records to the authenticated crew's vessel.
    const [buoyRows, permitRows, scheduleRows, catchRows, fuelRows, sosRows] =
      await Promise.all([
        queryRows<PayloadRow>("SELECT payload_json FROM master_buoys ORDER BY id ASC"),
        queryRows<PayloadRow>(
          "SELECT payload_json FROM permit_records WHERE vessel_name = ? ORDER BY id DESC LIMIT 10",
          [crew.vesselName]
        ),
        queryRows<PayloadRow>(
          "SELECT payload_json FROM voyage_schedules WHERE vessel_name = ? ORDER BY id DESC LIMIT 10",
          [crew.vesselName]
        ),
        queryRows<PayloadRow>(
          "SELECT payload_json FROM catch_report_records WHERE vessel_name = ? ORDER BY id DESC LIMIT 15",
          [crew.vesselName]
        ),
        queryRows<PayloadRow>(
          "SELECT payload_json FROM fuel_requests WHERE vessel_name = ? ORDER BY updated_at DESC LIMIT 15",
          [crew.vesselName]
        ),
        queryRows<PayloadRow>(
          "SELECT payload_json FROM sos_incidents WHERE vessel_name = ? ORDER BY id DESC LIMIT 10",
          [crew.vesselName]
        ),
      ]);

    return NextResponse.json({
      ok: true,
      syncedAt: formatTimeLabel(),
      user: {
        id: crew.accountCode,
        initials: crew.initials,
        name: crew.fullName,
        role: crew.role,
        vesselName: crew.vesselName,
        passwordChanged: crew.passwordChanged,
        voyagesCompleted: crew.voyagesCompleted,
      },
      buoys: buoyRows.map((r) => parseJson(r.payload_json)),
      permits: permitRows.map((r) => parseJson(r.payload_json)),
      schedules: scheduleRows.map((r) => parseJson(r.payload_json)),
      catchReports: catchRows.map((r) => parseJson(r.payload_json)),
      fuelRequests: fuelRows.map((r) => parseJson(r.payload_json)),
      sosIncidents: sosRows.map((r) => parseJson(r.payload_json)),
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Gagal mengambil data sinkronisasi mobile." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const crew = await getAuthenticatedCrew(request);
  if (!crew) {
    return NextResponse.json(
      { ok: false, error: "Sesi mobile tidak valid. Silakan login kembali." },
      { status: 401 }
    );
  }

  try {
    const body = await readJsonObject(request, { maxBytes: 64 * 1024 });
    const action = requireEnum(
      body.action,
      [
        "sos",
        "permit_submit",
        "catch_report_submit",
        "fuel_refill",
        "schedule_confirm",
      ] as const,
      "Aksi sinkronisasi"
    );

    const hhmm = formatTimeLabel();

    switch (action) {
      case "sos": {
        const id = requireSafeId(body.id ?? `INS-M${Date.now() % 100000}`, "ID SOS");
        const emergencyType = sanitizeText(body.emergencyType, 80, "Darurat laut") || "Darurat laut";
        const coordinates = sanitizeText(body.coordinates, 60, "7°49'S 109°02'E") || "7°49'S 109°02'E";
        const payload = {
          id,
          shipName: crew.vesselName,
          shipCode: "KM",
          skipper: crew.fullName,
          skipperCode: crew.accountCode,
          skipperPhone: crew.contact,
          crew: crew.crewCountOnShip,
          gtNumber: "GT-25-0883",
          type: "SOS",
          timeText: `Hari ini · ${hhmm}`,
          sinceText: `Sejak ${hhmm}`,
          elapsedSeconds: 5,
          location: "Selatan Cilacap",
          coordinates,
          receivedVia: "MA-02 · Aplikasi Mobile",
          buoyShort: "MA-02",
          speed: "0,4 knot",
          wave: "1,2 m",
          waveDanger: false,
          wind: "14 km/j",
          distanceKm: 38,
          responseTime: "-",
          status: "Aktif",
          focusShipId: crew.vesselName,
          currentStep: 1,
          stepLabels: ["Diterima", "Dikonfirmasi", "Bantuan", "Selesai"],
          stepSubtitles: [`${hhmm} · mobile`, "Menunggu admin", "-", "-"],
          nextStepHint: `Sinyal SOS dikirim oleh ${crew.role} ${crew.fullName} (${emergencyType}).`,
          logs: [
            {
              time: hhmm,
              title: "SOS dikirim dari Aplikasi Mobile",
              detail: `${emergencyType} · ${coordinates}`,
              highlight: true,
            },
          ],
        };
        await execSql(
          `INSERT INTO sos_incidents (id, vessel_name, incident_type, status, payload_json)
           VALUES (?, ?, 'SOS', 'Aktif', ?)
           ON DUPLICATE KEY UPDATE status = 'Aktif', payload_json = VALUES(payload_json)`,
          [id, crew.vesselName, JSON.stringify(payload)]
        );
        await recordActivity(
          crew.fullName,
          `SOS dikirim dari mobile (${crew.vesselName} · ${emergencyType})`,
          "SOS"
        );
        return NextResponse.json({ ok: true, id, status: "Aktif" });
      }

      case "permit_submit": {
        if (crew.role !== "Nahkoda") {
          return NextResponse.json(
            { ok: false, error: "Hanya Nahkoda yang dapat mengajukan izin berlayar." },
            { status: 403 }
          );
        }
        const id = requireSafeId(body.id ?? "IZN-2026-1226-018", "ID izin");
        // Crew/skipper can ONLY submit as 'Menunggu'; approval is admin-only.
        const payload = {
          id,
          scheduleId: sanitizeText(body.scheduleId, 40, "JDW-2612") || "JDW-2612",
          shipName: crew.vesselName,
          gtNumber: "GT-25-0883",
          pier: "Dermaga PPS Cilacap",
          skipperInitials: crew.initials,
          skipperName: crew.fullName,
          skipperCode: crew.accountCode,
          submittedLabel: `Hari ini · ${hhmm}`,
          submittedTimeOnly: hhmm,
          countdownNote: "Diajukan dari mobile",
          departLabel: sanitizeText(body.departLabel, 80, "Sabtu, 5 Des · 05.30"),
          departTimeOnly: "05.30",
          returnLabel: "Kamis, 10 Des",
          zoneLabel: "Zona A · Selatan Cilacap",
          zoneKey: "Zona A",
          routeSummary: "PPS Cilacap -> Zona Tangkap A",
          decisionLabel: "Menunggu",
          status: "Menunggu",
          passedReqs: 6,
          totalReqs: 6,
          summaryNote: `Pengajuan ulang / ceklis dikirim Nahkoda ${crew.fullName}.`,
          qrCode: "SPB-2026-089",
          approvedAtText: "-",
          requirements: [],
          crew: [],
        };
        await execSql(
          `INSERT INTO permit_records (id, vessel_name, status, payload_json)
           VALUES (?, ?, 'Menunggu', ?)
           ON DUPLICATE KEY UPDATE status = 'Menunggu', payload_json = VALUES(payload_json)`,
          [id, crew.vesselName, JSON.stringify(payload)]
        );
        await recordActivity(
          crew.fullName,
          `Mengajukan izin berlayar ${id} (${crew.vesselName})`,
          "Izin"
        );
        return NextResponse.json({ ok: true, id, status: "Menunggu" });
      }

      case "catch_report_submit": {
        if (crew.role !== "Nahkoda") {
          return NextResponse.json(
            { ok: false, error: "Hanya Nahkoda yang dapat mengesahkan laporan tangkapan." },
            { status: 403 }
          );
        }
        const id = requireSafeId(body.id ?? `LTK-M${Date.now() % 10000}`, "ID laporan");
        const totalKg = requireFiniteNumber(body.totalKg, "Total berat ikan (kg)", 1, 500_000);
        const tanksCount = requireFiniteNumber(body.tanksCount ?? 3, "Jumlah tangki", 1, 20);
        // Locked to 'Perlu verifikasi' so crew cannot self-verify tax/report status.
        const payload = {
          id,
          scheduleId: "JDW-2612",
          shipName: crew.vesselName,
          skipperInitials: crew.initials,
          skipperShort: crew.fullName.split(" ")[0],
          skipperFull: crew.fullName,
          skipperCode: crew.accountCode,
          zoneLabel: "Zona A · Selatan Cilacap",
          voyageRange: "5 Des 2026",
          returnedLabel: "Hari ini",
          sentAtLabel: `Hari ini · ${hhmm}`,
          pinApprovedLabel: "Disahkan PIN Nahkoda",
          tanksCount,
          dominantSpecies: sanitizeText(body.dominantSpecies, 60, "Tongkol") || "Tongkol",
          dominantColor: "#1463FF",
          totalKg,
          aiAccuracy: 94,
          estimatedValue: totalKg * 29000,
          status: "Perlu verifikasi",
          tanks: [],
          speciesRecap: [],
          fuelCilacap: 1200,
          fuelOtherPort: 200,
          operationalModal: 30695000,
        };
        await execSql(
          `INSERT INTO catch_report_records (id, vessel_name, status, total_kg, payload_json)
           VALUES (?, ?, 'Perlu verifikasi', ?, ?)
           ON DUPLICATE KEY UPDATE status = 'Perlu verifikasi', total_kg = VALUES(total_kg), payload_json = VALUES(payload_json)`,
          [id, crew.vesselName, totalKg, JSON.stringify(payload)]
        );
        await recordActivity(
          crew.fullName,
          `Mengirim laporan tangkapan ${id} (${totalKg} kg)`,
          "Laporan"
        );
        return NextResponse.json({ ok: true, id, status: "Perlu verifikasi" });
      }

      case "fuel_refill": {
        const id = requireSafeId(body.id ?? `BBM-M${Date.now() % 10000}`, "ID BBM");
        const station = requireText(body.station, "Nama SPBN / pelabuhan", 2, 160);
        const volumeL = requireFiniteNumber(body.volumeL, "Volume BBM (liter)", 1, 50_000);
        const amountRp = requireFiniteNumber(body.amountRp, "Nominal BBM (Rp)", 1_000, 500_000_000);
        const pricePerL = Math.min(200_000, Math.max(500, Math.round(amountRp / volumeL)));
        const payload = {
          id,
          vesselCode: "KPL-014",
          vesselName: crew.vesselName,
          skipperName: crew.fullName,
          dateTime: `Hari ini · ${hhmm}`,
          station,
          stationType: "Pelabuhan luar",
          reason: "Pengisian BBM luar pelabuhan (Mobile)",
          reasonSub: `Dilaporkan ${crew.role} ${crew.fullName}`,
          reasonCategory: "Pelabuhan luar",
          volumeL,
          pricePerL,
          proofSummary: "Nota & struk terlampir",
          hasNota: true,
          hasMeter: true,
          hasPhoto: true,
          status: "Menunggu verifikasi",
          accountLabel: "Operasional Armada",
          methodLabel: "Reimburse transfer",
          taskPct: 100,
          taskLabel: "Tercatat dari mobile",
          zoneLabel: "Pelabuhan luar",
          reimburseStage: 1,
          reimburseStageLabel: "Diajukan",
          disburseEstimate: "Menunggu verifikasi",
          checklist: [],
          showInOverview: true,
        };
        await execSql(
          `INSERT INTO fuel_requests (id, vessel_name, status, station, volume_l, price_per_l, payload_json)
           VALUES (?, ?, 'Menunggu verifikasi', ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE status = 'Menunggu verifikasi', station = VALUES(station), volume_l = VALUES(volume_l), price_per_l = VALUES(price_per_l), payload_json = VALUES(payload_json)`,
          [id, crew.vesselName, station, volumeL, pricePerL, JSON.stringify(payload)]
        );
        await recordActivity(
          crew.fullName,
          `Mencatat isi BBM ${volumeL} L di ${station} (${crew.vesselName})`,
          "BBM"
        );
        return NextResponse.json({ ok: true, id, status: "Menunggu verifikasi" });
      }

      case "schedule_confirm": {
        const scheduleId = requireSafeId(body.scheduleId ?? "JDW-2612", "ID jadwal");
        await recordActivity(
          crew.fullName,
          `Mengonfirmasi jadwal ${scheduleId} (${crew.vesselName})`,
          "Pelayaran"
        );
        return NextResponse.json({ ok: true, scheduleId, confirmed: true });
      }
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return NextResponse.json(
      { ok: false, error: "Gagal memproses sinkronisasi mobile." },
      { status: 500 }
    );
  }
}
