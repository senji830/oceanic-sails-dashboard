import { connection } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { execSql, queryRows, recordActivity } from "@/lib/db";
import {
  readJsonObject,
  requireEnum,
  requirePositiveInt,
  sanitizeText,
  ValidationError,
  validationErrorResponse,
} from "@/lib/security";

interface BuoyRow extends RowDataPacket {
  code: string;
  location: string;
  is_active: number;
  last_seen_label: string;
  signal_bars: number;
  radar_x: number;
  radar_y: number;
}

interface RadarShipRow extends RowDataPacket {
  name: string;
  radar_sub: string | null;
  radar_x: number | null;
  radar_y: number | null;
  is_sos: number;
}

interface PermitRow extends RowDataPacket {
  id: number;
  vessel_name: string;
  detail: string;
  submitted_label: string;
  status: "Menunggu" | "Disetujui" | "Ditolak";
}

interface CatchRow extends RowDataPacket {
  id: number;
  vessel_name: string;
  detail: string;
  submitted_label: string;
  status: "Tercatat" | "Perlu koreksi" | "Terverifikasi";
}

interface FuelRow extends RowDataPacket {
  id: number;
  vessel_name: string;
  port_name: string;
  volume_label: string;
  price_label: string;
  proof_status: string;
  date_label: string;
  status: "Perlu verifikasi" | "Terverifikasi";
}

interface LogRow extends RowDataPacket {
  id: number;
  time_label: string;
  actor: string;
  activity: string;
  category: string;
}

interface AccountCountRow extends RowDataPacket {
  role: "Nahkoda" | "Kru";
  status: "Aktif" | "Nonaktif";
  cnt: number;
}

export async function GET() {
  await connection();
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const [buoys, vessels, permits, catches, fuels, logs, accountCounts] =
      await Promise.all([
        queryRows<BuoyRow>("SELECT * FROM buoys ORDER BY code ASC"),
        queryRows<RadarShipRow>(
          "SELECT name, radar_sub, radar_x, radar_y, is_sos FROM vessels WHERE in_radar = 1 ORDER BY id ASC"
        ),
        queryRows<PermitRow>(
          "SELECT id, vessel_name, detail, submitted_label, status FROM sailing_permits ORDER BY id ASC"
        ),
        queryRows<CatchRow>(
          "SELECT id, vessel_name, detail, submitted_label, status FROM catch_reports ORDER BY id ASC"
        ),
        queryRows<FuelRow>(
          "SELECT id, vessel_name, port_name, volume_label, price_label, proof_status, date_label, status FROM fuel_refills ORDER BY id ASC"
        ),
        queryRows<LogRow>(
          "SELECT id, time_label, actor, activity, category FROM activity_logs ORDER BY id DESC LIMIT 6"
        ),
        queryRows<AccountCountRow>(
          "SELECT role, status, COUNT(*) AS cnt FROM crew_accounts GROUP BY role, status"
        ),
      ]);

    let nahkodaTotal = 0;
    let nahkodaAktif = 0;
    let kruTotal = 0;
    let kruAktif = 0;

    for (const row of accountCounts) {
      const count = Number(row.cnt);
      if (row.role === "Nahkoda") {
        nahkodaTotal += count;
        if (row.status === "Aktif") nahkodaAktif += count;
      } else {
        kruTotal += count;
        if (row.status === "Aktif") kruAktif += count;
      }
    }

    return Response.json({
      ok: true,
      buoys: buoys.map((b) => ({
        id: b.code,
        location: b.location,
        active: Boolean(b.is_active),
        time: b.last_seen_label,
        bars: Number(b.signal_bars),
        x: Number(b.radar_x),
        y: Number(b.radar_y),
      })),
      radarShips: vessels.map((v) => ({
        id: v.name,
        sub: v.radar_sub ?? "Kapal aktif",
        sos: Boolean(v.is_sos),
        x: Number(v.radar_x ?? 380),
        y: Number(v.radar_y ?? 220),
      })),
      izinRows: permits.map((p) => ({
        id: p.id,
        kapal: p.vessel_name,
        detail: p.detail,
        diajukan: p.submitted_label,
        status: p.status,
      })),
      tangkapanRows: catches.map((c) => ({
        id: c.id,
        kapal: c.vessel_name,
        detail: c.detail,
        dikirim: c.submitted_label,
        status: c.status,
      })),
      bbmRows: fuels.map((f) => ({
        id: f.id,
        kapal: f.vessel_name,
        pelabuhan: f.port_name,
        volume: f.volume_label,
        harga: f.price_label,
        bukti: f.proof_status,
        tanggal: f.date_label,
        status: f.status,
      })),
      logRows: logs.map((l) => ({
        id: l.id,
        waktu: l.time_label,
        aktor: l.actor,
        aktivitas: l.activity,
        kategori: l.category,
        color: l.category === "SOS" ? "text-[#DC2626]" : "text-[#2563EB]",
      })),
      userStats: {
        nahkodaAktif,
        nahkodaTotal,
        kruAktif,
        kruTotal,
      },
    });
  } catch {
    return Response.json(
      { ok: false, error: "Gagal memuat data dashboard dari database." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const body = await readJsonObject(request, { maxBytes: 16 * 1024 });

    const type = requireEnum(
      body.type,
      ["permit", "catch", "fuel"] as const,
      "Tipe pembaruan"
    );
    const id = requirePositiveInt(body.id, "ID data");
    const vesselName = sanitizeText(body.vesselName, 120);

    if (type === "permit") {
      const status = requireEnum(
        body.status,
        ["Menunggu", "Disetujui", "Ditolak"] as const,
        "Status izin"
      );
      await execSql("UPDATE sailing_permits SET status = ? WHERE id = ?", [
        status,
        id,
      ]);
      await recordActivity(
        admin.fullName,
        `Izin berlayar ${vesselName || `#${id}`} diubah menjadi ${status}`,
        "Izin"
      );
    } else if (type === "catch") {
      const status = requireEnum(
        body.status,
        ["Tercatat", "Perlu koreksi", "Terverifikasi"] as const,
        "Status laporan"
      );
      await execSql("UPDATE catch_reports SET status = ? WHERE id = ?", [
        status,
        id,
      ]);
      await recordActivity(
        admin.fullName,
        `Laporan tangkapan ${vesselName || `#${id}`} diubah menjadi ${status}`,
        "Laporan"
      );
    } else if (type === "fuel") {
      const status = requireEnum(
        body.status,
        ["Perlu verifikasi", "Terverifikasi"] as const,
        "Status BBM"
      );
      await execSql("UPDATE fuel_refills SET status = ? WHERE id = ?", [
        status,
        id,
      ]);
      await recordActivity(
        admin.fullName,
        `Verifikasi BBM ${vesselName || `#${id}`} selesai (${status})`,
        "BBM"
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof ValidationError) {
      return validationErrorResponse(error);
    }
    return Response.json(
      { ok: false, error: "Gagal memperbarui status di database." },
      { status: 500 }
    );
  }
}
