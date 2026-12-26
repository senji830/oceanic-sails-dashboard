import { connection, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { execSql, queryRows, recordActivity } from "@/lib/db";
import {
  assertPlainObject,
  assertSafeImageUrl,
  readJsonObject,
  requireEnum,
  requireFiniteNumber,
  requireSafeId,
  requireText,
  sanitizeText,
  ValidationError,
  validationErrorResponse,
} from "@/lib/security";
import { INITIAL_VESSELS, type VesselRecord } from "@/components/vessel-data";
import { INITIAL_BUOYS, type BuoyRecord } from "@/components/buoy-data";
import {
  INITIAL_FUEL_RECORDS,
  INITIAL_REIMBURSE_RECAP,
  type FuelRecord,
  type ReimburseRecapRow,
} from "@/components/fuel-data";
import { INITIAL_PERMITS, type PermitRecord } from "@/components/permit-data";
import {
  INITIAL_CATCH_REPORTS,
  type CatchReportRecord,
} from "@/components/catch-report-data";
import {
  INITIAL_SCHEDULES,
  type ScheduleItem,
} from "@/components/schedule-data";
import { INITIAL_INCIDENTS, type IncidentRecord } from "@/components/sos-data";
import type { CustomExpenseEntry } from "@/components/capital-data";
import {
  DOCKED_SHIPS,
  MAP_BUOYS,
  SAILING_SHIPS,
} from "@/components/live-maps-data";

interface PayloadRow extends RowDataPacket {
  payload_json: unknown;
}

interface ExpenseRow extends RowDataPacket {
  id: string;
  category: string;
  title: string;
  amount_rp: number;
  note: string;
  date_label: string;
}

const COUNT_SQL_BY_TABLE = {
  master_vessels: "SELECT COUNT(*) AS cnt FROM master_vessels",
  master_buoys: "SELECT COUNT(*) AS cnt FROM master_buoys",
  fuel_requests: "SELECT COUNT(*) AS cnt FROM fuel_requests",
  fuel_reimburse_recap: "SELECT COUNT(*) AS cnt FROM fuel_reimburse_recap",
  permit_records: "SELECT COUNT(*) AS cnt FROM permit_records",
  catch_report_records: "SELECT COUNT(*) AS cnt FROM catch_report_records",
  voyage_schedules: "SELECT COUNT(*) AS cnt FROM voyage_schedules",
  sos_incidents: "SELECT COUNT(*) AS cnt FROM sos_incidents",
} as const;

type CountableTable = keyof typeof COUNT_SQL_BY_TABLE;

const DELETE_SQL_BY_MODULE: Record<string, string> = {
  vessels: "DELETE FROM master_vessels WHERE id = ?",
  buoys: "DELETE FROM master_buoys WHERE id = ?",
  fuel: "DELETE FROM fuel_requests WHERE id = ?",
  permits: "DELETE FROM permit_records WHERE id = ?",
  "catch-reports": "DELETE FROM catch_report_records WHERE id = ?",
  schedules: "DELETE FROM voyage_schedules WHERE id = ?",
  sos: "DELETE FROM sos_incidents WHERE id = ?",
  capital: "DELETE FROM capital_expenses WHERE id = ?",
};

const ALLOWED_MODULES = new Set([
  "vessels",
  "buoys",
  "fuel",
  "permits",
  "catch-reports",
  "schedules",
  "sos",
  "capital",
  "live-maps",
  "analytics",
]);

function parseJson<T>(raw: unknown): T {
  if (typeof raw === "string") {
    return JSON.parse(raw) as T;
  }
  return raw as T;
}

async function getCount(table: CountableTable): Promise<number> {
  const rows = await queryRows<RowDataPacket>(COUNT_SQL_BY_TABLE[table]);
  return Number(rows[0]?.cnt ?? 0);
}

async function ensureVesselsSeeded() {
  if ((await getCount("master_vessels")) > 0) return;
  for (const v of INITIAL_VESSELS) {
    await execSql(
      `INSERT IGNORE INTO master_vessels (id, name, status, payload_json) VALUES (?, ?, ?, ?)`,
      [v.id, v.name, v.status, JSON.stringify(v)]
    );
  }
}

async function ensureBuoysSeeded() {
  if ((await getCount("master_buoys")) > 0) return;
  for (const b of INITIAL_BUOYS) {
    await execSql(
      `INSERT IGNORE INTO master_buoys (id, name, status, zone, payload_json) VALUES (?, ?, ?, ?, ?)`,
      [b.id, b.location, b.status, b.zone, JSON.stringify(b)]
    );
  }
}

async function ensureFuelSeeded() {
  if ((await getCount("fuel_requests")) === 0) {
    for (const r of INITIAL_FUEL_RECORDS) {
      await execSql(
        `INSERT IGNORE INTO fuel_requests (id, vessel_name, status, station, volume_l, price_per_l, payload_json)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [r.id, r.vesselName, r.status, r.station, r.volumeL, r.pricePerL, JSON.stringify(r)]
      );
    }
  }
  if ((await getCount("fuel_reimburse_recap")) === 0) {
    for (const row of INITIAL_REIMBURSE_RECAP) {
      await execSql(
        `INSERT IGNORE INTO fuel_reimburse_recap (vessel_name, payload_json) VALUES (?, ?)`,
        [row.vesselName, JSON.stringify(row)]
      );
    }
  }
}

async function ensurePermitsSeeded() {
  if ((await getCount("permit_records")) > 0) return;
  for (const p of INITIAL_PERMITS) {
    await execSql(
      `INSERT IGNORE INTO permit_records (id, vessel_name, status, payload_json) VALUES (?, ?, ?, ?)`,
      [p.id, p.shipName, p.status, JSON.stringify(p)]
    );
  }
}

async function ensureCatchReportsSeeded() {
  if ((await getCount("catch_report_records")) > 0) return;
  for (const c of INITIAL_CATCH_REPORTS) {
    await execSql(
      `INSERT IGNORE INTO catch_report_records (id, vessel_name, status, total_kg, payload_json) VALUES (?, ?, ?, ?, ?)`,
      [c.id, c.shipName, c.status, c.totalKg, JSON.stringify(c)]
    );
  }
}

async function ensureSchedulesSeeded() {
  if ((await getCount("voyage_schedules")) > 0) return;
  for (const s of INITIAL_SCHEDULES) {
    await execSql(
      `INSERT IGNORE INTO voyage_schedules (id, vessel_name, status, depart_date, payload_json) VALUES (?, ?, ?, ?, ?)`,
      [s.id, s.shipName, s.status, s.departLabel, JSON.stringify(s)]
    );
  }
}

async function ensureSosSeeded() {
  if ((await getCount("sos_incidents")) > 0) return;
  for (const i of INITIAL_INCIDENTS) {
    await execSql(
      `INSERT IGNORE INTO sos_incidents (id, vessel_name, incident_type, status, payload_json) VALUES (?, ?, ?, ?, ?)`,
      [i.id, i.shipName, i.type, i.status, JSON.stringify(i)]
    );
  }
}

async function ensureLiveMapsSeeded() {
  const rows = await queryRows<PayloadRow>(
    `SELECT payload_json FROM module_state_store WHERE module_key = 'live-maps' LIMIT 1`
  );
  if (rows.length > 0) return;
  await execSql(
    `INSERT IGNORE INTO module_state_store (module_key, payload_json, updated_by) VALUES ('live-maps', ?, 'Sistem')`,
    [
      JSON.stringify({
        sailingShips: SAILING_SHIPS,
        dockedShips: DOCKED_SHIPS,
        mapBuoys: MAP_BUOYS,
      }),
    ]
  );
}

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/modules/[module]">
) {
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();

  const { module: mod } = await ctx.params;

  try {
    switch (mod) {
      case "vessels": {
        await ensureVesselsSeeded();
        const rows = await queryRows<PayloadRow>(
          `SELECT payload_json FROM master_vessels ORDER BY id ASC`
        );
        return NextResponse.json({
          ok: true,
          items: rows.map((r) => parseJson<VesselRecord>(r.payload_json)),
        });
      }
      case "buoys": {
        await ensureBuoysSeeded();
        const rows = await queryRows<PayloadRow>(
          `SELECT payload_json FROM master_buoys ORDER BY id ASC`
        );
        return NextResponse.json({
          ok: true,
          items: rows.map((r) => parseJson<BuoyRecord>(r.payload_json)),
        });
      }
      case "fuel": {
        await ensureFuelSeeded();
        const [reqRows, recapRows] = await Promise.all([
          queryRows<PayloadRow>(`SELECT payload_json FROM fuel_requests ORDER BY updated_at DESC, id DESC`),
          queryRows<PayloadRow>(`SELECT payload_json FROM fuel_reimburse_recap ORDER BY vessel_name ASC`),
        ]);
        return NextResponse.json({
          ok: true,
          records: reqRows.map((r) => parseJson<FuelRecord>(r.payload_json)),
          recap: recapRows.map((r) => parseJson<ReimburseRecapRow>(r.payload_json)),
        });
      }
      case "permits": {
        await ensurePermitsSeeded();
        const rows = await queryRows<PayloadRow>(
          `SELECT payload_json FROM permit_records ORDER BY id DESC`
        );
        return NextResponse.json({
          ok: true,
          items: rows.map((r) => parseJson<PermitRecord>(r.payload_json)),
        });
      }
      case "catch-reports": {
        await ensureCatchReportsSeeded();
        const rows = await queryRows<PayloadRow>(
          `SELECT payload_json FROM catch_report_records ORDER BY id DESC`
        );
        return NextResponse.json({
          ok: true,
          items: rows.map((r) => parseJson<CatchReportRecord>(r.payload_json)),
        });
      }
      case "schedules": {
        await ensureSchedulesSeeded();
        const rows = await queryRows<PayloadRow>(
          `SELECT payload_json FROM voyage_schedules ORDER BY id DESC`
        );
        return NextResponse.json({
          ok: true,
          items: rows.map((r) => parseJson<ScheduleItem>(r.payload_json)),
        });
      }
      case "sos": {
        await ensureSosSeeded();
        const rows = await queryRows<PayloadRow>(
          `SELECT payload_json FROM sos_incidents ORDER BY id DESC`
        );
        return NextResponse.json({
          ok: true,
          items: rows.map((r) => parseJson<IncidentRecord>(r.payload_json)),
        });
      }
      case "capital": {
        const rows = await queryRows<ExpenseRow>(
          `SELECT id, category, title, amount_rp, note, date_label
           FROM capital_expenses
           ORDER BY created_at DESC`
        );
        const items: CustomExpenseEntry[] = rows.map((r) => ({
          id: r.id,
          category: r.category as CustomExpenseEntry["category"],
          title: r.title,
          amountRp: Number(r.amount_rp),
          note: r.note,
          dateLabel: r.date_label,
        }));
        return NextResponse.json({ ok: true, items });
      }
      case "live-maps": {
        await ensureLiveMapsSeeded();
        const rows = await queryRows<PayloadRow>(
          `SELECT payload_json FROM module_state_store WHERE module_key = 'live-maps' LIMIT 1`
        );
        return NextResponse.json({
          ok: true,
          state: rows.length > 0 ? parseJson(rows[0].payload_json) : null,
        });
      }
      case "analytics": {
        const rows = await queryRows<PayloadRow>(
          `SELECT payload_json FROM module_state_store WHERE module_key = 'analytics' LIMIT 1`
        );
        return NextResponse.json({
          ok: true,
          state: rows.length > 0 ? parseJson(rows[0].payload_json) : null,
        });
      }
      default:
        return NextResponse.json(
          { ok: false, error: "Modul tidak dikenal." },
          { status: 404 }
        );
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Gagal membaca data modul dari database." },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  ctx: RouteContext<"/api/modules/[module]">
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();

  const { module: mod } = await ctx.params;
  if (!ALLOWED_MODULES.has(mod)) {
    return NextResponse.json(
      { ok: false, error: "Modul tidak dikenal." },
      { status: 404 }
    );
  }

  try {
    const body = await readJsonObject(request, {
      allowMediaPayload: mod === "vessels",
    });

    switch (mod) {
      case "vessels": {
        const raw = assertPlainObject(body.item, "Data kapal");
        const id = requireSafeId(raw.id, "ID kapal");
        const name = requireText(raw.name, "Nama kapal", 1, 120);
        const status = requireText(raw.status, "Status kapal", 1, 60);
        const safePhotoUrl = assertSafeImageUrl(raw.photoUrl, "Foto kapal");
        const item = {
          ...raw,
          id,
          name,
          status,
          photoUrl: safePhotoUrl,
        };
        await execSql(
          `INSERT INTO master_vessels (id, name, status, payload_json)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE name = VALUES(name), status = VALUES(status), payload_json = VALUES(payload_json)`,
          [id, name, status, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Menyimpan data kapal ${name} (${id})`, "Kapal");
        return NextResponse.json({ ok: true, id });
      }
      case "buoys": {
        const raw = assertPlainObject(body.item, "Data mercusuar");
        const id = requireSafeId(raw.id, "ID mercusuar");
        const location = requireText(raw.location, "Lokasi mercusuar", 1, 120);
        const status = requireText(raw.status, "Status mercusuar", 1, 60);
        const zone = requireText(raw.zone, "Zona mercusuar", 1, 120);
        const item = { ...raw, id, location, status, zone };
        await execSql(
          `INSERT INTO master_buoys (id, name, status, zone, payload_json)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE name = VALUES(name), status = VALUES(status), zone = VALUES(zone), payload_json = VALUES(payload_json)`,
          [id, location, status, zone, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Menyimpan data mercusuar ${id} (${location})`, "Mercusuar");
        return NextResponse.json({ ok: true, id });
      }
      case "fuel": {
        if (body.record === undefined && body.recap === undefined) {
          throw new ValidationError("Data pengajuan atau rekap BBM wajib diisi.");
        }
        if (body.record !== undefined) {
          const rec = assertPlainObject(body.record, "Data pengajuan BBM");
          const id = requireSafeId(rec.id, "ID pengajuan BBM");
          const vesselName = requireText(rec.vesselName, "Nama kapal", 1, 120);
          const status = requireText(rec.status, "Status pengajuan BBM", 1, 60);
          const station = requireText(rec.station, "SPBN", 1, 160);
          const volumeL = requireFiniteNumber(rec.volumeL, "Volume BBM", 1, 100_000);
          const pricePerL = requireFiniteNumber(rec.pricePerL, "Harga BBM per liter", 500, 200_000);
          const safeRec = { ...rec, id, vesselName, status, station, volumeL, pricePerL };
          await execSql(
            `INSERT INTO fuel_requests (id, vessel_name, status, station, volume_l, price_per_l, payload_json)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), status = VALUES(status), station = VALUES(station), volume_l = VALUES(volume_l), price_per_l = VALUES(price_per_l), payload_json = VALUES(payload_json)`,
            [
              id,
              vesselName,
              status,
              station,
              volumeL,
              pricePerL,
              JSON.stringify(safeRec),
            ]
          );
          await recordActivity(admin.fullName, `Memperbarui pengajuan BBM ${id} (${status})`, "BBM");
        }
        if (body.recap !== undefined) {
          const recap = assertPlainObject(body.recap, "Rekap reimburse BBM");
          const vesselName = requireText(recap.vesselName, "Nama kapal", 1, 120);
          const safeRecap = { ...recap, vesselName };
          await execSql(
            `INSERT INTO fuel_reimburse_recap (vessel_name, payload_json)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE payload_json = VALUES(payload_json)`,
            [vesselName, JSON.stringify(safeRecap)]
          );
        }
        return NextResponse.json({ ok: true });
      }
      case "permits": {
        const raw = assertPlainObject(body.item, "Data izin berlayar");
        const id = requireSafeId(raw.id, "ID izin berlayar");
        const shipName = requireText(raw.shipName, "Nama kapal", 1, 120);
        const status = requireEnum(
          raw.status,
          ["Menunggu", "Disetujui", "Ditolak"] as const,
          "Status izin berlayar"
        );
        const item = { ...raw, id, shipName, status };
        await execSql(
          `INSERT INTO permit_records (id, vessel_name, status, payload_json)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), status = VALUES(status), payload_json = VALUES(payload_json)`,
          [id, shipName, status, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Memperbarui izin berlayar ${id} (${status})`, "Izin");
        return NextResponse.json({ ok: true, id });
      }
      case "catch-reports": {
        const raw = assertPlainObject(body.item, "Data laporan tangkapan");
        const id = requireSafeId(raw.id, "ID laporan tangkapan");
        const shipName = requireText(raw.shipName, "Nama kapal", 1, 120);
        const status = requireText(raw.status, "Status laporan tangkapan", 1, 60);
        const totalKg = requireFiniteNumber(raw.totalKg, "Total tangkapan (kg)", 0, 1_000_000);
        const item = { ...raw, id, shipName, status, totalKg };
        await execSql(
          `INSERT INTO catch_report_records (id, vessel_name, status, total_kg, payload_json)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), status = VALUES(status), total_kg = VALUES(total_kg), payload_json = VALUES(payload_json)`,
          [id, shipName, status, totalKg, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Memperbarui laporan tangkapan ${id} (${status})`, "Laporan");
        return NextResponse.json({ ok: true, id });
      }
      case "schedules": {
        const raw = assertPlainObject(body.item, "Data jadwal pelayaran");
        const id = requireSafeId(raw.id, "ID jadwal pelayaran");
        const shipName = requireText(raw.shipName, "Nama kapal", 1, 120);
        const status = requireText(raw.status, "Status jadwal pelayaran", 1, 60);
        const departLabel = requireText(raw.departLabel, "Tanggal keberangkatan", 1, 80);
        const item = { ...raw, id, shipName, status, departLabel };
        await execSql(
          `INSERT INTO voyage_schedules (id, vessel_name, status, depart_date, payload_json)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), status = VALUES(status), depart_date = VALUES(depart_date), payload_json = VALUES(payload_json)`,
          [id, shipName, status, departLabel, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Menyimpan jadwal pelayaran ${id} (${shipName})`, "Pelayaran");
        return NextResponse.json({ ok: true, id });
      }
      case "sos": {
        const raw = assertPlainObject(body.item, "Data insiden SOS");
        const id = requireSafeId(raw.id, "ID insiden");
        const shipName = requireText(raw.shipName, "Nama kapal", 1, 120);
        const type = requireText(raw.type, "Jenis insiden", 1, 120);
        const status = requireText(raw.status, "Status insiden", 1, 60);
        const item = { ...raw, id, shipName, type, status };
        await execSql(
          `INSERT INTO sos_incidents (id, vessel_name, incident_type, status, payload_json)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), incident_type = VALUES(incident_type), status = VALUES(status), payload_json = VALUES(payload_json)`,
          [id, shipName, type, status, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Memperbarui insiden ${id} (${status})`, "SOS");
        return NextResponse.json({ ok: true, id });
      }
      case "capital": {
        const raw = assertPlainObject(body.item, "Data pengeluaran");
        const id = requireSafeId(raw.id, "ID pengeluaran");
        const category = requireEnum(
          raw.category,
          ["kapal", "gaji", "bbm", "perawatan", "pelayaran", "pajak"] as const,
          "Kategori pengeluaran"
        );
        const title = requireText(raw.title, "Judul pengeluaran", 1, 160);
        const amountRp = requireFiniteNumber(
          raw.amountRp,
          "Nominal pengeluaran",
          1,
          100_000_000_000
        );
        const note = sanitizeText(raw.note, 500);
        const dateLabel = sanitizeText(raw.dateLabel, 80, "Hari ini") || "Hari ini";
        await execSql(
          `INSERT INTO capital_expenses (id, category, title, amount_rp, note, date_label)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE category = VALUES(category), title = VALUES(title), amount_rp = VALUES(amount_rp), note = VALUES(note), date_label = VALUES(date_label)`,
          [id, category, title, amountRp, note, dateLabel]
        );
        await recordActivity(admin.fullName, `Mencatat pengeluaran ${title} (${id})`, "Keuangan");
        return NextResponse.json({ ok: true, id });
      }
      case "live-maps":
      case "analytics": {
        const state = assertPlainObject(body.state, "State modul");
        await execSql(
          `INSERT INTO module_state_store (module_key, payload_json, updated_by)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE payload_json = VALUES(payload_json), updated_by = VALUES(updated_by)`,
          [mod, JSON.stringify(state), admin.fullName]
        );
        return NextResponse.json({ ok: true });
      }
      default:
        return NextResponse.json(
          { ok: false, error: "Modul tidak dikenal." },
          { status: 404 }
        );
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return NextResponse.json(
      { ok: false, error: "Gagal menyimpan data modul ke database." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  ctx: RouteContext<"/api/modules/[module]">
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();

  try {
    const { module: mod } = await ctx.params;
    const deleteSql = DELETE_SQL_BY_MODULE[mod];
    if (!deleteSql) {
      return NextResponse.json(
        { ok: false, error: "Penghapusan tidak didukung untuk modul ini." },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = requireSafeId(searchParams.get("id"), "ID");

    await execSql(deleteSql, [id]);
    await recordActivity(admin.fullName, `Menghapus data ${mod} (${id})`, "Sistem");
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return NextResponse.json(
      { ok: false, error: "Gagal menghapus data dari database." },
      { status: 500 }
    );
  }
}
