import { useState } from "react";
import { Link } from "react-router-dom";
import { CartesianGrid, Line, LineChart, ReferenceArea, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Confirm, Icon, Num, Page, Section, Stat, Tick } from "../components/ui";
import { bmi, latest, lossBand, monthLoss, pace, rulesPct, series, targetWeight, walkStreak, weekStats } from "../lib/calc";
import { addDays, daysBetween, fmt, monthLabel, monthOf, monthsRange, parse, today, uid, weekStart } from "../lib/dates";
import { PROGRESSION, WARNING_SIGNS } from "../seed";
import { useData, useUpdate } from "../store";
import type { Data, ISODate, Measurement } from "../types";

const tip = { contentStyle: { background: "var(--surface)", border: "1px solid var(--line)", borderRadius: 10, color: "var(--ink)" }, labelStyle: { color: "var(--ink-3)" } };
const ts = (d: ISODate) => parse(d).getTime();
const tick = (t: number) => new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export default function Health() {
  const d = useData(); const update = useUpdate(); const now = today(); const s = d.settings;
  const [kind, setKind] = useState<Measurement["kind"]>("weight");
  const [date, setDate] = useState(now); const [value, setValue] = useState<number | undefined>();
  const weights = series(d.measurements, "weight"); const waists = series(d.measurements, "waist");
  const w = latest(d.measurements, "weight"); const p = pace(s, d.measurements);
  const ws = weekStats(d, now);
  const add = () => { if (!value || value <= 0) return; update((x) => { x.measurements = x.measurements.filter((m) => !(m.kind === kind && m.date === date)); x.measurements.push({ id: uid(), date, kind, value }); }); setValue(undefined); };

  const end = addDays(w && w.date > now ? w.date : now, 45);
  const chartEnd = end < "2027-04-30" ? "2027-04-30" : end;
  const weightData = [
    ...weights.map((m) => ({ t: ts(m.date), actual: m.value })),
    { t: ts(s.startDate), target: s.startWeightKg }, { t: ts(chartEnd), target: +targetWeight(s, chartEnd).toFixed(2) },
  ].sort((a, b) => a.t - b.t);
  const lo = Math.min(s.longTermKg[0], ...weights.map((m) => m.value)) - 1; const hi = Math.max(s.startWeightKg, ...weights.map((m) => m.value)) + 1;
  const months = monthsRange(monthOf(s.startDate), monthOf(now) > monthOf(s.startDate) ? monthOf(now) : monthOf(s.startDate));
  const monthNo = Math.min(3, Math.max(1, Math.floor(Math.max(0, daysBetween(s.startDate, now)) / 30.4) + 1));
  const first = d.checklist.filter((c) => c.group === "first_steps");

  return (
    <Page title="Health" kicker="2 kg a month, low effort" action={<Link to="/health/routine" className="btn"><Icon name="list" size={18} />Weekly routine</Link>}>
      <div className="grid-3">
        <div className="card card-health"><Stat label="Latest weight" value={w ? <>{w.value.toFixed(1)}<span style={{ fontSize: 18 }}> kg</span></> : "—"} note={w ? <>{fmt(w.date)} · BMI {bmi(w.value, s.heightCm).toFixed(1)} {p && <span className={`chip ${p === "Behind" ? "chip-warm" : "chip-teal"}`} style={{ marginLeft: 6 }}>{p}</span>}</> : "Add your first weigh-in below"} /></div>
        <div className="card card-health"><Stat label="Plan says today" value={<>{targetWeight(s, now).toFixed(1)}<span style={{ fontSize: 18 }}> kg</span></>} note={`First goal ${s.firstGoalKg[0]}-${s.firstGoalKg[1]} kg, then ${s.longTermKg[0]}-${s.longTermKg[1]} kg`} /></div>
        <div className="card card-health"><Stat label="Waist" value={waists.length ? <>{waists[waists.length - 1].value}<span style={{ fontSize: 18 }}> cm</span></> : "—"} note={`Target under ${s.waistTargetCm} cm · every 2 weeks`} /></div>
      </div>

      <Section title="Add a measurement" hint="Weight on Sundays, waist every 2 weeks at belly-button level.">
        <form className="row" style={{ alignItems: "flex-end" }} onSubmit={(e) => { e.preventDefault(); add(); }}>
          <div className="seg" role="group" aria-label="What to record">
            <button type="button" aria-pressed={kind === "weight"} onClick={() => setKind("weight")}>Weight</button>
            <button type="button" aria-pressed={kind === "waist"} onClick={() => setKind("waist")}>Waist</button>
          </div>
          <label className="field" style={{ width: 150 }}><span>{kind === "weight" ? "Kilograms" : "Centimetres"}</span><Num value={value} onChange={setValue} step={0.1} placeholder={kind === "weight" ? "e.g. 77.4" : "e.g. 94"} /></label>
          <label className="field"><span>Date</span><input className="input" type="date" value={date} max={now} onChange={(e) => setDate(e.target.value || now)} /></label>
          <button className="btn btn-primary" type="submit"><Icon name="plus" size={18} />Save</button>
        </form>
        {d.measurements.length > 0 && (
          <details><summary style={{ cursor: "pointer", minHeight: 32 }} className="sub">All entries ({d.measurements.length})</summary>
            <div className="stack" style={{ gap: 4, marginTop: 8 }}>
              {[...d.measurements].sort((a, b) => b.date.localeCompare(a.date)).map((m) => (
                <div key={m.id} className="between"><span>{fmt(m.date, { day: "numeric", month: "short", year: "numeric" })} · {m.kind} · <b>{m.value} {m.kind === "weight" ? "kg" : "cm"}</b></span>
                  <Confirm label={<Icon name="trash" size={16} />} confirmLabel="Delete" onConfirm={() => update((x) => { x.measurements = x.measurements.filter((y) => y.id !== m.id); })} /></div>
              ))}
            </div>
          </details>
        )}
      </Section>

      <Section title="Weight against the plan" hint="Solid line: my weigh-ins. Dashed: 2 kg a month. Shaded: first goal and long-term range.">
        <div style={{ height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weightData} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="t" type="number" scale="time" domain={[ts(s.startDate), ts(chartEnd)]} tickFormatter={tick} tickCount={6} stroke="var(--line)" />
              <YAxis domain={[Math.floor(lo), Math.ceil(hi)]} stroke="var(--line)" unit=" kg" width={64} />
              <ReferenceArea y1={s.firstGoalKg[0]} y2={s.firstGoalKg[1]} fill="var(--accent)" fillOpacity={0.14} label={{ value: "First goal", position: "insideTopLeft", fontSize: 12 }} />
              <ReferenceArea y1={s.longTermKg[0]} y2={s.longTermKg[1]} fill="var(--warm)" fillOpacity={0.1} label={{ value: "Long term", position: "insideBottomLeft", fontSize: 12 }} />
              <ReferenceLine x={ts(now)} stroke="var(--ink-3)" strokeDasharray="2 4" label={{ value: "Today", position: "top", fontSize: 12 }} />
              <Tooltip {...tip} labelFormatter={(t) => tick(Number(t))} formatter={(v, n) => [`${v} kg`, n === "actual" ? "Weigh-in" : "Plan"]} />
              <Line dataKey="target" stroke="var(--ink-3)" strokeDasharray="6 5" strokeWidth={2} dot={false} connectNulls isAnimationActive={false} />
              <Line dataKey="actual" stroke="var(--warm)" strokeWidth={3} dot={{ r: 4, fill: "var(--warm)" }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
        {!weights.length && <p className="sub">The line appears after the first weigh-in.</p>}
      </Section>

      <div className="grid-2">
        <Section title="Waist">
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={waists.map((m) => ({ t: ts(m.date), v: m.value }))} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="t" type="number" scale="time" domain={["dataMin", "dataMax"]} tickFormatter={tick} stroke="var(--line)" />
                <YAxis domain={[Math.min(s.waistTargetCm - 4, ...waists.map((m) => m.value - 2)), "dataMax + 2"]} stroke="var(--line)" unit=" cm" width={64} />
                <ReferenceLine y={s.waistTargetCm} stroke="var(--accent)" strokeDasharray="6 5" label={{ value: `Target ${s.waistTargetCm}`, position: "insideBottomRight", fontSize: 12 }} />
                <Tooltip {...tip} labelFormatter={(t) => tick(Number(t))} formatter={(v) => [`${v} cm`, "Waist"]} />
                <Line dataKey="v" stroke="var(--accent)" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Section>
        <Section title="Month by month">
          <div className="scroll"><table><thead><tr><th>Month</th><th className="r">Change</th><th>On pace?</th></tr></thead><tbody>
            {months.map((m) => { const loss = monthLoss(d.measurements, m); const band = loss === null ? null : lossBand(loss);
              return <tr key={m}><td>{monthLabel(m)}</td><td className="r">{loss === null ? "—" : `${loss >= 0 ? "−" : "+"}${Math.abs(loss).toFixed(1)} kg`}</td>
                <td>{band === null ? <span className="sub">Needs 2 weigh-ins</span> : <span className={`chip ${band === "green" ? "chip-teal" : band === "amber" ? "chip-warm" : "chip-danger"}`}>{band === "green" ? "Yes, 2 kg or more" : band === "amber" ? "Close, 1-2 kg" : "Under 1 kg"}</span>}</td></tr>; })}
          </tbody></table></div>
          {months.some((m) => { const l = monthLoss(d.measurements, m); return l !== null && l < 1; }) && (
            <div className="alert alert-warn"><div><b>A month under 1 kg: check these five</b><p>Sugar · snacks · portions · sleep · walking. Do NOT add fast days or crash diet.</p></div></div>
          )}
        </Section>
      </div>

      <Section title="Consistency">
        <div className="grid-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))" }}>
          <Stat label="Workouts this week" value={`${ws.workouts}/${ws.workoutTarget}`} />
          <Stat label="Fasts this week" value={`${ws.fasts}/${ws.fastTarget}`} />
          <Stat label="Walk streak" value={<>{walkStreak(d, now)}<span style={{ fontSize: 18 }}> days</span></>} />
          <Stat label="Rules this week" value={`${Math.round(ws.rulesAvg * 100)}%`} />
        </div>
        <Heat d={d} now={now} />
        <p className="sub">One square per day, darker when more daily rules were kept. This month's workout phase: <b>Month {monthNo}</b> — {PROGRESSION[monthNo - 1].text}.</p>
      </Section>

      <div className="grid-2">
        <Section title="First steps">
          <div className="stack" style={{ gap: 2 }}>{first.map((c) => <Tick key={c.id} on={c.done} onChange={(v) => update((x) => { x.checklist.find((y) => y.id === c.id)!.done = v; })}>{c.text}</Tick>)}</div>
        </Section>
        <Section title="Blood tests" hint="Puffiness plus weight gain is worth a thyroid check.">
          {d.bloodTests.map((b) => (
            <div key={b.id} className="stack" style={{ gap: 6 }}>
              <Tick on={b.done} onChange={(v) => update((x) => { const t = x.bloodTests.find((y) => y.id === b.id)!; t.done = v; if (v) t.date ??= now; })}>{b.label}</Tick>
              {b.done && <div className="row" style={{ paddingLeft: 12 }}>
                <input className="input" style={{ width: 160 }} type="date" value={b.date ?? ""} onChange={(e) => update((x) => { x.bloodTests.find((y) => y.id === b.id)!.date = e.target.value; })} aria-label={`${b.label} date`} />
                <input className="input" style={{ flex: "1 1 160px" }} value={b.resultNote ?? ""} onChange={(e) => update((x) => { x.bloodTests.find((y) => y.id === b.id)!.resultNote = e.target.value; })} placeholder="Result note" aria-label={`${b.label} result`} />
              </div>}
            </div>
          ))}
        </Section>
      </div>

      <div className="alert alert-danger" role="note"><span style={{ flex: "none", marginTop: 2 }}><Icon name="alert" /></span>
        <div><b>See a doctor if any of these appear</b><ul style={{ margin: "6px 0 0", paddingLeft: 20 }}>{WARNING_SIGNS.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </div>

      <Photos />
    </Page>
  );
}

function Heat({ d, now }: { d: Data; now: ISODate }) {
  const start = weekStart(addDays(now, -7 * 17)); const days = Array.from({ length: daysBetween(start, addDays(weekStart(now), 6)) + 1 }, (_, i) => addDays(start, i));
  return (
    <div className="scroll"><div className="heat" role="img" aria-label="Daily rules kept over the last 18 weeks">
      {days.map((x) => { const l = d.logs[x]; const pct = rulesPct(l); const lvl = !l ? 0 : pct >= 1 ? 4 : pct >= 0.75 ? 3 : pct >= 0.5 ? 2 : pct > 0 ? 1 : 0;
        return <i key={x} data-l={lvl} data-today={x === now ? "" : undefined} title={`${fmt(x)}: ${Math.round(pct * 100)}%`} style={{ opacity: x > now ? 0.35 : 1 }} />; })}
    </div></div>
  );
}

function Photos() {
  const d = useData(); const update = useUpdate(); const [note, setNote] = useState(""); const now = today();
  return (
    <Section title="Monthly photo log" hint="Take the photo on your phone; keep only a dated note here.">
      <form className="row" onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; update((x) => { x.photos.push({ id: uid(), date: now, note: note.trim() }); }); setNote(""); }}>
        <input className="input" style={{ flex: "1 1 240px" }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Photo taken. What do I notice?" aria-label="Photo note" />
        <button className="btn btn-primary" type="submit">Add note</button>
      </form>
      {[...d.photos].reverse().map((p) => <div key={p.id} className="between"><span><b>{fmt(p.date, { day: "numeric", month: "short", year: "numeric" })}</b> · {p.note}</span>
        <Confirm label={<Icon name="trash" size={16} />} confirmLabel="Delete" onConfirm={() => update((x) => { x.photos = x.photos.filter((y) => y.id !== p.id); })} /></div>)}
    </Section>
  );
}
