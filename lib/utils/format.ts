export const WIB_TIME_ZONE = "Asia/Jakarta";

/**
 * Formats an ISO timestamp string into Indonesian short date/time display
 * locked to WIB (UTC+7 / Asia/Jakarta), e.g. "12 Des 2026, 15.27 WIB".
 */
export function formatDateId(iso: string | null | undefined, fallback = "—"): string {
  if (!iso) return fallback;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return fallback;
  try {
    const formatted = new Intl.DateTimeFormat("id-ID", {
      timeZone: WIB_TIME_ZONE,
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
    return `${formatted} WIB`;
  } catch {
    return iso;
  }
}

/**
 * Formats a Date into "YYYY-MM-DD" locked to WIB (UTC+7 / Asia/Jakarta),
 * suitable for export filenames and calendar date stamps.
 */
export function formatDateStampWib(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: WIB_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "0000";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/**
 * Normalizes an Indonesian phone number into international WhatsApp format (628...).
 */
export function normalizeIndonesianPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith("8")) {
    return `62${digits}`;
  }
  return digits;
}

/**
 * Truncates text to a maximum number of characters and appends "..." if exceeded.
 */
export function truncateText(
  text: string | null | undefined,
  maxChars = 20
): string {
  if (!text) return "";
  const clean = text.trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars).trimEnd()}...`;
}

