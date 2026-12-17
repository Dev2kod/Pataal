import type { ISODate } from "../types";

const pad = (n: number) => String(n).padStart(2, "0");
export const toISO = (d: Date): ISODate => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = (): ISODate => toISO(new Date());
/** Parse a date-only string as LOCAL midnight (new Date("2027-01-01") would be UTC). */
export const parse = (s: ISODate): Date => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s: ISODate, n: number): ISODate => { const d = parse(s); d.setDate(d.getDate() + n); return toISO(d); };
export const daysBetween = (a: ISODate, b: ISODate): number => Math.round((parse(b).getTime() - parse(a).getTime()) / 86400000);
export const weekday = (s: ISODate): number => parse(s).getDay();
/** Monday of the week containing s. */
export const weekStart = (s: ISODate): ISODate => addDays(s, -((weekday(s) + 6) % 7));
export const weekDates = (s: ISODate): ISODate[] => { const m = weekStart(s); return Array.from({ length: 7 }, (_, i) => addDays(m, i)); };
export const monthOf = (s: ISODate): string => s.slice(0, 7);
export const monthLabel = (m: string): string => parse(m + "-01").toLocaleDateString("en-IN", { month: "short", year: "numeric" });
export const fmt = (s: ISODate, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }): string => parse(s).toLocaleDateString("en-IN", opts);
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const isoWeek = (s: ISODate): string => {
  const d = parse(s); d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
  const w1 = new Date(d.getFullYear(), 0, 4);
  const n = 1 + Math.round(((d.getTime() - w1.getTime()) / 86400000 - 3 + ((w1.getDay() + 6) % 7)) / 7);
  return `${d.getFullYear()}-W${pad(n)}`;
};
export const monthsRange = (from: string, to: string): string[] => {
  const out: string[] = []; let [y, m] = from.split("-").map(Number); const [ty, tm] = to.split("-").map(Number);
  while (y < ty || (y === ty && m <= tm)) { out.push(`${y}-${pad(m)}`); m++; if (m > 12) { m = 1; y++; } }
  return out;
};
export const uid = (): string => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
