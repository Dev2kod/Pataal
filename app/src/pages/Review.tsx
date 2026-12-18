import { useState } from "react";
import { Page, Section, Stat } from "../components/ui";
import { activePlan, actualSavings, blockPct, latest, monthLoss, plannedSavings, rs, series, weekStats, currentBlock } from "../lib/calc";
import { addDays, fmt, isoWeek, monthLabel, monthOf, monthsRange, today, uid, weekDates, weekStart } from "../lib/dates";
import { useData, useUpdate } from "../store";
import type { Review as R } from "../types";

export default function Review() {
  const d = useData(); const now = today(); const [kind, setKind] = useState<R["kind"]>("weekly");
  const [week, setWeek] = useState(weekStart(now)); const [month, setMonth] = useState(monthOf(now));
  return (
    <Page title="Review" kicker="Sunday: 5 minutes · 1st of the month: 10 minutes"
      action={<div className="seg" role="group" aria-label="Review type"><button type="button" aria-pressed={kind === "weekly"} onClick={() => setKind("weekly")}>Weekly</button><button type="button" aria-pressed={kind === "monthly"} onClick={() => setKind("monthly")}>Monthly</button></div>}>
      {kind === "weekly" ? <Weekly week={week} setWeek={setWeek} /> : <Monthly month={month} setMonth={setMonth} />}
      <Section title="Past reviews">
        {d.reviews.length ? [...d.reviews].sort((a, b) => b.period.localeCompare(a.period)).map((r) => (
          <details key={r.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: 8 }}>
            <summary style={{ cursor: "pointer", minHeight: 36, fontWeight: 600 }}>{r.kind === "weekly" ? `Week ${r.period}` : monthLabel(r.period)}</summary>
            <p><b>Went well:</b> {r.wentWell || "—"}</p><p><b>Slipped:</b> {r.slipped || "—"}</p><p><b>One change:</b> {r.change || "—"}</p>
          </details>
        )) : <p className="sub">No reviews yet.</p>}
      </Section>
    </Page>
  );
}

function Prompts({ kind, period }: { kind: R["kind"]; period: string }) {
  const d = useData(); const update = useUpdate(); const r = d.reviews.find((x) => x.kind === kind && x.period === period);
  const set = (k: "wentWell" | "slipped" | "change", v: string) => update((x) => {
    let y = x.reviews.find((z) => z.kind === kind && z.period === period);
    if (!y) { y = { id: uid(), kind, period, wentWell: "", slipped: "", change: "", createdOn: today() }; x.reviews.push(y); }
    y[k] = v;
  });
  return (
    <Section title="Three questions">
      {([["wentWell", "What went well?"], ["slipped", "What slipped?"], ["change", "One change for next " + (kind === "weekly" ? "week" : "month")]] as const).map(([k, q]) => (
        <label key={k} className="field"><span>{q}</span><textarea className="input" value={r?.[k] ?? ""} onChange={(e) => set(k, e.target.value)} /></label>
      ))}
    </Section>
  );
}

function Weekly({ week, setWeek }: { week: string; setWeek: (w: string) => void }) {
  const d = useData(); const ws = weekStats(d, week); const dates = weekDates(week);
  const w = series(d.measurements, "weight"); const inWeek = w.filter((m) => dates.includes(m.date)).at(-1);
  const before = w.filter((m) => m.date < dates[0]).at(-1);
  const b = currentBlock(dates[6]);
  return (<>
    <div className="card between" style={{ padding: 12 }}>
      <button type="button" className="btn btn-sm" onClick={() => setWeek(addDays(week, -7))}>← Earlier</button>
      <b>{fmt(dates[0])} – {fmt(dates[6])} <span className="sub">· {isoWeek(week)}</span></b>
      <button type="button" className="btn btn-sm" disabled={week >= weekStart(today())} style={{ opacity: week >= weekStart(today()) ? 0.4 : 1 }} onClick={() => setWeek(addDays(week, 7))}>Later →</button>
    </div>
    <Section title="The week, counted">
      <div className="grid-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))" }}>
        <Stat label="Workouts" value={`${ws.workouts}/${ws.workoutTarget}`} />
        <Stat label="Fasts" value={`${ws.fasts}/${ws.fastTarget}`} />
        <Stat label="Daily rules" value={`${Math.round(ws.rulesAvg * 100)}%`} note={`${ws.daysLogged} days logged`} />
        <Stat label="Weight change" value={inWeek && before ? `${(inWeek.value - before.value) > 0 ? "+" : ""}${(inWeek.value - before.value).toFixed(1)}` : "—"} note={inWeek ? `${inWeek.value} kg` : "No weigh-in"} />
        <Stat label="Study" value={`${ws.studyOwn + ws.studyNew}m`} note={`${ws.studyOwn} present · ${ws.studyNew} new skill`} />
        <Stat label="Block progress" value={b ? `${Math.round(blockPct(d, b) * 100)}%` : "—"} note={b?.label} />
      </div>
    </Section>
    <Prompts kind="weekly" period={isoWeek(week)} />
  </>);
}

function Monthly({ month, setMonth }: { month: string; setMonth: (m: string) => void }) {
  const d = useData(); const s = d.settings; const loss = monthLoss(d.measurements, month);
  const plan = activePlan(s, month + "-01"); const saved = actualSavings(d.monthActuals[month]);
  const waist = series(d.measurements, "waist").filter((m) => monthOf(m.date) === month).at(-1) ?? latest(d.measurements, "waist");
  return (<>
    <div className="card between" style={{ padding: 12 }}>
      <b>Month</b>
      <select className="input" style={{ width: "auto" }} value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Month">{monthsRange("2026-12", monthOf(today()) > "2026-12" ? monthOf(today()) : "2026-12").map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>
    </div>
    <Section title={monthLabel(month) + ", counted"}>
      <div className="grid-3" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
        <Stat label="Weight change" value={loss === null ? "—" : `−${loss.toFixed(1)} kg`} note={`Target −${s.targetLossPerMonthKg} kg`} tone={loss !== null && loss < 1 ? "var(--warm)" : undefined} />
        <Stat label="Waist" value={waist ? `${waist.value} cm` : "—"} note={`Target under ${s.waistTargetCm}`} />
        <Stat label="Saved" value={rs(saved)} note={`Plan ${rs(plannedSavings(plan))}`} />
      </div>
      {loss !== null && loss < 1 && <div className="alert alert-warn"><div><b>Under 1 kg this month</b><p>Check sugar, snacks, portions, sleep and walking. Do NOT add fast days or crash diet.</p></div></div>}
    </Section>
    <Prompts kind="monthly" period={month} />
  </>);
}
