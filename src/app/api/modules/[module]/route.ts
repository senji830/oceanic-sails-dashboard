import { connection, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { execSql, queryRows, recordActivity } from "@/lib/db";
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

function parseJson<T>(raw: unknown): T {
  if (typeof raw === "string") {
    return JSON.parse(raw) as T;
  }
  return raw as T;
}

async function getCount(table: string): Promise<number> {
  const rows = await queryRows<RowDataPacket>(`SELECT COUNT(*) AS cnt FROM ${table}`);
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
          { ok: false, error: `Modul '${mod}' tidak dikenal.` },
          { status: 404 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Gagal membaca database." },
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

  try {
    const body = (await request.json()) as Record<string, unknown>;

    switch (mod) {
      case "vessels": {
        const item = body.item as VesselRecord;
        await execSql(
          `INSERT INTO master_vessels (id, name, status, payload_json)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE name = VALUES(name), status = VALUES(status), payload_json = VALUES(payload_json)`,
          [item.id, item.name, item.status, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Menyimpan data kapal ${item.name} (${item.id})`, "Kapal");
        return NextResponse.json({ ok: true, id: item.id });
      }
      case "buoys": {
        const item = body.item as BuoyRecord;
        await execSql(
          `INSERT INTO master_buoys (id, name, status, zone, payload_json)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE name = VALUES(name), status = VALUES(status), zone = VALUES(zone), payload_json = VALUES(payload_json)`,
          [item.id, item.location, item.status, item.zone, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Menyimpan data mercusuar ${item.id} (${item.location})`, "Mercusuar");
        return NextResponse.json({ ok: true, id: item.id });
      }
      case "fuel": {
        const record = body.record as FuelRecord | undefined;
        const recap = body.recap as ReimburseRecapRow | undefined;
        if (record) {
          await execSql(
            `INSERT INTO fuel_requests (id, vessel_name, status, station, volume_l, price_per_l, payload_json)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), status = VALUES(status), station = VALUES(station), volume_l = VALUES(volume_l), price_per_l = VALUES(price_per_l), payload_json = VALUES(payload_json)`,
            [
              record.id,
              record.vesselName,
              record.status,
              record.station,
              record.volumeL,
              record.pricePerL,
              JSON.stringify(record),
            ]
          );
          await recordActivity(admin.fullName, `Memperbarui pengajuan BBM ${record.id} (${record.status})`, "BBM");
        }
        if (recap) {
          await execSql(
            `INSERT INTO fuel_reimburse_recap (vessel_name, payload_json)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE payload_json = VALUES(payload_json)`,
            [recap.vesselName, JSON.stringify(recap)]
          );
        }
        return NextResponse.json({ ok: true });
      }
      case "permits": {
        const item = body.item as PermitRecord;
        await execSql(
          `INSERT INTO permit_records (id, vessel_name, status, payload_json)
           VALUES (?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), status = VALUES(status), payload_json = VALUES(payload_json)`,
          [item.id, item.shipName, item.status, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Memperbarui izin berlayar ${item.id} (${item.status})`, "Izin");
        return NextResponse.json({ ok: true, id: item.id });
      }
      case "catch-reports": {
        const item = body.item as CatchReportRecord;
        await execSql(
          `INSERT INTO catch_report_records (id, vessel_name, status, total_kg, payload_json)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), status = VALUES(status), total_kg = VALUES(total_kg), payload_json = VALUES(payload_json)`,
          [item.id, item.shipName, item.status, item.totalKg, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Memperbarui laporan tangkapan ${item.id} (${item.status})`, "Laporan");
        return NextResponse.json({ ok: true, id: item.id });
      }
      case "schedules": {
        const item = body.item as ScheduleItem;
        await execSql(
          `INSERT INTO voyage_schedules (id, vessel_name, status, depart_date, payload_json)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), status = VALUES(status), depart_date = VALUES(depart_date), payload_json = VALUES(payload_json)`,
          [item.id, item.shipName, item.status, item.departLabel, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Menyimpan jadwal pelayaran ${item.id} (${item.shipName})`, "Pelayaran");
        return NextResponse.json({ ok: true, id: item.id });
      }
      case "sos": {
        const item = body.item as IncidentRecord;
        await execSql(
          `INSERT INTO sos_incidents (id, vessel_name, incident_type, status, payload_json)
           VALUES (?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE vessel_name = VALUES(vessel_name), incident_type = VALUES(incident_type), status = VALUES(status), payload_json = VALUES(payload_json)`,
          [item.id, item.shipName, item.type, item.status, JSON.stringify(item)]
        );
        await recordActivity(admin.fullName, `Memperbarui insiden ${item.id} (${item.status})`, "SOS");
        return NextResponse.json({ ok: true, id: item.id });
      }
      case "capital": {
        const item = body.item as CustomExpenseEntry;
        await execSql(
          `INSERT INTO capital_expenses (id, category, title, amount_rp, note, date_label)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE category = VALUES(category), title = VALUES(title), amount_rp = VALUES(amount_rp), note = VALUES(note), date_label = VALUES(date_label)`,
          [item.id, item.category, item.title, item.amountRp, item.note, item.dateLabel]
        );
        await recordActivity(admin.fullName, `Mencatat pengeluaran ${item.title} (${item.id})`, "Keuangan");
        return NextResponse.json({ ok: true, id: item.id });
      }
      case "live-maps":
      case "analytics": {
        await execSql(
          `INSERT INTO module_state_store (module_key, payload_json, updated_by)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE payload_json = VALUES(payload_json), updated_by = VALUES(updated_by)`,
          [mod, JSON.stringify(body.state ?? {}), admin.fullName]
        );
        return NextResponse.json({ ok: true });
      }
      default:
        return NextResponse.json(
          { ok: false, error: `Modul '${mod}' tidak dikenal.` },
          { status: 404 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Gagal menyimpan ke database." },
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

  const { module: mod } = await ctx.params;
  const { searchParams } = new URL(request.url);
  const id = (searchParams.get("id") ?? "").trim();
  if (!id) {
    return NextResponse.json(
      { ok: false, error: "Parameter id wajib diisi." },
      { status: 400 }
    );
  }

  const tableMap: Record<string, string> = {
    vessels: "master_vessels",
    buoys: "master_buoys",
    fuel: "fuel_requests",
    permits: "permit_records",
    "catch-reports": "catch_report_records",
    schedules: "voyage_schedules",
    sos: "sos_incidents",
    capital: "capital_expenses",
  };

  const table = tableMap[mod];
  if (!table) {
    return NextResponse.json(
      { ok: false, error: `Penghapusan tidak didukung untuk modul '${mod}'.` },
      { status: 400 }
    );
  }

  await execSql(`DELETE FROM ${table} WHERE id = ?`, [id]);
  await recordActivity(admin.fullName, `Menghapus data ${mod} (${id})`, "Sistem");
  return NextResponse.json({ ok: true, id });
}
