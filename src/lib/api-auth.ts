import { getSessionAdmin, type AdminUser } from "@/lib/auth";

export function unauthorizedResponse(): Response {
  return Response.json(
    { ok: false, error: "Tidak terautentikasi. Silakan login terlebih dahulu." },
    { status: 401 }
  );
}

export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  try {
    return await getSessionAdmin();
  } catch {
    return null;
  }
}
