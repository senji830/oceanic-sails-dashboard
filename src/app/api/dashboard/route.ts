import { connection } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedAdmin, unauthorizedResponse } from "@/lib/api-auth";
import { execSql, queryRows, recordActivity } from "@/lib/db";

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
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat data dashboard";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) return unauthorizedResponse();
  try {
    const body = (await request.json()) as {
      type?: "permit" | "catch" | "fuel";
      id?: number;
      status?: string;
      vesselName?: string;
    };

    if (!body.type || !body.id || !body.status) {
      return Response.json(
        { error: "Parameter pembaruan tidak lengkap." },
        { status: 400 }
      );
    }

    if (body.type === "permit") {
      if (!["Menunggu", "Disetujui", "Ditolak"].includes(body.status)) {
        return Response.json({ error: "Status izin tidak valid." }, { status: 400 });
      }
      await execSql("UPDATE sailing_permits SET status = ? WHERE id = ?", [
        body.status,
        body.id,
      ]);
      await recordActivity(
        "Admin",
        `Izin berlayar ${body.vesselName ?? `#${body.id}`} diubah menjadi ${body.status}`,
        "Izin"
      );
    } else if (body.type === "catch") {
      if (!["Tercatat", "Perlu koreksi", "Terverifikasi"].includes(body.status)) {
        return Response.json({ error: "Status laporan tidak valid." }, { status: 400 });
      }
      await execSql("UPDATE catch_reports SET status = ? WHERE id = ?", [
        body.status,
        body.id,
      ]);
      await recordActivity(
        "Admin",
        `Laporan tangkapan ${body.vesselName ?? `#${body.id}`} diubah menjadi ${body.status}`,
        "Laporan"
      );
    } else if (body.type === "fuel") {
      if (!["Perlu verifikasi", "Terverifikasi"].includes(body.status)) {
        return Response.json({ error: "Status BBM tidak valid." }, { status: 400 });
      }
      await execSql("UPDATE fuel_refills SET status = ? WHERE id = ?", [
        body.status,
        body.id,
      ]);
      await recordActivity(
        "Admin",
        `Verifikasi BBM ${body.vesselName ?? `#${body.id}`} selesai (${body.status})`,
        "BBM"
      );
    }

    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { error: "Gagal memperbarui status di database." },
      { status: 500 }
    );
  }
}
