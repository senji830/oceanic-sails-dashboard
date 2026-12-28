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
  "/api/mobile/auth/login",
  "/api/mobile/auth/logout",
]);

function isCrewApiPath(pathname: string): boolean {
  return pathname.startsWith("/api/mobile/");
}

const MUTATING_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

function isApiPath(pathname: string): boolean {
  return pathname === "/api" || pathname.startsWith("/api/");
}

function isSameOriginApiMutation(request: NextRequest): boolean {
  const originHeader = request.headers.get("origin");
  if (!originHeader) return true;
  try {
    const originHost = new URL(originHeader).host.toLowerCase();
    const expectedHost = (
      request.headers.get("x-forwarded-host") ??
      request.headers.get("host") ??
      request.nextUrl.host
    )
      .split(",")[0]
      .trim()
      .toLowerCase();
    return Boolean(expectedHost) && originHost === expectedHost;
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Proteksi CSRF: tolak permintaan mutasi API dari Origin lintas domain.
  if (
    isApiPath(pathname) &&
    MUTATING_METHODS.has(request.method.toUpperCase()) &&
    !isSameOriginApiMutation(request)
  ) {
    return NextResponse.json(
      { ok: false, error: "Permintaan lintas origin ditolak." },
      { status: 403 }
    );
  }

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

  // Endpoint mobile crew diverifikasi dengan Bearer token SHA-256 di masing-masing handler,
  // sehingga tidak membutuhkan cookie sesi admin (RBAC terpisah).
  if (isCrewApiPath(pathname)) {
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
