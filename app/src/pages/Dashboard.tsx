import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Bar, Check, Icon, Ring, Tick } from "../components/ui";
import { alerts, type Alert } from "../lib/alerts";
import {
  clamp, efBalance, expectedEf, latest, overallLearnPct, pace, planWeek, rs, rulesDone, rulesPct, scheduleFor, targetWeight, weekStats,
} from "../lib/calc";
import { DAY_SHORT, daysBetween, fmt, monthOf, today, weekDates } from "../lib/dates";
import { FAST_RULES, MILESTONES, RULES } from "../seed";
import { ensureLog, useData, useUpdate } from "../store";
import type { Data, ISODate, MilestoneStatus } from "../types";

/**
 * Home. Reads top to bottom, from what to do now to the big picture:
 * Today's log → This week → Goals → The year.
 */
export default function Today() {
  const d = useData(); const now = today(); const s = d.settings;
  const sch = scheduleFor(d, now); const fast = sch.dayType === "fast";
  const started = now >= s.startDate;
  const list = alerts(d, now).filter((a) => a.id !== "prestart"); // the Get ready block covers that one

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">{fmt(now, { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 style={{ marginTop: 6 }}>Today</h1>
          <div className="row" style={{ marginTop: 12 }}>
            <span className={`chip ${fast ? "chip-fast" : "chip-teal"}`}><Icon name={fast ? "moon" : "plate"} size={14} />{fast ? "Fast day" : "Eat normally"}</span>
            <span className="chip">{sch.activity}</span>
          </div>
        </div>
      </header>

      {list.length > 0 && <Alerts list={list} />}
      {/* Phone: one column. Wide screens: today's log on the left, getting ready and the week on the right. */}
      <div className={`duo${started ? " no-ready" : ""}`}>
        {!started && <div style={{ gridArea: "ready" }}><GetReady d={d} now={now} /></div>}
        <div style={{ gridArea: "log" }}><TodayLog d={d} now={now} /></div>
        <div style={{ gridArea: "week" }}><Week d={d} now={now} /></div>
      </div>
      <Goals d={d} now={now} />
      <Year d={d} now={now} />
    </div>
  );
}

