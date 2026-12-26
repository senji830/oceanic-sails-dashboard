import { connection } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { queryRows } from "@/lib/db";

interface HealthRow extends RowDataPacket {
  version: string;
  db_name: string;
}

export async function GET() {
  await connection();
  try {
    const rows = await queryRows<HealthRow>(
      "SELECT VERSION() AS version, DATABASE() AS db_name"
    );
    const info = rows[0];
    return Response.json({
      ok: true,
      database: info?.db_name ?? process.env.DB_NAME ?? "oceanic_sails_admin",
      version: info?.version ?? "unknown",
    });
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Database tidak dapat dihubungi.",
      },
      { status: 503 }
    );
  }
}
