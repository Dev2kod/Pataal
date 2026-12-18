import { CATEGORIES, PLANS, RULES, TOPICS, WEEK_BLOCKS } from "../seed";
import type { Application, BudgetPlan, ConceptState, DailyLog, Data, ISODate, Measurement, MonthActual, Settings, TopicState, WeekBlock } from "../types";
import { addDays, daysBetween, monthOf, weekDates, weekday } from "./dates";

export const rs = (n: number): string => "Rs " + Math.round(n).toLocaleString("en-IN");
export const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

export const bmi = (weightKg: number, heightCm: number) => weightKg / (heightCm / 100) ** 2;

/** Straight line: targetLossPerMonthKg every 30.4 days, flat before the start date. */
export const targetWeight = (s: Settings, date: ISODate) =>
  s.startWeightKg - (s.targetLossPerMonthKg * Math.max(0, daysBetween(s.startDate, date))) / 30.4;

export const series = (ms: Measurement[], kind: Measurement["kind"]) =>
  ms.filter((m) => m.kind === kind).sort((a, b) => a.date.localeCompare(b.date));
export const latest = (ms: Measurement[], kind: Measurement["kind"]) => series(ms, kind).at(-1);

export type Pace = "Ahead" | "On pace" | "Behind";
export const paceFromDiff = (diff: number): Pace => (diff <= -0.5 ? "Ahead" : diff <= 0.5 ? "On pace" : "Behind");
export const pace = (s: Settings, ms: Measurement[]): Pace | null => {
  const l = latest(ms, "weight");
  return l ? paceFromDiff(l.value - targetWeight(s, l.date)) : null;
};

/** Loss inside a calendar month: first weigh-in minus last. Null when there are fewer than two. */
export const monthLoss = (ms: Measurement[], month: string): number | null => {
  const w = series(ms, "weight").filter((m) => monthOf(m.date) === month);
  return w.length < 2 ? null : w[0].value - w[w.length - 1].value;
};
export type LossBand = "green" | "amber" | "red";
export const lossBand = (loss: number): LossBand => (loss >= 2 ? "green" : loss >= 1 ? "amber" : "red");

export const rulesDone = (log?: DailyLog) => (log ? RULES.filter((r) => log.rules?.[r.id]).length : 0);
export const rulesPct = (log?: DailyLog) => rulesDone(log) / RULES.length;

export const scheduleFor = (d: Data, date: ISODate) => d.schedule.find((x) => x.weekday === weekday(date))!;

export interface WeekStats {
  workouts: number; workoutTarget: number; fasts: number; fastTarget: number; walks: number;
  rulesAvg: number; daysLogged: number; studyOwn: number; studyNew: number; dsaDays: number;
}
export const weekStats = (d: Data, anyDayInWeek: ISODate): WeekStats => {
  const dates = weekDates(anyDayInWeek);
  const logs = dates.map((x) => d.logs[x]).filter(Boolean);
  const sum = (f: (l: DailyLog) => number) => logs.reduce((a, l) => a + f(l), 0);
  return {
    workouts: sum((l) => (l.workoutDone ? 1 : 0)),
    workoutTarget: d.schedule.filter((x) => x.strength).length,
    fasts: sum((l) => (l.fastCompleted ? 1 : 0)),
    fastTarget: d.schedule.filter((x) => x.dayType === "fast").length,
    walks: sum((l) => (l.walkDone ? 1 : 0)),
    rulesAvg: logs.length ? sum(rulesPct) / logs.length : 0,
    daysLogged: logs.length,
    studyOwn: sum((l) => l.studyOwn ?? 0),
    studyNew: sum((l) => l.studyNew ?? 0),
    dsaDays: sum((l) => (l.dsaDone ? 1 : 0)),
  };
};

export const walkStreak = (d: Data, from: ISODate): number => {
  let n = 0; let day = d.logs[from]?.walkDone ? from : addDays(from, -1);
  while (d.logs[day]?.walkDone) { n++; day = addDays(day, -1); }
  return n;
};

/** A day counts as logged when anything was ticked: a rule, the walk, the workout or the fast. */
export const dayLogged = (log?: DailyLog) => !!log && (rulesDone(log) > 0 || !!log.walkDone || !!log.workoutDone || !!log.fastCompleted);
/** Days in a row with something logged, ending today (or yesterday, while today is still empty). */
export const logStreak = (d: Data, today: ISODate): number => {
  let n = 0; let day = dayLogged(d.logs[today]) ? today : addDays(today, -1);
  while (dayLogged(d.logs[day])) { n++; day = addDays(day, -1); }
  return n;
};

