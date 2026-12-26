/** Display helpers shared across the site. */

/** `4200` -> `₹4,200`. Whole rupees everywhere, matching the API. */
export function inr(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "—";
  return `₹${amount.toLocaleString("en-IN")}`;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** ISO date -> `14 Mar`. */
export function shortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

/** ISO date -> `14 Mar 2026`. */
export function longDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** `2026-03-14` for <input type="date"> and the booking API. */
export function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDays(d: Date, days: number): Date {
  const next = new Date(d);
  next.setDate(next.getDate() + days);
  return next;
}

/** The API's own limits on a stay, so a date it would refuse can't be picked. */
export const MAX_NIGHTS = 30;
export const MAX_DAYS_AHEAD = 365;

/** Whole nights between two ISO dates, floored at 1. */
export function nightsBetween(checkIn: string, checkOut: string): number {
  const ms = new Date(checkOut).getTime() - new Date(checkIn).getTime();
  return Math.max(1, Math.round(ms / 86_400_000));
}

/** "2h ago" / "Yesterday" for chat and notifications. */
export function relativeTime(iso: string | null | undefined): string {
  if (!iso) return "";
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const mins = Math.floor((Date.now() - then) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return longDate(iso);
}

/** "6:30 AM" from a `HH:mm:ss` time. */
export function clockFromTime(hms: string | null | undefined): string {
  if (!hms) return "";
  const [h, m] = hms.split(":");
  const hour = Number(h);
  const suffix = hour < 12 ? "AM" : "PM";
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}:${m ?? "00"} ${suffix}`;
}

/** "10:16 AM" from an ISO timestamp. */
export function clockFromIso(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const hour = d.getHours();
  const suffix = hour < 12 ? "AM" : "PM";
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}:${String(d.getMinutes()).padStart(2, "0")} ${suffix}`;
}

/** How long is left to pay for an approved request. */
export function paymentWindow(dueIso: string | null): string {
  if (!dueIso) return "";
  const left = new Date(dueIso).getTime() - Date.now();
  if (left <= 0) return "Payment overdue";
  const hours = Math.floor(left / 3_600_000);
  if (hours < 1) return `Pay within ${Math.max(1, Math.floor(left / 60_000))} min`;
  if (hours < 24) return `Pay within ${hours} ${hours === 1 ? "hour" : "hours"}`;
  const days = Math.floor(hours / 24);
  return `Pay within ${days} ${days === 1 ? "day" : "days"}`;
}

/** The label a traveller should see for a booking's state. */
export function bookingStatusLabel(b: {
  status: string;
  approvalStatus: string;
}): string {
  if (b.status === "pending") return b.approvalStatus === "approved" ? "Payment due" : "Awaiting host";
  if (b.status === "cancelled" && b.approvalStatus === "rejected") return "Declined";
  return b.status.charAt(0).toUpperCase() + b.status.slice(1);
}
