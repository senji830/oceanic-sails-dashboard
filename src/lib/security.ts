import { NextResponse } from "next/server";
export { sanitizeCsvCell, buildSafeCsv } from "./csv";

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const PROTOTYPE_POLLUTION_KEYS = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,253}\.[^\s@]{2,63}$/;
const SAFE_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const SAFE_DATA_IMAGE_RE =
  /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i;

const DEFAULT_MAX_JSON_BYTES = 256 * 1024; // 256 KB
const MAX_MEDIA_JSON_BYTES = 7 * 1024 * 1024; // 7 MB (for base64 vessel/logo image up to 5 MB)

export class ValidationError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = "ValidationError";
    this.status = status;
  }
}

export function validationErrorResponse(error: unknown, fallback = "Input tidak valid.") {
  if (error instanceof ValidationError) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: error.status }
    );
  }
  return NextResponse.json({ ok: false, error: fallback }, { status: 400 });
}

/**
 * Safely parse a JSON request body with byte-length enforcement and
 * plain-object verification (blocking prototype pollution payloads).
 */
export async function readJsonObject(
  request: Request,
  options?: { maxBytes?: number; allowMediaPayload?: boolean }
): Promise<Record<string, unknown>> {
  const maxBytes =
    options?.maxBytes ??
    (options?.allowMediaPayload ? MAX_MEDIA_JSON_BYTES : DEFAULT_MAX_JSON_BYTES);

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > maxBytes) {
    throw new ValidationError("Ukuran payload melebihi batas yang diizinkan.", 413);
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    throw new ValidationError("Body permintaan tidak dapat dibaca.", 400);
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    throw new ValidationError("Ukuran payload melebihi batas yang diizinkan.", 413);
  }

  if (!rawText.trim()) {
    throw new ValidationError("Body JSON tidak boleh kosong.", 400);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new ValidationError("Format JSON tidak valid.", 400);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new ValidationError("Payload JSON harus berupa objek.", 400);
  }

  return stripDangerousKeys(parsed as Record<string, unknown>);
}

/**
 * Recursively removes prototype pollution keys and strips ASCII control characters
 * from all string values inside an object or array.
 */
export function stripDangerousKeys<T>(input: T, depth = 0): T {
  if (depth > 12) {
    throw new ValidationError("Struktur JSON terlalu dalam.", 400);
  }
  if (typeof input === "string") {
    return input.replace(CONTROL_CHARS_RE, "") as T;
  }
  if (Array.isArray(input)) {
    if (input.length > 500) {
      throw new ValidationError("Jumlah item array melebihi batas maksimum.", 400);
    }
    return input.map((item) => stripDangerousKeys(item, depth + 1)) as T;
  }
  if (input && typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (PROTOTYPE_POLLUTION_KEYS.has(k)) continue;
      out[k] = stripDangerousKeys(v, depth + 1);
    }
    return out as T;
  }
  return input;
}

export function sanitizeText(
  value: unknown,
  maxLength = 255,
  fallback = ""
): string {
  if (typeof value !== "string") return fallback;
  return value.replace(CONTROL_CHARS_RE, "").trim().slice(0, maxLength);
}

export function requireText(
  value: unknown,
  fieldLabel: string,
  minLength = 1,
  maxLength = 255
): string {
  const cleaned = sanitizeText(value, maxLength);
  if (cleaned.length < minLength) {
    throw new ValidationError(`${fieldLabel} wajib diisi.`);
  }
  return cleaned;
}

export function requireSafeId(value: unknown, fieldLabel = "ID"): string {
  const cleaned = sanitizeText(value, 64);
  if (!cleaned || !SAFE_ID_RE.test(cleaned)) {
    throw new ValidationError(`${fieldLabel} tidak valid.`);
  }
  return cleaned;
}

