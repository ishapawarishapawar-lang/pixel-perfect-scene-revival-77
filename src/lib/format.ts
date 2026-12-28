const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats an ISO date (yyyy-mm-dd or full timestamp) as "12 Mar 2027" without locale or timezone drift. */
export function fmtDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso || "—";
  const month = MONTHS[Number(m[2]) - 1] ?? "";
  return `${Number(m[3])} ${month} ${m[1]}`;
}

export function fmtDateTime(iso: string): string {
  const t = /T(\d{2}):(\d{2})/.exec(iso);
  return t ? `${fmtDate(iso)}, ${t[1]}:${t[2]} UTC` : fmtDate(iso);
}

/** Indian digit grouping: 1250000 -> "12,50,000". */
export function groupIN(n: number): string {
  const neg = n < 0;
  const s = String(Math.round(Math.abs(n)));
  if (s.length <= 3) return (neg ? "-" : "") + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${neg ? "-" : ""}${rest},${last3}`;
}

export const inr = (n: number): string => `₹${groupIN(n)}`;

/** Compact rupee amount: 1250000 -> "₹12.5 lakh". */
export function inrShort(n: number): string {
  if (Math.abs(n) >= 10000000) return `₹${trim(n / 10000000)} crore`;
  if (Math.abs(n) >= 100000) return `₹${trim(n / 100000)} lakh`;
  return inr(n);
}

function trim(n: number): string {
  return n.toFixed(2).replace(/\.?0+$/, "");
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(fromIso.slice(0, 10));
  const b = Date.parse(toIso.slice(0, 10));
  return Math.round((b - a) / 86400000);
}

export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(iso.slice(0, 10)) + days * 86400000).toISOString().slice(0, 10);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}
