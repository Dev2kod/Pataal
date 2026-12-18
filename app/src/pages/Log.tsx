import { useSearchParams } from "react-router-dom";
import { Icon, Num, Page, Ring, Tick } from "../components/ui";
import { rulesDone, scheduleFor } from "../lib/calc";
import { DAY_NAMES, addDays, fmt, today } from "../lib/dates";
import { BREAKFASTS, RULES } from "../seed";
import { ensureLog, useData, useUpdate } from "../store";
import type { DailyLog } from "../types";

export default function Log() {
  const d = useData(); const update = useUpdate();
  const [params, setParams] = useSearchParams();
  const now = today(); const raw = params.get("date");
  const date = raw && /^\d{4}-\d{2}-\d{2}$/.test(raw) && raw <= now ? raw : now;
  const go = (x: string) => setParams(x === now ? {} : { date: x }, { replace: true });
  const sch = scheduleFor(d, date); const log: Partial<DailyLog> = d.logs[date] ?? {}; const fast = sch.dayType === "fast";
  const set = (fn: (l: DailyLog) => void) => update((x) => fn(ensureLog(x, date)));
  const done = rulesDone(d.logs[date]);

  return (
    <Page title={date === now ? "Today, in full" : fmt(date, { weekday: "long", day: "numeric", month: "short" })} back="/" backLabel="Today"
      kicker={date === now ? "Everything for today, including water, sleep and study. It saves as you tap." : "Filling in a past day. It saves as you tap."}
>
      <div className="card" style={{ padding: 10, display: "grid", gridTemplateColumns: "auto minmax(0, 1fr) auto", gap: 8, alignItems: "center" }}>
        <button type="button" className="btn" style={{ padding: 0, width: 44 }} onClick={() => go(addDays(date, -1))} aria-label="Day before" title="Day before"><Icon name="back" size={18} /></button>
        <label style={{ display: "grid", gap: 2, justifyItems: "center", textAlign: "center" }}>
          <span className="label">{date === now ? "Today" : DAY_NAMES[sch.weekday]} · tap to pick a date</span>
          <input className="input" style={{ width: "auto", textAlign: "center", minHeight: 40 }} type="date" value={date} max={now} onChange={(e) => e.target.value && go(e.target.value)} aria-label="Pick a date" />
        </label>
        <button type="button" className="btn" style={{ padding: 0, width: 44 }} disabled={date >= now} onClick={() => go(addDays(date, 1))} aria-label="Day after" title="Day after"><Icon name="arrow" size={18} /></button>
      </div>

      <section className="card card-health stack">
        <div className="between"><h2>Move and eat</h2><span className={`chip ${fast ? "chip-fast" : "chip-teal"}`}>{fast ? "Fast day" : "Eat normally"}</span></div>
        <div className="row" style={{ alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 220px" }}><Tick on={!!log.walkDone} onChange={(v) => set((l) => { l.walkDone = v; if (v) l.walkMinutes ??= 30; })}>Walk</Tick></div>
          <label className="field" style={{ width: 130 }}><span>Minutes</span><Num value={log.walkMinutes} onChange={(v) => set((l) => { l.walkMinutes = v; })} step={5} placeholder="e.g. 30" /></label>
        </div>
        {sch.strength && (
          <div className="row" style={{ alignItems: "flex-end" }}>
            <div style={{ flex: "1 1 220px" }}><Tick on={!!log.workoutDone} onChange={(v) => set((l) => { l.workoutDone = v; })}>Strength workout</Tick></div>
            <div className="field"><span>Rounds</span>
              <div className="seg" role="group" aria-label="Rounds">{[1, 2, 3].map((n) => <button key={n} type="button" aria-pressed={log.workoutRounds === n} onClick={() => set((l) => { l.workoutRounds = n; l.workoutDone = true; })}>{n}</button>)}</div>
            </div>
          </div>
        )}
        {fast && (<>
          <Tick on={!!log.fastCompleted} onChange={(v) => set((l) => { l.fastCompleted = v; })}>Fast completed</Tick>
          <Tick on={!!log.brokeFastGently} onChange={(v) => set((l) => { l.brokeFastGently = v; })}>Broke the fast gently (khichdi, dal or curd)</Tick>
          <Tick on={!!log.dizzyOnFast} onChange={(v) => set((l) => { l.dizzyOnFast = v; })}>Felt dizzy or shaky</Tick>
          {log.dizzyOnFast && <div className="alert alert-danger" role="alert"><b>Eat now. Never push through dizziness.</b></div>}
        </>)}
        {!fast && (
          <div className="field"><span>Breakfast</span>
            <div className="seg" role="group" aria-label="Breakfast">{BREAKFASTS.map((b) => <button key={b.id} type="button" aria-pressed={log.breakfast === b.id} onClick={() => set((l) => { l.breakfast = l.breakfast === b.id ? undefined : b.id; })}>{b.label}</button>)}</div>
          </div>
        )}
        <Tick on={!!log.counterSnacks} onChange={(v) => set((l) => { l.counterSnacks = v; })}>Ate counter snacks</Tick>
      </section>

      <section className="card stack" style={{ gap: 4 }}>
        <div className="between" style={{ marginBottom: 8 }}><div className="row" style={{ gap: 12 }}><Ring value={done / RULES.length} size={44} stroke={5}><span className="num" style={{ fontSize: 12 }}>{done}/{RULES.length}</span></Ring><h2>Daily rules</h2></div>
          <button type="button" className="btn btn-sm" onClick={() => set((l) => { const all = RULES.every((r) => l.rules[r.id]); for (const r of RULES) l.rules[r.id] = !all; })}>{done === RULES.length ? "Clear all" : "Tick all"}</button>
        </div>
        {RULES.map((r) => <Tick key={r.id} on={!!log.rules?.[r.id]} onChange={(v) => set((l) => { l.rules[r.id] = v; })}>{r.text}</Tick>)}
      </section>

      <section className="card stack">
        <h2>Water and sleep</h2>
        <div className="grid-2">
          <div className="field"><span>Water: {log.waterL ?? 0} L (target 2.5-3)</span>
            <input type="range" min={0} max={5} step={0.25} value={log.waterL ?? 0} onChange={(e) => set((l) => { l.waterL = Number(e.target.value); })} aria-label="Water in litres" style={{ width: "100%", height: 44, accentColor: "var(--accent)" }} />
          </div>
          <label className="field"><span>Sleep in hours (target 7-8)</span><Num value={log.sleepH} onChange={(v) => set((l) => { l.sleepH = v; })} step={0.5} max={14} placeholder="e.g. 7.5" /></label>
        </div>
      </section>

      <section className="card card-career stack">
        <h2>Study</h2>
        <div className="grid-2">
          <label className="field"><span>Present project (minutes)</span><Num value={log.studyOwn} onChange={(v) => set((l) => { l.studyOwn = v; })} step={5} placeholder="0" /></label>
          <label className="field"><span>New skill (minutes)</span><Num value={log.studyNew} onChange={(v) => set((l) => { l.studyNew = v; })} step={5} placeholder="0" /></label>
        </div>
        <Tick on={!!log.dsaDone} onChange={(v) => set((l) => { l.dsaDone = v; })}>DSA done (30 min)</Tick>
        <label className="field"><span>Note</span><textarea className="input" value={log.note ?? ""} onChange={(e) => set((l) => { l.note = e.target.value; })} placeholder="Anything worth remembering about today" /></label>
      </section>
    </Page>
  );
}
