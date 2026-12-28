import { NextResponse } from "next/server";
import { deleteCrewSession, extractBearerToken } from "@/lib/mobile-auth";

export async function POST(request: Request) {
  const token = extractBearerToken(request);
  if (token) {
    try {
      await deleteCrewSession(token);
    } catch {
      // Non-fatal logout cleanup failure.
    }
  }
  return NextResponse.json({ ok: true });
}