export function safeDecodeParam(raw: string): string | null {
  try {
    const decoded = decodeURIComponent(raw).replace(CONTROL_CHARS_RE, "").trim();
    if (!decoded || decoded.length > 80) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function assertValidOptionalEmail(value: unknown, fieldLabel = "Email"): string {
  const cleaned = sanitizeText(value, 160);
  if (!cleaned) return "";
  if (!EMAIL_RE.test(cleaned)) {
    throw new ValidationError(`Format ${fieldLabel} tidak valid.`);
  }
  return cleaned;
}

export function requirePositiveInt(
  value: unknown,
  fieldLabel: string,
  max = 1_000_000_000
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isSafeInteger(num) || num <= 0 || num > max) {
    throw new ValidationError(`${fieldLabel} harus berupa bilangan bulat positif.`);
  }
  return num;
}

export function requireFiniteNumber(
  value: unknown,
  fieldLabel: string,
  min = 0,
  max = 1_000_000_000_000
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < min || num > max) {
    throw new ValidationError(`${fieldLabel} tidak valid.`);
  }
  return num;
}

export function assertPlainObject(
  value: unknown,
  fieldLabel = "Data"
): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new ValidationError(`${fieldLabel} harus berupa objek yang valid.`);
  }
  return value as Record<string, unknown>;
}

export function requireEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fieldLabel: string
): T {
  if (typeof value !== "string" || !allowed.includes(value as T)) {
    throw new ValidationError(`${fieldLabel} tidak valid.`);
  }
  return value as T;
}

/**
 * Validates image URLs stored in DB (vessel photo / app logo) to prevent
 * javascript: and SVG XSS payloads as well as SSRF/external image beacons.
 */
export function assertSafeImageUrl(
  value: unknown,
  fieldLabel = "URL gambar"
): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") {
    throw new ValidationError(`${fieldLabel} tidak valid.`);
  }
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  // Allow only local /ui/ assets or raster base64 data URIs (PNG/JPG/WebP, max ~6.8 MB)
  if (trimmed.startsWith("/ui/") && !trimmed.includes("..")) {
    return trimmed;
  }
  if (trimmed.length <= 6_900_000 && SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed;
  }
  throw new ValidationError(
    `${fieldLabel} harus berupa gambar lokal (/ui/) atau PNG/JPG/WebP base64 yang valid.`
  );
}

function isPrivateOrReservedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::" ||
    host === "::1" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.endsWith(".home.arpa")
  ) {
    return true;
  }

  // IPv4 literal checks (loopback, RFC1918, link-local/cloud metadata 169.254.0.0/16, CGNAT)
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true; // Cloud metadata (AWS/GCP/Azure)
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
  }

  // IPv6 private/link-local/mapped IPv4 ranges
  if (host.includes(":")) {
    if (
      host.startsWith("fc") ||
      host.startsWith("fd") ||
      host.startsWith("fe8") ||
      host.startsWith("fe9") ||
      host.startsWith("fea") ||
      host.startsWith("feb") ||
      host.startsWith("0:") ||
      host.startsWith("::ffff:")
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Anti-SSRF validator for external endpoint URLs stored in settings
 * (e.g. BMKG Weather API URL or Satellite Gateway WSS URL).
 * Enforces allowed secure protocols, forbids credentials in URL,
 * and rejects loopback, RFC1918 private IPs, and cloud metadata endpoints.
 */
export function assertSafeExternalUrl(
  value: unknown,
  fieldLabel = "URL Endpoint",
  allowedProtocols: readonly ("https:" | "wss:")[] = ["https:"]
): string {
  const raw = requireText(value, fieldLabel, 8, 512);
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new ValidationError(`${fieldLabel} bukan URL yang valid.`);
  }
  if (!allowedProtocols.includes(parsed.protocol as "https:" | "wss:")) {
    const label = allowedProtocols.map((p) => p.replace(":", "").toUpperCase()).join(" atau ");
    throw new ValidationError(`${fieldLabel} wajib menggunakan protokol ${label}.`);
  }
  if (parsed.username || parsed.password) {
    throw new ValidationError(`${fieldLabel} tidak boleh berisi kredensial.`);
  }
  if (!parsed.hostname.includes(".") || isPrivateOrReservedHost(parsed.hostname)) {
    throw new ValidationError(
      `${fieldLabel} tidak boleh mengarah ke jaringan lokal atau alamat privat (proteksi SSRF).`
    );
  }
  return parsed.toString();
}

export function assertSafeExternalHttpsUrl(
  value: unknown,
  fieldLabel = "URL Endpoint"
): string {
  return assertSafeExternalUrl(value, fieldLabel, ["https:"]);
}
