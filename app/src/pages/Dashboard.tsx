import { Link } from "react-router-dom";
import { DEPTHS } from "../App";
import { Bar, Icon, Ring, Tick } from "../components/ui";
import { alerts } from "../lib/alerts";
import {
  activePlan, actualSavings, blockPct, clamp, conceptState, currentBlock, efBalance, expectedEf, latest, monthLoss,
  overallLearnPct, pace, planWeek, plannedSavings, rs, rulesDone, rulesPct, scheduleFor, series, targetWeight, weekStats,
} from "../lib/calc";
import { DAY_NAMES, DAY_SHORT, daysBetween, fmt, monthOf, today, weekDates } from "../lib/dates";
import { FAST_RULES, MILESTONES, RULES, TOPICS, WEEK_BLOCKS } from "../seed";
import { ensureLog, useData, useUpdate } from "../store";
import type { Data, Depth, ISODate } from "../types";

const ORDER: Depth[] = ["aakash", "zameen", "pataal"];
const SPAN_START = "2026-12-01"; const SPAN_END = "2027-08-31";
const pos = (d: ISODate) => clamp(daysBetween(SPAN_START, d) / daysBetween(SPAN_START, SPAN_END)) * 100;

export default function Dashboard() {
  const d = useData(); const update = useUpdate(); const now = today();
  const zoom = d.zoom; const list = alerts(d, now);
  const setZoom = (z: Depth) => update((x) => { x.zoom = z; });

  return (
    <div className="stack">
      <div className="shaft" role="group" aria-label="Choose how deep to look">
        {ORDER.map((z) => (
          <button key={z} type="button" className={`stratum s-${z}`} aria-pressed={zoom === z} onClick={() => setZoom(z)}>
            <span className="hi" aria-hidden="true">{DEPTHS[z].hi}</span>
            <span><b>{DEPTHS[z].name}</b><small>{DEPTHS[z].scope}</small></span>
            <span className="row" style={{ flexWrap: "nowrap" }}><span className="m">{DEPTHS[z].metres}</span><span className="cabin"><Icon name="down" size={16} /></span></span>
          </button>
        ))}
      </div>

      {list.length > 0 && (
        <div className="stack" style={{ gap: 8 }} aria-label="Alerts">
          {list.map((a) => (
            <div key={a.id} className={`alert alert-${a.tone}`} role={a.tone === "danger" ? "alert" : undefined}>
              <span style={{ flex: "none", marginTop: 2 }}><Icon name="alert" size={18} /></span>
              <div style={{ flex: 1 }}><b>{a.title}</b>{a.body && <p style={{ fontSize: 15 }}>{a.body}</p>}</div>
              {a.to && <Link to={a.to} className="btn btn-sm">{a.cta}</Link>}
            </div>
          ))}
        </div>
      )}

      <div key={zoom} className="stack dive">
        {zoom === "aakash" && <Aakash d={d} now={now} />}
        {zoom === "zameen" && <Zameen d={d} now={now} />}
        {zoom === "pataal" && <Pataal d={d} now={now} />}
      </div>

      {zoom !== "pataal" && (
        <button type="button" className="btn" style={{ justifySelf: "center" }} onClick={() => setZoom(ORDER[ORDER.indexOf(zoom) + 1])}>
          <Icon name="down" size={18} />Dive to {DEPTHS[ORDER[ORDER.indexOf(zoom) + 1]].name}
        </button>
      )}
    </div>
  );
}

