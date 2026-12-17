import { useState } from "react";
import { Confirm, Icon, Num, Page, Section, Stat, Tick } from "../components/ui";
import { offerMath, offerMonthly, rs } from "../lib/calc";
import { daysBetween, fmt, today, uid } from "../lib/dates";
import { CAREER_FACTS, MILESTONES, PLANS } from "../seed";
import { useData, useUpdate } from "../store";
import type { AppStatus, Application, ChecklistItem, MilestoneStatus } from "../types";

const STAGES: AppStatus[] = ["applied", "screening", "interview", "offer", "rejected", "withdrawn"];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export default function Career() {
  const d = useData(); const update = useUpdate(); const now = today(); const s = d.settings;
  const status = (id: string, start: string, end: string): MilestoneStatus => d.milestoneStatus[id] ?? (now > end ? "done" : now >= start ? "in_progress" : "upcoming");
  const cycle: Record<MilestoneStatus, MilestoneStatus> = { upcoming: "in_progress", in_progress: "done", done: "upcoming" };
  const monthly = now >= s.salarySwitchDate ? PLANS[1].income : PLANS[0].income;

  return (
    <Page title="Career" kicker="Own every bullet, then switch in mid-2027">
      <div className="grid-3">
        <div className="card card-career"><Stat label="Days to join date" value={Math.max(0, daysBetween(now, s.targetJoinDate))} note={fmt(s.targetJoinDate, { day: "numeric", month: "long", year: "numeric" })} /></div>
        <div className="card card-career"><Stat label="Bond if leaving before Aug 2028" value={rs(s.bondAmount)} note="Last month's salary is planned to cover it" /></div>
        <div className="card card-career"><Stat label="Applications" value={d.applications.length} note={`${d.applications.filter((a) => a.status === "offer").length} offer(s) · ${d.applications.filter((a) => a.status === "interview").length} interviewing`} /></div>
      </div>

      <Section title="Timeline" hint="Status follows the calendar. Tap a status to set it yourself.">
        <ol style={{ listStyle: "none", margin: 0, padding: 0, position: "relative" }}>
          <span aria-hidden="true" style={{ position: "absolute", left: 11, top: 6, bottom: 6, width: 2, background: "var(--line)" }} />
          {MILESTONES.map((m) => { const st = status(m.id, m.startDate, m.endDate);
            return (
              <li key={m.id} style={{ position: "relative", paddingLeft: 40, paddingBottom: 18 }}>
                <span aria-hidden="true" style={{ position: "absolute", left: 3, top: 4, width: 18, height: 18, borderRadius: 99, border: "3px solid var(--accent)", background: st === "done" ? "var(--accent)" : st === "in_progress" ? "var(--accent-tint)" : "var(--surface)", boxShadow: st === "in_progress" ? "0 0 0 6px var(--accent-tint)" : undefined }} />
                <div className="between" style={{ alignItems: "flex-start" }}>
                  <div><p className="label">{m.when}</p><p style={{ fontWeight: st === "in_progress" ? 700 : 500 }}>{m.title}</p></div>
                  <button type="button" className={`chip ${st === "done" ? "chip-teal" : st === "in_progress" ? "chip-warm" : ""}`} style={{ border: 0, cursor: "pointer", minHeight: 32 }} onClick={() => update((x) => { x.milestoneStatus[m.id] = cycle[st]; })}>
                    {st === "in_progress" ? "In progress" : cap(st)}</button>
                </div>
              </li>
            ); })}
        </ol>
      </Section>

      <div className="grid-2">
        <Checklist group="hr" title="Confirm with HR" hint="Get every answer in writing." withAnswers />
        <Checklist group="resume" title="Resume fixes" />
      </div>

      <Apps />

      <Section title="Offer comparison" hint={`Take-home against my current ${rs(monthly)} a month in hand. Does the raise recover the ${rs(s.bondAmount)} bond?`}>
        {(() => {
          const offers = d.applications.flatMap((a) => { const o = offerMonthly(a); return o ? [{ a, o, m: offerMath(o.amount, monthly, s.bondAmount) }] : []; });
          if (!offers.length) return <p className="sub">Add a yearly CTC or a monthly take-home to an application to compare it here.</p>;
          return (<>
            <div className="scroll"><table style={{ minWidth: 600 }}><thead><tr><th>Company</th><th className="r">CTC / year</th><th className="r">Take-home / month</th><th className="r">Extra / month</th><th className="r">Bond paid back in</th><th>Covers bond</th></tr></thead><tbody>
              {offers.map(({ a, o, m }) => {
                const est = o.exact ? "" : " (or less)"; // CTC / 12 is gross, so the real figure is lower
                return <tr key={a.id}><td><b>{a.company}</b><br /><span className="sub">{a.role}</span></td>
                  <td className="r">{a.ctcOffered ? rs(a.ctcOffered) : "—"}</td>
                  <td className="r">{rs(o.amount)}{!o.exact && <><br /><span className="chip chip-warm" title="No take-home entered yet: this is CTC ÷ 12, which is before PF, tax and variable pay">CTC ÷ 12, gross</span></>}</td>
                  <td className="r" style={{ color: m.monthlyGain <= 0 ? "var(--danger-ink)" : undefined }}>{o.exact ? "" : "up to "}{rs(m.monthlyGain)}</td>
                  <td className="r">{a.coversBond ? "Covered" : Number.isFinite(m.monthsToRecoverBond) ? `${m.monthsToRecoverBond.toFixed(1)} months${est}` : "Never"}</td>
                  <td>{a.coversBond ? <span className="chip chip-teal">Yes</span> : <span className="chip">No</span>}</td></tr>; })}
            </tbody></table></div>
            {offers.some((x) => !x.o.exact) && <p className="sub">Rows marked "CTC ÷ 12, gross" overstate the gain: take-home is lower after PF, professional tax, income tax and variable pay. Enter the take-home from the offer letter's salary split for a true figure.</p>}
          </>);
        })()}
      </Section>

      <Section title="Facts"><ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>{CAREER_FACTS.map((x) => <li key={x}>{x}</li>)}</ul></Section>
    </Page>
  );
}

function Checklist({ group, title, hint, withAnswers }: { group: ChecklistItem["group"]; title: string; hint?: string; withAnswers?: boolean }) {
  const d = useData(); const update = useUpdate(); const items = d.checklist.filter((c) => c.group === group);
  const edit = (id: string, fn: (c: ChecklistItem) => void) => update((x) => fn(x.checklist.find((y) => y.id === id)!));
  return (
    <Section title={title} hint={hint} action={<span className="chip">{items.filter((c) => c.done).length}/{items.length}</span>}>
      <div className="stack" style={{ gap: 6 }}>
        {items.map((c) => (
          <div key={c.id} className="stack" style={{ gap: 4 }}>
            <Tick on={c.done} onChange={(v) => edit(c.id, (y) => { y.done = v; })}>{c.text}</Tick>
            {withAnswers && (c.done || c.answer) && (
              <div className="row" style={{ paddingLeft: 12 }}>
                <input className="input" style={{ flex: "1 1 200px" }} value={c.answer ?? ""} placeholder="HR's answer, as written" onChange={(e) => edit(c.id, (y) => { y.answer = e.target.value; y.answeredOn ??= today(); })} aria-label="Answer" />
                <input className="input" style={{ width: 160 }} type="date" value={c.answeredOn ?? ""} onChange={(e) => edit(c.id, (y) => { y.answeredOn = e.target.value; })} aria-label="Answered on" />
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

function Apps() {
  const d = useData(); const update = useUpdate(); const now = today();
  const blank = { company: "", role: "", source: "" };
  const [f, setF] = useState(blank); const [open, setOpen] = useState<string | null>(null);
  const edit = (id: string, fn: (a: Application) => void) => update((x) => fn(x.applications.find((y) => y.id === id)!));
  const max = Math.max(1, ...STAGES.slice(0, 4).map((st) => d.applications.filter((a) => a.status === st).length));
  return (
    <Section title="Applications" hint="From March 2027. Ask every offer to cover the bond as a joining bonus.">
      <form className="row" style={{ alignItems: "flex-end" }} onSubmit={(e) => { e.preventDefault(); if (!f.company.trim()) return; update((x) => { x.applications.unshift({ id: uid(), company: f.company.trim(), role: f.role.trim(), source: f.source.trim() || undefined, appliedOn: now, status: "applied" }); }); setF(blank); }}>
        <label className="field" style={{ flex: "1 1 160px" }}><span>Company</span><input className="input" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} /></label>
        <label className="field" style={{ flex: "1 1 160px" }}><span>Role</span><input className="input" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} placeholder="AI Engineer" /></label>
        <label className="field" style={{ flex: "1 1 120px" }}><span>Source</span><input className="input" value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} placeholder="LinkedIn, referral" /></label>
        <button className="btn btn-primary" type="submit"><Icon name="plus" size={18} />Add</button>
      </form>
      {d.applications.length > 0 && (
        <div className="stack" style={{ gap: 6 }} aria-label="Funnel">
          {STAGES.slice(0, 4).map((st) => { const n = d.applications.filter((a) => a.status === st).length;
            return <div key={st} style={{ display: "grid", gridTemplateColumns: "90px 1fr 30px", alignItems: "center", gap: 10 }}><span className="label">{cap(st)}</span>
              <span style={{ height: 22, borderRadius: 6, width: `${Math.max(3, (n / max) * 100)}%`, background: st === "offer" ? "var(--accent)" : "var(--warm)", opacity: 0.4 + 0.15 * STAGES.indexOf(st) }} /><b className="num">{n}</b></div>; })}
        </div>
      )}
      <div className="stack" style={{ gap: 8 }}>
        {d.applications.map((a) => (
          <div key={a.id} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 12 }}>
            <div className="between">
              <button type="button" onClick={() => setOpen(open === a.id ? null : a.id)} style={{ background: "none", border: 0, color: "inherit", textAlign: "left", cursor: "pointer", padding: 0, font: "inherit", minHeight: 40 }} aria-expanded={open === a.id}>
                <b>{a.company}</b> <span className="sub">· {a.role || "role"} · {fmt(a.appliedOn)}</span>
              </button>
              <select className="input" style={{ width: "auto" }} value={a.status} onChange={(e) => edit(a.id, (y) => { y.status = e.target.value as AppStatus; })} aria-label={`${a.company} status`}>{STAGES.map((st) => <option key={st} value={st}>{cap(st)}</option>)}</select>
            </div>
            {open === a.id && (
              <div className="stack" style={{ marginTop: 10 }}>
                <div className="row" style={{ alignItems: "flex-end" }}>
                  <label className="field" style={{ width: 170 }}><span>CTC offered / year</span><Num value={a.ctcOffered} step={10000} onChange={(v) => edit(a.id, (y) => { y.ctcOffered = v; })} placeholder="900000" /></label>
                  <label className="field" style={{ width: 190 }}><span>Take-home / month</span><Num value={a.inHandOffered} step={1000} onChange={(v) => edit(a.id, (y) => { y.inHandOffered = v; })} placeholder="From the salary split" /></label>
                  <div style={{ flex: "1 1 200px" }}><Tick on={!!a.coversBond} onChange={(v) => edit(a.id, (y) => { y.coversBond = v; })}>Covers the bond</Tick></div>
                </div>
                <textarea className="input" value={a.notes ?? ""} onChange={(e) => edit(a.id, (y) => { y.notes = e.target.value; })} placeholder="Notes: contacts, rounds, questions asked" aria-label="Notes" />
                <Confirm label="Delete application" confirmLabel="Delete for good" onConfirm={() => update((x) => { x.applications = x.applications.filter((y) => y.id !== a.id); })} />
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}