export const activePlan = (s: Settings, date: ISODate): BudgetPlan => (date >= s.salarySwitchDate ? PLANS[1] : PLANS[0]);
export const planTotal = (p: BudgetPlan) => Object.values(p.lines).reduce((a, b) => a + b, 0);
export const plannedSavings = (p: BudgetPlan) => p.lines.sip + p.lines.emergency;
export const actualTotal = (a?: MonthActual) => (a ? Object.values(a.lines).reduce((x, y) => x + (y || 0), 0) : 0);
export const actualSavings = (a?: MonthActual) => (a ? (a.lines.sip || 0) + (a.lines.emergency || 0) : 0);
export const savingsRate = (savings: number, income: number) => (income > 0 ? savings / income : 0);

/** Study split target: about 60% on present projects, 40% on the new skill, both every week. */
export const STUDY_TARGET_PRESENT = 0.6;
/** Nudge when a week with real study time (an hour or more) has nearly skipped one side. */
export const studyLopsided = (own: number, fresh: number): "present" | "new" | null => {
  const total = own + fresh;
  if (total < 60) return null;
  return own / total < 0.25 ? "present" : fresh / total < 0.2 ? "new" : null;
};

export const efBalance = (d: Data) => d.fundEntries.reduce((a, e) => a + e.amount, 0);

/** Bills that still have to be paid in the month with no salary. */
export const EXIT_LINES = ["rent", "emi", "sip", "sent_home", "electricity", "food", "transport", "phone"];
export const exitMonthCost = (p: BudgetPlan) => EXIT_LINES.reduce((a, id) => a + (p.lines[id] ?? 0), 0);
export const exitCover = (balance: number, p: BudgetPlan) => {
  const cost = exitMonthCost(p); const needed = cost * 1.5;
  return { cost, needed, covered: balance >= needed, shortBy: Math.max(0, needed - balance) };
};

/**
 * What an offer pays per month, in the same terms as my current pay (which is take-home).
 * Uses the offer's take-home when known; otherwise CTC / 12, which is gross (before PF, tax and
 * variable pay) and so overstates the gain: `exact` is false then.
 */
export const offerMonthly = (a: Pick<Application, "ctcOffered" | "inHandOffered">): { amount: number; exact: boolean } | null =>
  a.inHandOffered ? { amount: a.inHandOffered, exact: true } : a.ctcOffered ? { amount: a.ctcOffered / 12, exact: false } : null;

/** Both monthly amounts must be take-home pay, or the gain and the bond payback come out wrong. */
export const offerMath = (offerMonthlyInHand: number, currentMonthlyInHand: number, bond: number) => {
  const monthlyGain = offerMonthlyInHand - currentMonthlyInHand;
  return { monthlyGain, yearlyGain: monthlyGain * 12, monthsToRecoverBond: monthlyGain > 0 ? bond / monthlyGain : Infinity };
};

export const conceptState = (t: TopicState | undefined, id: string): ConceptState => t?.concepts?.[id] ?? "not_started";
export const topicPct = (d: Data, topicId: string): number => {
  const seed = TOPICS.find((t) => t.id === topicId);
  if (!seed || !seed.concepts.length) return 0;
  return seed.concepts.filter((c) => conceptState(d.topics[topicId], c.id) === "can_explain").length / seed.concepts.length;
};
export const blockPct = (d: Data, b: WeekBlock): number => {
  const cs = b.topicIds.flatMap((id) => (TOPICS.find((t) => t.id === id)?.concepts ?? []).map((c) => conceptState(d.topics[id], c.id)));
  return cs.length ? cs.filter((s) => s === "can_explain").length / cs.length : 0;
};
export const blockOverdue = (d: Data, b: WeekBlock, now: ISODate) => b.topicIds.length > 0 && now > b.end && blockPct(d, b) < 1;
export const currentBlock = (now: ISODate) => WEEK_BLOCKS.find((b) => now >= b.start && now <= b.end);
export const overallLearnPct = (d: Data) => {
  const all = TOPICS.flatMap((t) => t.concepts.map((c) => conceptState(d.topics[t.id], c.id)));
  return all.filter((s) => s === "can_explain").length / all.length;
};
/** 1-16 inside the plan, 0 before it starts, 17 after it ends. */
export const planWeek = (s: Settings, now: ISODate) => {
  const n = daysBetween(s.startDate, now);
  return n < 0 ? 0 : Math.min(17, Math.floor(n / 7) + 1);
};
export const expectedEf = (s: Settings, month: string) => {
  // planned balance at the END of the given month, counting from Dec 2026
  let total = 0; let [y, m] = [2026, 12];
  const [ty, tm] = month.split("-").map(Number);
  while (y < ty || (y === ty && m <= tm)) {
    const iso = `${y}-${String(m).padStart(2, "0")}-01`;
    total += activePlan(s, iso).lines.emergency; m++; if (m > 12) { m = 1; y++; }
  }
  return total;
};
export { CATEGORIES };