/* ------------------------------ Aakash: the year ------------------------------ */
function Aakash({ d, now }: { d: Data; now: ISODate }) {
  const s = d.settings;
  const days = Math.max(0, daysBetween(now, s.targetJoinDate));
  const next = MILESTONES.find((m) => m.startDate > now && d.milestoneStatus[m.id] !== "done");
  const w = latest(d.measurements, "weight"); const cur = w?.value ?? s.startWeightKg;
  const goal = s.firstGoalKg[1]; const p = pace(s, d.measurements);
  const ef = efBalance(d); const learn = overallLearnPct(d); const wk = planWeek(s, now);

  // greedy lanes so overlapping phases never collide
  const lanes: typeof MILESTONES[] = [];
  for (const m of MILESTONES) {
    const lane = lanes.find((l) => l[l.length - 1].endDate < m.startDate);
    if (lane) lane.push(m); else lanes.push([m]);
  }
  const months = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

  return (
    <>
      <section className="card stack" style={{ gap: 22 }}>
        <div className="between" style={{ alignItems: "flex-end" }}>
          <div>
            <p className="label">Days until I join the new company</p>
            <p className="num hero-num">{days}</p>
            <p className="sub">Target {fmt(s.targetJoinDate, { month: "long", year: "numeric" })}{next ? ` · next: ${next.short} from ${fmt(next.startDate)}` : ""}</p>
          </div>
          <Link to="/career" className="btn">Career timeline</Link>
        </div>
        <div>
          <div className="ribbon">
            <div className="track">
              <div className="fill" style={{ width: `${pos(now)}%` }} />
              <div className="now" style={{ left: `${pos(now)}%` }}>Today</div>
            </div>
            <div className="stops">{months.map((m) => <span key={m}>{m}</span>)}</div>
          </div>
          <div style={{ marginTop: 10 }}>
            {lanes.map((lane, i) => (
              <div className="lane" key={i}>
                {lane.map((m) => {
                  const done = d.milestoneStatus[m.id] === "done" || now > m.endDate;
                  const cur = now >= m.startDate && now <= m.endDate;
                  return <Link key={m.id} to="/career" title={m.title} className={cur ? "cur" : done ? "done" : ""} style={{ left: `${pos(m.startDate)}%`, width: `${Math.max(7, pos(m.endDate) - pos(m.startDate))}%` }}>{m.short}</Link>;
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid-3">
        <Link to="/health" className="card card-health stack" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="between"><h3>Health</h3>{p ? <span className={`chip ${p === "Behind" ? "chip-warm" : "chip-teal"}`}>{p}</span> : <span className="chip">No weigh-in yet</span>}</div>
          <p className="num big-num">{cur.toFixed(1)}<span style={{ fontSize: 18 }}> kg</span></p>
          <Bar value={(s.startWeightKg - cur) / (s.startWeightKg - goal)} tone="warm" label="Progress to first goal" />
          <p className="sub">{s.startWeightKg} kg at the start → first goal {s.firstGoalKg[0]}-{s.firstGoalKg[1]} kg. Plan says {targetWeight(s, now).toFixed(1)} kg today.</p>
        </Link>
        <Link to="/money" className="card card-money stack" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="between"><h3>Money</h3><span className="chip">{Math.round((ef / s.efMilestone.amount) * 100)}% of the fund</span></div>
          <p className="num big-num">{rs(ef)}</p>
          <Bar value={ef / s.efMilestone.amount} tone="ink" label="Emergency fund progress" />
          <p className="sub">Emergency fund → {rs(s.efMilestone.amount)} by {fmt(s.efMilestone.date, { month: "short", year: "numeric" })}. Plan says {rs(now < "2026-12-01" ? 0 : expectedEf(s, monthOf(now)))} by the end of this month.</p>
        </Link>
        <Link to="/learn" className="card card-career stack" style={{ textDecoration: "none", color: "inherit" }}>
          <div className="between"><h3>Career</h3><span className="chip chip-teal">{wk === 0 ? "Starts 21 Dec" : wk > 16 ? "Plan finished" : `Week ${wk} of 16`}</span></div>
          <p className="num big-num">{Math.round(learn * 100)}<span style={{ fontSize: 18 }}>%</span></p>
          <Bar value={learn} label="Concepts I can explain" />
          <p className="sub">of every concept I can explain without notes. Plan pace: {Math.round(clamp(wk / 16) * 100)}%.</p>
        </Link>
      </div>

      <section className="card stack">
        <h2>The 16 weeks</h2>
        <div className="stack" style={{ gap: 10 }}>
          {WEEK_BLOCKS.map((b) => {
            const pct = blockPct(d, b); const cur = now >= b.start && now <= b.end;
            return (
              <Link key={b.id} to="/learn" style={{ display: "grid", gridTemplateColumns: "92px 1fr 44px", gap: 10, alignItems: "center", textDecoration: "none", color: "inherit" }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: cur ? "var(--accent-dark)" : "var(--ink-3)" }}>{b.label}</span>
                <span><span style={{ fontSize: 14, fontWeight: cur ? 700 : 500, display: "block", marginBottom: 4 }}>{b.focus}</span><Bar value={b.topicIds.length ? pct : 0} /></span>
                <span className="num" style={{ fontSize: 15, textAlign: "right" }}>{b.topicIds.length ? `${Math.round(pct * 100)}%` : "—"}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}

/* ------------------------------ Zameen: week and month ------------------------------ */
function Zameen({ d, now }: { d: Data; now: ISODate }) {
  const s = d.settings; const ws = weekStats(d, now); const week = weekDates(now);
  const month = monthOf(now); const plan = activePlan(s, now);
  const loss = monthLoss(d.measurements, month);
  const saved = actualSavings(d.monthActuals[month]); const target = plannedSavings(plan);
  const b = currentBlock(now); const study = ws.studyOwn + ws.studyNew;
  const monthWeights = series(d.measurements, "weight").filter((m) => monthOf(m.date) === month);

  return (
    <>
      <section className="card stack">
        <div className="between"><h2>This week</h2><span className="sub">{fmt(week[0])} – {fmt(week[6])}</span></div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6 }}>
          {week.map((date) => {
            const sch = scheduleFor(d, date); const log = d.logs[date]; const isToday = date === now; const pct = rulesPct(log);
            return (
              <Link key={date} to={`/log?date=${date}`} aria-label={`${fmt(date, { weekday: "long", day: "numeric", month: "short" })}: ${sch.dayType === "fast" ? "fast day" : "eat normally"}, ${rulesDone(log)} of ${RULES.length} rules`}
                style={{ display: "grid", justifyItems: "center", gap: 6, padding: "10px 2px", borderRadius: 12, textDecoration: "none", color: "inherit", background: isToday ? "var(--accent-tint)" : "var(--surface-muted)", border: isToday ? "2px solid var(--accent)" : "2px solid transparent", opacity: date > now ? 0.6 : 1 }}>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{DAY_SHORT[sch.weekday]}</span>
                <Ring value={pct} size={34} stroke={5}><span style={{ fontSize: 11, fontWeight: 700 }}>{log ? rulesDone(log) : ""}</span></Ring>
                <span style={{ fontSize: 10, fontWeight: 700, color: sch.dayType === "fast" ? "var(--warm-dark)" : "var(--ink-3)" }}>{sch.dayType === "fast" ? "FAST" : sch.strength ? "LIFT" : "WALK"}</span>
                <span style={{ height: 14, color: "var(--accent)" }}>{(sch.strength ? log?.workoutDone : sch.dayType === "fast" ? log?.fastCompleted : log?.walkDone) && <Icon name="check" size={14} />}</span>
              </Link>
            );
          })}
        </div>
        <p className="sub">Each ring is the daily rules. Tap a day to log or fix it.</p>
      </section>

      <div className="grid-2">
        <section className="card card-health stack">
          <h3>Body this week</h3>
          <div className="grid-3" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            <Mini label="Workouts" value={`${ws.workouts}/${ws.workoutTarget}`} pct={ws.workouts / ws.workoutTarget} />
            <Mini label="Fasts" value={`${ws.fasts}/${ws.fastTarget}`} pct={ws.fasts / ws.fastTarget} />
            <Mini label="Rules" value={`${Math.round(ws.rulesAvg * 100)}%`} pct={ws.rulesAvg} />
          </div>
          <div>
            <div className="between"><span className="label">Weight change in {fmt(now, { month: "long" })}</span><b className="num">{loss === null ? "—" : `${loss >= 0 ? "−" : "+"}${Math.abs(loss).toFixed(1)} kg`} / −{s.targetLossPerMonthKg} kg</b></div>
            <div style={{ marginTop: 6 }}><Bar value={(loss ?? 0) / s.targetLossPerMonthKg} tone="warm" label="Monthly weight loss" /></div>
            {monthWeights.length < 2 && <p className="sub" style={{ marginTop: 6 }}>Needs two weigh-ins this month. <Link to="/health">Add one</Link></p>}
          </div>
        </section>

        <section className="card card-money stack">
          <h3>Money in {fmt(now, { month: "long" })}</h3>
          <div>
            <div className="between"><span className="label">Saved so far (SIP + emergency fund)</span><b className="num">{rs(saved)} / {rs(target)}</b></div>
            <div style={{ marginTop: 6 }}><Bar value={saved / target} tone="ink" label="Savings this month" /></div>
          </div>
          <p className="sub">Budget in use: {plan.label} ({rs(plan.income)}). Savings rate planned: {Math.round((target / plan.income) * 100)}%.</p>
          <Link to="/money" className="btn btn-sm" style={{ justifySelf: "start" }}>Enter this month's actuals</Link>
        </section>

        <section className="card card-career stack">
          <div className="between"><h3>{b ? b.label : planWeek(s, now) === 0 ? "Learning starts 21 Dec" : "Learning plan finished"}</h3>{b && <span className="chip chip-teal">{daysBetween(now, b.end)} days left</span>}</div>
          {b ? (<>
            <p>{b.focus}</p>
            <Bar value={blockPct(d, b)} label="Block progress" />
            <div className="row">{b.topicIds.map((id) => <Link key={id} to={`/learn/${id}`} className="chip chip-teal" style={{ textDecoration: "none" }}>{TOPICS.find((t) => t.id === id)?.title}</Link>)}</div>
          </>) : <p className="sub">First block: {WEEK_BLOCKS[0].focus}. <Link to="/learn">See the plan</Link></p>}
        </section>

        <section className="card card-career stack">
          <h3>Study this week</h3>
          <p className="num big-num">{study}<span style={{ fontSize: 18 }}> min</span></p>
          <div style={{ display: "flex", height: 14, borderRadius: 99, overflow: "hidden", background: "var(--surface-muted)" }} role="img" aria-label={`Own resume ${ws.studyOwn} minutes, new skills ${ws.studyNew} minutes`}>
            <i style={{ width: `${study ? (ws.studyOwn / study) * 100 : 0}%`, background: "var(--accent)" }} />
            <i style={{ width: `${study ? (ws.studyNew / study) * 100 : 0}%`, background: "var(--warm)" }} />
          </div>
          <p className="sub">Own resume {study ? Math.round((ws.studyOwn / study) * 100) : 0}% · new skills {study ? Math.round((ws.studyNew / study) * 100) : 0}% · target 70 / 30 · DSA on {ws.dsaDays} day{ws.dsaDays === 1 ? "" : "s"}</p>
        </section>
      </div>
    </>
  );
}

const Mini = ({ label, value, pct }: { label: string; value: string; pct: number }) => (
  <div style={{ display: "grid", justifyItems: "center", gap: 6 }}>
    <Ring value={pct} size={76} stroke={8} tone="warm"><span className="num" style={{ fontSize: 17 }}>{value}</span></Ring>
    <span className="label">{label}</span>
  </div>
);

/* ------------------------------ Pataal: today ------------------------------ */
function Pataal({ d, now }: { d: Data; now: ISODate }) {
  const update = useUpdate(); const sch = scheduleFor(d, now); const log = d.logs[now]; const fast = sch.dayType === "fast";
  const set = (fn: (l: ReturnType<typeof ensureLog>) => void) => update((x) => fn(ensureLog(x, now)));
  const done = rulesDone(log); const b = currentBlock(now) ?? WEEK_BLOCKS[0];
  const nextConcepts = b.topicIds.flatMap((id) => (TOPICS.find((t) => t.id === id)?.concepts ?? []).filter((c) => conceptState(d.topics[id], c.id) !== "can_explain").map((c) => ({ id, c }))).slice(0, 3);

  return (
    <>
      <section className="card stack">
        <div className="between" style={{ alignItems: "flex-start" }}>
          <div>
            <p className="label">{fmt(now, { day: "numeric", month: "long", year: "numeric" })}</p>
            <h1 style={{ fontSize: "clamp(40px, 9vw, 72px)" }}>{DAY_NAMES[sch.weekday]}</h1>
            <div className="row" style={{ marginTop: 10 }}>
              <span className={`chip ${fast ? "chip-fast" : "chip-teal"}`}>{fast ? "Fast day" : "Eat normally"}</span>
              <span className="chip">{sch.activity}</span>
            </div>
          </div>
          <Ring value={done / RULES.length} size={112}><span><span className="num" style={{ fontSize: 30 }}>{done}/{RULES.length}</span><br /><span className="label">rules</span></span></Ring>
        </div>
        <div className="row">
          <button type="button" className={`btn ${log?.walkDone ? "btn-on" : "btn-primary"}`} onClick={() => set((l) => { l.walkDone = !l.walkDone; if (l.walkDone) l.walkMinutes ??= 30; })}>{log?.walkDone && <Icon name="check" size={18} />}{log?.walkDone ? "Walk done" : "Mark walk done"}</button>
          {sch.strength && <button type="button" className={`btn ${log?.workoutDone ? "btn-on" : "btn-primary"}`} onClick={() => set((l) => { l.workoutDone = !l.workoutDone; })}>{log?.workoutDone && <Icon name="check" size={18} />}{log?.workoutDone ? "Workout done" : "Mark workout done"}</button>}
          {fast && <button type="button" className={`btn ${log?.fastCompleted ? "btn-on" : "btn-primary"}`} onClick={() => set((l) => { l.fastCompleted = !l.fastCompleted; })}>{log?.fastCompleted && <Icon name="check" size={18} />}{log?.fastCompleted ? "Fast completed" : "Fast completed?"}</button>}
          <Link to="/log" className="btn">Full log</Link>
        </div>
        {fast && (
          <details style={{ background: "var(--warm-tint)", borderRadius: 12, padding: "12px 16px" }}>
            <summary style={{ cursor: "pointer", fontWeight: 600, minHeight: 28 }}>Fast-day rules</summary>
            <ul style={{ margin: "8px 0 0", paddingLeft: 20 }}>{FAST_RULES.map((r) => <li key={r}>{r}</li>)}</ul>
          </details>
        )}
      </section>

      <div className="grid-2">
        <section className="card card-health stack" style={{ gap: 4 }}>
          <h3 style={{ marginBottom: 8 }}>Daily rules</h3>
          {RULES.map((r) => <Tick key={r.id} on={!!log?.rules?.[r.id]} onChange={(v) => set((l) => { l.rules[r.id] = v; })}>{r.text}</Tick>)}
        </section>
        <section className="card card-career stack">
          <h3>Study next</h3>
          <p className="sub">{b.label}: {b.focus}</p>
          {nextConcepts.length ? nextConcepts.map(({ id, c }) => (
            <Link key={id + c.id} to={`/learn/${id}`} style={{ display: "flex", gap: 10, padding: "10px 12px", borderRadius: 12, background: "var(--surface-muted)", textDecoration: "none", color: "inherit" }}>
              <span style={{ color: "var(--accent)", flex: "none", marginTop: 2 }}><Icon name={conceptState(d.topics[id], c.id) === "learning" ? "half" : "dot"} size={16} /></span>
              <span><span style={{ display: "block", fontWeight: 600 }}>{c.text}</span><span className="sub">{TOPICS.find((t) => t.id === id)?.title}</span></span>
            </Link>
          )) : <p>Every concept in this block passes the test. <Link to="/learn">Pick the next block</Link></p>}
          <div className="row">
            <Link to="/quiz" className="btn btn-sm">Take the quiz</Link>
            <Link to="/learn" className="btn btn-sm">All topics</Link>
          </div>
        </section>
      </div>
    </>
  );
}
