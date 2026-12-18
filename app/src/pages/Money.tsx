import { useState } from "react";
import { Bar, Confirm, Icon, Num, Page, Section, Stat, Tick } from "../components/ui";
import { CATEGORIES, EXIT_LINES, activePlan, actualSavings, actualTotal, efBalance, exitCover, expectedEf, planTotal, plannedSavings, rs, savingsRate } from "../lib/calc";
import { fmt, monthLabel, monthOf, monthsRange, today, uid } from "../lib/dates";
import { MONEY_DECISIONS, PLANS } from "../seed";
import { useData, useUpdate } from "../store";

export default function Money() {
  const d = useData(); const update = useUpdate(); const now = today(); const s = d.settings;
  const [month, setMonth] = useState(monthOf(now));
  const plan = activePlan(s, month + "-01"); const act = d.monthActuals[month];
  const ef = efBalance(d);
  const months = monthsRange("2026-12", "2027-12");
  const setLine = (id: string, v: number | undefined) => update((x) => { const a = (x.monthActuals[month] ??= { lines: {} }); if (v === undefined) delete a.lines[id]; else a.lines[id] = v; });
  const income = act?.income ?? plan.income;
  const cover = exitCover(ef, PLANS[1]);

  return (
    <Page title="Money" kicker="Save Rs 18,000 a month from Feb 2027">
      <div className="grid-3">
        <div className="card card-money stack">
          <Stat label="Emergency fund" value={rs(ef)} note={`Plan: ${rs(expectedEf(s, monthOf(now) < "2026-12" ? "2026-12" : monthOf(now)))} by the end of ${fmt(now, { month: "long" })}`} />
          <div><div className="between sub"><span>To {rs(s.efMilestone.amount)} by Jul 2027</span><span>{Math.round((ef / s.efMilestone.amount) * 100)}%</span></div><Bar value={ef / s.efMilestone.amount} tone="ink" /></div>
          <div><div className="between sub"><span>To 3 months ({rs(s.efTarget[0])}+)</span><span>{Math.round((ef / s.efTarget[0]) * 100)}%</span></div><Bar value={ef / s.efTarget[0]} /></div>
        </div>
        <div className="card card-money"><Stat label="Budget in use" value={rs(activePlan(s, now).income)} note={`${activePlan(s, now).label}. Switches to ${rs(PLANS[1].income)} on ${fmt(s.salarySwitchDate, { day: "numeric", month: "short", year: "numeric" })}.`} /></div>
        <div className={`card card-money`}>
          <Stat label="Exit month covered?" value={cover.covered ? "Yes" : "Not yet"} tone={cover.covered ? "var(--accent)" : "var(--warm)"}
            note={cover.covered ? `The fund covers ${rs(cover.cost)} of bills plus a 50% buffer.` : `Needs ${rs(cover.needed)} (bills ${rs(cover.cost)} × 1.5). Short by ${rs(cover.shortBy)}.`} />
        </div>
      </div>

      <Section title="Planned vs actual" hint="Enter what really went out. Savings rows are shaded; overspend shows in red."
        action={<select className="input" style={{ width: "auto" }} value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Month">{months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}</select>}>
        <div className="row"><span className="chip">{plan.label} plan · {rs(plan.income)}</span>
          <label className="row sub" style={{ gap: 8 }}>Income received <span style={{ width: 130 }}><Num value={act?.income} placeholder={String(plan.income)} onChange={(v) => update((x) => { (x.monthActuals[month] ??= { lines: {} }).income = v; })} ariaLabel="Income received" /></span></label>
        </div>
        <div className="scroll only-wide"><table style={{ minWidth: 480 }}><thead><tr><th>Item</th><th className="r">Planned</th><th className="r" style={{ width: 130 }}>Actual</th><th className="r">Difference</th></tr></thead><tbody>
          {CATEGORIES.map((c) => { const pl = plan.lines[c.id] ?? 0; const a = act?.lines[c.id]; const diff = a === undefined ? null : a - pl;
            const over = diff !== null && (c.kind === "saving" ? diff < 0 : diff > 0);
            return <tr key={c.id} style={{ background: c.kind === "saving" ? "var(--accent-tint)" : undefined }}>
              <td>{c.label}</td><td className="r">{rs(pl)}</td>
              <td className="r"><Num value={a} onChange={(v) => setLine(c.id, v)} step={100} placeholder="—" ariaLabel={`${c.label} actual`} /></td>
              <td className="r" style={{ color: over ? "var(--danger-ink)" : undefined, fontWeight: over ? 700 : 400 }}>{diff === null ? "" : `${diff > 0 ? "+" : diff < 0 ? "−" : ""}${rs(Math.abs(diff)).replace("Rs ", "Rs ")}`}{over && " ⚠"}</td></tr>; })}
          <tr><td><b>Total</b></td><td className="r"><b>{rs(planTotal(plan))}</b></td><td className="r"><b>{act ? rs(actualTotal(act)) : "—"}</b></td><td /></tr>
        </tbody></table></div>
        {/* phones: one line per item, no sideways scrolling */}
        <div className="budget-list only-narrow">
          {CATEGORIES.map((c) => { const pl = plan.lines[c.id] ?? 0; const a = act?.lines[c.id]; const diff = a === undefined ? null : a - pl;
            const over = diff !== null && (c.kind === "saving" ? diff < 0 : diff > 0);
            return <label key={c.id} className={`budget-item${c.kind === "saving" ? " saving" : ""}`}>
              <span>{c.label}<small>Planned {rs(pl)}</small></span>
              <Num value={a} onChange={(v) => setLine(c.id, v)} step={100} placeholder="Actual" ariaLabel={`${c.label} actual`} />
              {diff !== null && diff !== 0 && <span className={`chip ${over ? "chip-danger" : "chip-teal"}`}>{diff > 0 ? "+" : "−"}{rs(Math.abs(diff))} {c.kind === "saving" ? (over ? "less saved" : "more saved") : (over ? "over" : "under")}</span>}
            </label>; })}
          <div className="budget-item" style={{ borderBottom: 0 }}><b>Total</b><b className="num" style={{ textAlign: "right" }}>{act ? rs(actualTotal(act)) : "—"}<small>of {rs(planTotal(plan))}</small></b></div>
        </div>
        <div className="grid-2">
          <div><div className="between"><span className="label">Saved (SIP + fund)</span><b className="num">{rs(actualSavings(act))} / {rs(plannedSavings(plan))}</b></div><Bar value={actualSavings(act) / plannedSavings(plan)} tone="ink" /></div>
          <div><div className="between"><span className="label">Savings rate</span><b className="num">{Math.round(savingsRate(actualSavings(act), income) * 100)}% <span className="sub">(plan {Math.round(savingsRate(plannedSavings(plan), plan.income) * 100)}%)</span></b></div><Bar value={savingsRate(actualSavings(act), income) / 0.4} /></div>
        </div>
        <button type="button" className="btn btn-sm" style={{ justifySelf: "start" }} onClick={() => update((x) => { x.monthActuals[month] = { income: x.monthActuals[month]?.income, lines: { ...plan.lines } }; })}>Fill actuals with the plan, then edit</button>
      </Section>

      <div className="grid-2">
        <Fund />
        <Section title="Exit-month planner" hint="My last salary goes to the bond. These bills still need paying that month.">
          <div className="stack" style={{ gap: 6 }}>
            {EXIT_LINES.map((id) => <div key={id} className="between"><span>{CATEGORIES.find((c) => c.id === id)?.label}</span><span className="num">{rs(PLANS[1].lines[id])}</span></div>)}
            <div className="between" style={{ borderTop: "1px solid var(--line)", paddingTop: 8 }}><b>Bills that month</b><b className="num">{rs(cover.cost)}</b></div>
            <div className="between"><span>With a 50% buffer for the new first payday</span><b className="num">{rs(cover.needed)}</b></div>
          </div>
          <div className={`alert ${cover.covered ? "alert-info" : "alert-warn"}`}><b>{cover.covered ? "The emergency fund covers the exit month." : `Fund is ${rs(cover.shortBy)} short of the exit month.`}</b></div>
        </Section>
      </div>

      <div className="grid-2">
        <Section title="Money checklist">
          <div className="stack" style={{ gap: 2 }}>{d.checklist.filter((c) => c.group === "money").map((c) => <Tick key={c.id} on={c.done} onChange={(v) => update((x) => { x.checklist.find((y) => y.id === c.id)!.done = v; })}>{c.text}</Tick>)}</div>
        </Section>
        <Section title="Decisions made">
          <ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>{MONEY_DECISIONS.map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="scroll"><table><thead><tr><th>Budget</th><th className="r">Now</th><th className="r">From Feb 2027</th></tr></thead><tbody>
            {CATEGORIES.map((c) => <tr key={c.id}><td>{c.label}</td><td className="r">{PLANS[0].lines[c.id].toLocaleString("en-IN")}</td><td className="r">{PLANS[1].lines[c.id].toLocaleString("en-IN")}</td></tr>)}
            <tr><td><b>Total</b></td><td className="r"><b>{planTotal(PLANS[0]).toLocaleString("en-IN")}</b></td><td className="r"><b>{planTotal(PLANS[1]).toLocaleString("en-IN")}</b></td></tr>
          </tbody></table></div>
        </Section>
      </div>
    </Page>
  );
}

function Fund() {
  const d = useData(); const update = useUpdate(); const now = today();
  const [amount, setAmount] = useState<number | undefined>(); const [date, setDate] = useState(now); const [note, setNote] = useState(""); const [out, setOut] = useState(false);
  let run = 0; const rows = [...d.fundEntries].sort((a, b) => a.date.localeCompare(b.date)).map((e) => ({ ...e, bal: (run += e.amount) })).reverse();
  return (
    <Section title="Emergency fund ledger" hint="Deposits and withdrawals; the balance is the sum.">
      <form className="stack" onSubmit={(e) => { e.preventDefault(); if (!amount) return; update((x) => { x.fundEntries.push({ id: uid(), date, amount: out ? -Math.abs(amount) : Math.abs(amount), note: note.trim() || undefined }); }); setAmount(undefined); setNote(""); }}>
        <div className="row" style={{ alignItems: "flex-end" }}>
          <div className="seg" role="group" aria-label="Direction"><button type="button" aria-pressed={!out} onClick={() => setOut(false)}>Deposit</button><button type="button" aria-pressed={out} onClick={() => setOut(true)}>Withdraw</button></div>
          <label className="field" style={{ width: 130 }}><span>Amount</span><Num value={amount} onChange={setAmount} step={500} placeholder={d.fundEntries.length ? "e.g. 10500" : "e.g. 2500"} /></label>
          <label className="field"><span>Date</span><input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value || now)} /></label>
        </div>
        <div className="row"><input className="input" style={{ flex: "1 1 200px" }} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" aria-label="Note" /><button className="btn btn-primary" type="submit"><Icon name="plus" size={18} />Add</button></div>
      </form>
      <div className="stack" style={{ gap: 4 }}>
        {rows.map((e) => <div key={e.id} className="between"><span>{fmt(e.date)} · <b style={{ color: e.amount < 0 ? "var(--danger-ink)" : undefined }}>{e.amount < 0 ? "−" : "+"}{rs(Math.abs(e.amount))}</b>{e.note ? ` · ${e.note}` : ""}</span>
          <span className="row"><span className="sub">{rs(e.bal)}</span><Confirm label={<Icon name="trash" size={16} />} confirmLabel="Delete" onConfirm={() => update((x) => { x.fundEntries = x.fundEntries.filter((y) => y.id !== e.id); })} /></span></div>)}
        {!rows.length && <p className="sub">No entries yet. The first planned deposit is Rs 2,500 in December.</p>}
      </div>
    </Section>
  );
}
