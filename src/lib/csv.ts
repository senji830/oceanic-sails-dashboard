const CSV_CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/**
 * Neutralizes spreadsheet formula injection (CSV Injection) by prefixing
 * dangerous leading characters (=, +, -, @, tab, CR) with a single quote
 * and properly escaping quotes/commas/newlines per RFC 4180.
 */
export function sanitizeCsvCell(value: unknown): string {
  const raw = String(value ?? "").replace(CSV_CONTROL_CHARS_RE, "");
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function buildSafeCsv(
  headers: string[],
  rows: (string | number | boolean | null | undefined)[][]
): string {
  return [
    headers.map(sanitizeCsvCell).join(","),
    ...rows.map((row) => row.map(sanitizeCsvCell).join(",")),
  ].join("\n");
}