const Block = ({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) => (
  <section className="block">
    <div className="block-head"><h2>{title}</h2>{note && <span className="sub">{note}</span>}</div>
    {children}
  </section>
);

function Alerts({ list }: { list: Alert[] }) {
  return (
    <div className="alerts" aria-label="Needs attention">
      {list.map((a) => (
        <div key={a.id} className={`alert alert-${a.tone}`} role={a.tone === "danger" ? "alert" : undefined}>
          <span style={{ flex: "none", marginTop: 2 }}><Icon name="alert" size={18} /></span>
          <div style={{ flex: 1 }}><b>{a.title}</b>{a.body && <p style={{ fontSize: 15 }}>{a.body}</p>}</div>
          {a.to && <Link to={a.to} className="btn btn-sm">{a.cta}</Link>}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ Before day 1 ------------------------------ */
function GetReady({ d, now }: { d: Data; now: ISODate }) {
  const update = useUpdate(); const s = d.settings; const n = daysBetween(now, s.startDate);
  const items = d.checklist.filter((c) => c.group === "first_steps"); const done = items.filter((c) => c.done).length;
  return (
    <Block title="Get ready" note={<>The plan starts {fmt(s.startDate, { weekday: "long", day: "numeric", month: "short" })}, in {n} day{n === 1 ? "" : "s"}</>}>
      <div className="card stack card-health">
        <div className="between"><p>Do these before day 1.</p><span className="chip">{done} of {items.length} done</span></div>
        <Bar value={done / items.length} tone="warm" label="First steps done" />
        <div className="ticks">
          {items.map((c) => <Tick key={c.id} on={c.done} onChange={(v) => update((x) => { x.checklist.find((y) => y.id === c.id)!.done = v; })}>{c.text}</Tick>)}
        </div>
        <Link to="/health" className="more-link">Record starting weight and waist<Icon name="arrow" size={18} /></Link>
      </div>
    </Block>
  );
}

/* ------------------------------ Today's log ------------------------------ */
function TodayLog({ d, now }: { d: Data; now: ISODate }) {
  const update = useUpdate(); const sch = scheduleFor(d, now); const log = d.logs[now]; const fast = sch.dayType === "fast";
  const set = (fn: (l: ReturnType<typeof ensureLog>) => void) => update((x) => fn(ensureLog(x, now)));
  const done = rulesDone(log); const all = done === RULES.length;

  const actions = [
    { key: "walk", icon: "walk" as const, label: fast ? "Easy walk" : "Walk", on: !!log?.walkDone, hint: "About 30 min",
      doneText: `Done · ${log?.walkMinutes ?? 30} min`, toggle: () => set((l) => { l.walkDone = !l.walkDone; if (l.walkDone) l.walkMinutes ??= 30; }) },
    ...(sch.strength ? [{ key: "workout", icon: "dumbbell" as const, label: "Workout", on: !!log?.workoutDone, hint: "20 min circuit",
      doneText: "Done", toggle: () => set((l) => { l.workoutDone = !l.workoutDone; }) }] : []),
    ...(fast ? [{ key: "fast", icon: "moon" as const, label: "Fast", on: !!log?.fastCompleted, hint: "Water, chaas, black coffee",
      doneText: "Completed", toggle: () => set((l) => { l.fastCompleted = !l.fastCompleted; }) }] : []),
  ];

  return (
    <Block title="Today's log" note="Tap to tick. It saves by itself.">
      <div className="card stack">
        <div className="actions">
          {actions.map((a) => (
            <button key={a.key} type="button" className="action" aria-pressed={a.on} onClick={a.toggle}>
              <span className="action-icon"><Icon name={a.icon} size={22} /></span>
              <span><b>{a.label}</b><small>{a.on ? a.doneText : a.hint}</small></span>
              <span className="action-check"><Check size={15} /></span>
            </button>
          ))}
        </div>
        {fast && (
          <details className="note">
            <summary>Fast-day rules</summary>
            <ul>{FAST_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          </details>
        )}
        <div className="divider" />
        <div className="between">
          <div><h3>Daily rules</h3><p className="sub" style={{ marginTop: 2 }}>{all ? "All 8 kept today. Well done." : `${done} of ${RULES.length} kept so far`}</p></div>
          <Ring className={all ? "celebrate" : ""} value={done / RULES.length} size={56} stroke={6}><span className="num" style={{ fontSize: 15 }}>{done}/{RULES.length}</span></Ring>
        </div>
        <div className="ticks">
          {RULES.map((r) => <Tick key={r.id} on={!!log?.rules?.[r.id]} onChange={(v) => set((l) => { l.rules[r.id] = v; })}>{r.text}</Tick>)}
        </div>
        <Link to="/log" className="more-link">Add water, sleep, study and a note<Icon name="arrow" size={18} /></Link>
      </div>
    </Block>
  );
}

/* ------------------------------ This week ------------------------------ */
function Week({ d, now }: { d: Data; now: ISODate }) {
  const ws = weekStats(d, now); const week = weekDates(now);
  return (
    <Block title="This week" note={`${fmt(week[0])} – ${fmt(week[6])}`}>
      <div className="card stack">
        <div className="week">
          {week.map((date) => {
            const sch = scheduleFor(d, date); const log = d.logs[date]; const isToday = date === now; const future = date > now;
            const kind = sch.dayType === "fast" ? "Fast" : sch.strength ? "Lift" : "Walk";
            const keyDone = sch.strength ? log?.workoutDone : sch.dayType === "fast" ? log?.fastCompleted : log?.walkDone;
            const label = `${fmt(date, { weekday: "long", day: "numeric", month: "short" })}: ${kind.toLowerCase()} day, ${rulesDone(log)} of ${RULES.length} rules`;
            const inner = (<>
              <span className="wd">{DAY_SHORT[sch.weekday]}</span>
              <Ring value={rulesPct(log)} size={34} stroke={4}><span style={{ fontSize: 11, fontWeight: 700 }}>{log ? rulesDone(log) : ""}</span></Ring>
              <span className={`wk ${sch.dayType}`}>{kind}</span>
              <span className="wcheck">{keyDone && <Icon name="check" size={14} />}</span>
            </>);
            return future
              ? <div key={date} className="day future" aria-label={label}>{inner}</div>
              : <Link key={date} to={isToday ? "/log" : `/log?date=${date}`} className={`day${isToday ? " is-today" : ""}`} aria-label={label}>{inner}</Link>;
          })}
        </div>
        <div className="facts">
          <div className="fact"><span className="label">Workouts</span><span className="num">{ws.workouts} of {ws.workoutTarget}</span></div>
          <div className="fact"><span className="label">Fasts</span><span className="num">{ws.fasts} of {ws.fastTarget}</span></div>
          <div className="fact"><span className="label">Rules kept</span><span className="num">{Math.round(ws.rulesAvg * 100)}%</span></div>
        </div>
        <p className="sub">Each ring is that day's 8 rules; a tick means the walk, workout or fast was done. Tap a past day to fill it in.</p>
      </div>
    </Block>
  );
}

/* ------------------------------ Goals ------------------------------ */
function GoalCard({ to, tone, icon, title, chip, chipTone = "", value, bar, barTone = "", text }: {
  to: string; tone: "health" | "money" | "career"; icon: "heart" | "coin" | "book"; title: string; chip: string; chipTone?: string;
  value: ReactNode; bar: number; barTone?: "" | "warm" | "ink"; text: string;
}) {
  return (
    <Link to={to} className={`card link-card goal-${tone} card-${tone}`}>
      <div className="goal-head"><h3><Icon name={icon} size={18} />{title}</h3><span className={`chip ${chipTone}`}>{chip}</span></div>
      <p className="num big-num">{value}</p>
      <Bar value={bar} tone={barTone} label={`${title} progress`} />
      <p className="sub">{text}</p>
      <span className="go">Open {title.toLowerCase()}<Icon name="arrow" size={16} /></span>
    </Link>
  );
}

function Goals({ d, now }: { d: Data; now: ISODate }) {
  const s = d.settings; const w = latest(d.measurements, "weight"); const cur = w?.value ?? s.startWeightKg;
  const p = pace(s, d.measurements); const goal = s.firstGoalKg[1];
  const ef = efBalance(d); const planEf = now < "2026-12-01" ? 0 : expectedEf(s, monthOf(now));
  const learn = overallLearnPct(d); const wk = planWeek(s, now);
  return (
    <Block title="Goals" note="Tap one to see the detail">
      <div className="grid-3">
        <GoalCard to="/health" tone="health" icon="heart" title="Weight" barTone="warm"
          chip={w ? p ?? "" : "No weigh-in yet"} chipTone={p === "Behind" ? "chip-warm" : w ? "chip-teal" : ""}
          value={<>{cur.toFixed(1)}<small>kg</small></>} bar={(s.startWeightKg - cur) / (s.startWeightKg - goal)}
          text={w ? `The plan says ${targetWeight(s, now).toFixed(1)} kg today. First goal: ${s.firstGoalKg[0]}–${goal} kg.`
            : `Starting weight is set to ${s.startWeightKg} kg; change it in Settings on day 1. First goal: ${s.firstGoalKg[0]}–${goal} kg.`} />
        <GoalCard to="/money" tone="money" icon="coin" title="Savings" barTone="ink"
          chip={ef >= planEf ? "On plan" : `${rs(planEf - ef)} to add`} chipTone={ef >= planEf ? "chip-teal" : "chip-warm"}
          value={rs(ef)} bar={ef / s.efMilestone.amount}
          text={`Emergency fund. Goal: ${rs(s.efMilestone.amount)} by July 2027. Plan for the end of this month: ${rs(planEf)}.`} />
        <GoalCard to="/learn" tone="career" icon="book" title="Learning"
          chip={wk === 0 ? "Starts 21 Dec" : wk > 16 ? "Finished" : `Week ${wk} of 16`} chipTone="chip-teal"
          value={<>{Math.round(learn * 100)}<small>%</small></>} bar={learn}
          text={`Concepts you can explain without notes. The plan expects ${Math.round(clamp(wk / 16) * 100)}% by now.`} />
      </div>
    </Block>
  );
}

/* ------------------------------ The year ------------------------------ */
function Year({ d, now }: { d: Data; now: ISODate }) {
  const s = d.settings; const days = Math.max(0, daysBetween(now, s.targetJoinDate));
  const status = (m: (typeof MILESTONES)[number]): MilestoneStatus =>
    d.milestoneStatus[m.id] ?? (now > m.endDate ? "done" : now >= m.startDate ? "in_progress" : "upcoming");
  const next = MILESTONES.find((m) => status(m) === "upcoming");
  const start = "2026-12-01"; const span = daysBetween(start, s.targetJoinDate);
  return (
    <Block title="The year" note="Switch jobs in mid-2027">
      <div className="card stack card-career">
        <div>
          <p className="num hero-num">{days}</p>
          <p className="sub" style={{ marginTop: 6 }}>days until the target join date, {fmt(s.targetJoinDate, { day: "numeric", month: "long", year: "numeric" })}</p>
        </div>
        <div>
          <div className="year-track" role="img" aria-label={`${Math.round(clamp(daysBetween(start, now) / span) * 100)}% of the way from December 2026 to the join date`}>
            <i style={{ width: `${clamp(daysBetween(start, now) / span) * 100}%` }} />
          </div>
          <div className="year-ends"><span>Dec 2026</span><span>{fmt(s.targetJoinDate, { month: "short", year: "numeric" })}</span></div>
        </div>
        <ol className="milestones">
          {MILESTONES.map((m) => {
            const st = status(m); const isNext = m.id === next?.id;
            return (
              <li key={m.id} className={`ms ms-${st}${isNext ? " ms-next" : ""}`}>
                <span className="ms-dot" aria-hidden="true" />
                <span className="ms-body"><span className="ms-when">{m.when}</span><span className="ms-title">{m.title}</span></span>
                <span className="ms-tag">
                  {st === "done" ? <span className="chip">Done</span> : st === "in_progress" ? <span className="chip chip-teal">Now</span>
                    : isNext ? <span className="chip chip-warm">In {daysBetween(now, m.startDate)} days</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
        <Link to="/career" className="more-link">Full career plan<Icon name="arrow" size={18} /></Link>
      </div>
    </Block>
  );
}
