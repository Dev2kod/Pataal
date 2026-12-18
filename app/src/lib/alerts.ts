import type { Data, ISODate } from "../types";
import { blockPct, currentBlock, latest, monthLoss, series, studyLopsided, weekStats } from "./calc";
import { addDays, daysBetween, isoWeek, monthOf, parse, toISO, weekDates, weekday } from "./dates";

export interface Alert { id: string; tone: "info" | "warn" | "danger"; title: string; body?: string; to?: string; cta?: string }

const prevMonth = (m: string) => { const d = parse(m + "-01"); d.setMonth(d.getMonth() - 1); return monthOf(toISO(d)); };

export function alerts(d: Data, now: ISODate): Alert[] {
  const out: Alert[] = []; const s = d.settings;
  const started = now >= s.startDate;
  const log = d.logs[now];

  if (log?.dizzyOnFast) out.push({ id: "dizzy", tone: "danger", title: "Eat now.", body: "Never push through dizziness. Break the fast gently: khichdi, dal or curd." });

  if (!started) {
    out.push({ id: "prestart", tone: "info", title: `The plan starts in ${daysBetween(now, s.startDate)} day${daysBetween(now, s.startDate) === 1 ? "" : "s"}`, body: "Use the time for the first steps: blood tests, starting weight, waist and one photo.", to: "/health", cta: "First steps" });
    return out;
  }

  const weighDates = series(d.measurements, "weight").map((m) => m.date);
  const weighedIn = (dates: ISODate[]) => weighDates.some((x) => dates.includes(x));
  const wd = weekday(now); const yesterday = addDays(now, -1);
  if (wd === 0 && !weighedIn(weekDates(now))) out.push({ id: "weigh", tone: "warn", title: "Weigh-in due", body: "Sunday is weigh-in day.", to: "/health", cta: "Add weight" });
  // Monday catch-up for a missed Sunday (not on day 1: the starting weight covers that)
  if (wd === 1 && yesterday >= s.startDate && !weighedIn([...weekDates(yesterday), now]))
    out.push({ id: "weigh", tone: "warn", title: "Weigh-in missed yesterday", body: "Weigh in today instead, before breakfast.", to: "/health", cta: "Add weight" });

  if (wd === 0 && !d.reviews.some((r) => r.kind === "weekly" && r.period === isoWeek(now)))
    out.push({ id: "weekly", tone: "info", title: "Weekly review due", body: "Five minutes: what went well, what slipped, one change for next week.", to: "/review", cta: "Review" });

  const lastWaist = latest(d.measurements, "waist");
  if (!lastWaist || daysBetween(lastWaist.date, now) >= 14) out.push({ id: "waist", tone: "info", title: "Waist measurement due", body: "Every 2 weeks, at belly-button level.", to: "/health", cta: "Add waist" });

  if (parse(now).getDate() <= 7 && !d.reviews.some((r) => r.kind === "monthly" && r.period === prevMonth(monthOf(now))))
    out.push({ id: "monthly", tone: "info", title: "Monthly review due", to: "/review", cta: "Review" });

  const loss = monthLoss(d.measurements, prevMonth(monthOf(now)));
  if (loss !== null && loss < 1) out.push({ id: "slow", tone: "warn", title: "Lost under 1 kg last month", body: "Check sugar, snacks, portions, sleep and walking. Do NOT add fast days or crash diet." });

  const b = currentBlock(now);
  if (b && b.topicIds.length && blockPct(d, b) < 0.5 && daysBetween(now, b.end) <= 3)
    out.push({ id: "learn", tone: "warn", title: `Behind on learning: ${b.label}`, body: `${b.focus} is under 50% with ${daysBetween(now, b.end)} day(s) left.`, to: "/learn", cta: "Open plan" });

  const ws = weekStats(d, now); const skipped = studyLopsided(ws.studyOwn, ws.studyNew);
  if (b && b.topicIds.length && skipped)
    out.push({ id: "balance", tone: "info", title: skipped === "new" ? "Make time for the new skill" : "Make time for the present project",
      body: `This block pairs both: about 60% on the project already on your resume, 40% on the new skill built on it.`, to: "/learn", cta: "See this block" });

  if (d.checklist.filter((c) => c.group === "hr" && !c.done).length && now >= "2027-03-01")
    out.push({ id: "hr", tone: "info", title: "HR answers still open", body: "Get the bond and settlement answers in writing before applying.", to: "/career", cta: "HR checklist" });

  return out;
}
