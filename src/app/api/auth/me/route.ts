import { connection } from "next/server";
import { getSessionAdmin } from "@/lib/auth";

export async function GET() {
  await connection();
  try {
    const admin = await getSessionAdmin();
    if (!admin) {
      return Response.json({
        authenticated: false,
        rememberMe: false,
        admin: null,
      });
    }
    return Response.json({
      authenticated: true,
      rememberMe: admin.rememberMe,
      admin,
    });
  } catch {
    return Response.json({
      authenticated: false,
      rememberMe: false,
      admin: null,
    });
  }
}
