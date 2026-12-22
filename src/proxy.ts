import { NextResponse, type NextRequest } from "next/server";
import {
  getAdminBySessionToken,
  SESSION_COOKIE_NAME,
} from "@/lib/session-store";

const PUBLIC_PATHS = new Set([
  "/",
  "/login",
  "/api/health",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/me",
]);

function isApiPath(pathname: string): boolean {
  return pathname === "/api" || pathname.startsWith("/api/");
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value ?? "";

  let admin = null;
  let lookupFailed = false;
  if (token) {
    try {
      admin = await getAdminBySessionToken(token);
    } catch {
      // Database sementara tidak tersedia: bedakan dari token yang benar-benar tidak valid.
      lookupFailed = true;
      admin = null;
    }
  }

  // Pengguna yang sudah login valid tidak perlu melihat halaman login.
  if (pathname === "/" || pathname === "/login") {
    if (admin) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  // Endpoint publik (health & auth) tetap dapat diakses tanpa sesi.
  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  if (!admin) {
    // Bila cookie ada tetapi database gagal dihubungi, jangan tendang user ke /login
    // saat refresh halaman. Guard API tetap memvalidasi sesi begitu database pulih.
    if (token && lookupFailed) {
      if (isApiPath(pathname)) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Database tidak dapat dihubungi. Sesi belum dapat diverifikasi.",
          },
          { status: 503 }
        );
      }
      return NextResponse.next();
    }

    if (isApiPath(pathname)) {
      const response = NextResponse.json(
        {
          ok: false,
          error: "Tidak terautentikasi. Silakan login terlebih dahulu.",
        },
        { status: 401 }
      );
      if (token) response.cookies.delete(SESSION_COOKIE_NAME);
      return response;
    }

    const response = NextResponse.redirect(new URL("/login", request.url));
    if (token) response.cookies.delete(SESSION_COOKIE_NAME);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/|ui/|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
