import { Link } from "react-router-dom";
import { Bar, Page, Ring, Section } from "../components/ui";
import { blockOverdue, blockPct, conceptState, currentBlock, overallLearnPct, planWeek, topicPct, weekStats } from "../lib/calc";
import { daysBetween, fmt, today } from "../lib/dates";
import { TOPICS, WEEK_BLOCKS } from "../seed";
import { useData } from "../store";

export default function Learn() {
  const d = useData(); const now = today(); const cur = currentBlock(now); const ws = weekStats(d, now); const total = ws.studyOwn + ws.studyNew;
  const groups = [
    { key: "A", title: "Part A · own my resume", hint: "About 70% of study time at first. Tick a concept only when it passes the explain-without-notes test." },
    { key: "fundamentals", title: "Fundamentals", hint: "" },
    { key: "B", title: "Part B · new skills", hint: "Each one ends in a small build on my own projects." },
  ] as const;
  return (
    <Page title="Learning" kicker={planWeek(d.settings, now) === 0 ? "Starts 21 Dec 2026" : `Week ${Math.min(16, planWeek(d.settings, now))} of 16`}>
      <div className="grid-2">
        <section className="card card-career row" style={{ gap: 20 }}>
          <Ring value={overallLearnPct(d)} size={120}><span><span className="num" style={{ fontSize: 28 }}>{Math.round(overallLearnPct(d) * 100)}%</span><br /><span className="label">can explain</span></span></Ring>
          <div style={{ flex: "1 1 180px" }}><h3>Every concept, every topic</h3><p className="sub" style={{ marginTop: 6 }}>Three states: not started, learning, and can explain without notes. Only the last one counts.</p></div>
        </section>
        <section className="card card-career stack">
          <div className="between"><h3>Balance this week</h3><span className="num">{total} min</span></div>
          <div style={{ display: "flex", height: 16, borderRadius: 99, overflow: "hidden", background: "var(--surface-muted)", position: "relative" }}>
            <i style={{ width: `${total ? (ws.studyOwn / total) * 100 : 0}%`, background: "var(--accent)" }} /><i style={{ width: `${total ? (ws.studyNew / total) * 100 : 0}%`, background: "var(--warm)" }} />
            <span aria-hidden="true" style={{ position: "absolute", left: "70%", top: -4, bottom: -4, width: 2, background: "var(--ink)" }} />
          </div>
          <p className="sub"><b style={{ color: "var(--accent)" }}>Own resume {ws.studyOwn} min</b> · <b style={{ color: "var(--warm)" }}>new skills {ws.studyNew} min</b> · the line marks 70%. Log minutes on the <Link to="/log">daily log</Link>.</p>
        </section>
      </div>

      <Section title="16-week plan" hint="21 Dec 2026 – 11 Apr 2027. DSA and transformers run throughout.">
        <div className="grid-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))" }}>
          {WEEK_BLOCKS.map((b) => { const pct = blockPct(d, b); const isCur = cur?.id === b.id; const late = blockOverdue(d, b, now);
            return (
              <div key={b.id} className="stack" style={{ gap: 8, padding: 16, borderRadius: 14, border: isCur ? "2px solid var(--accent)" : "1px solid var(--line)", background: late ? "var(--warm-tint)" : isCur ? "var(--accent-tint)" : "var(--surface)" }}>
                <div className="between"><b>{b.label}</b>{isCur ? <span className="chip chip-teal">Now · {daysBetween(now, b.end)}d left</span> : late ? <span className="chip chip-warm">Overdue</span> : <span className="sub">{fmt(b.start)} – {fmt(b.end)}</span>}</div>
                <p style={{ fontSize: 15 }}>{b.focus}</p>
                {b.topicIds.length ? <><Bar value={pct} /><div className="row" style={{ gap: 6 }}>{b.topicIds.map((id) => <Link key={id} to={`/learn/${id}`} className="chip" style={{ textDecoration: "none" }}>{TOPICS.find((t) => t.id === id)?.title}</Link>)}</div></>
                  : <div className="row"><Link to="/career" className="chip" style={{ textDecoration: "none" }}>Resume fixes</Link><Link to="/quiz" className="chip" style={{ textDecoration: "none" }}>Quizzes</Link></div>}
              </div>
            ); })}
        </div>
      </Section>

      {groups.map((g) => (
        <Section key={g.key} title={g.title} hint={g.hint || undefined}>
          <div className="stack" style={{ gap: 6 }}>
            {TOPICS.filter((t) => t.part === g.key).map((t) => { const pct = topicPct(d, t.id); const learning = t.concepts.filter((c) => conceptState(d.topics[t.id], c.id) === "learning").length;
              return (
                <Link key={t.id} to={`/learn/${t.id}`} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center", padding: "12px 14px", borderRadius: 12, background: "var(--surface-muted)", textDecoration: "none", color: "inherit" }}>
                  <span><b>{t.title}</b><span className="sub" style={{ display: "block" }}>{t.concepts.length} concepts{learning ? ` · ${learning} in progress` : ""}{t.buildTask ? " · has a build" : ""}</span><span style={{ display: "block", marginTop: 6 }}><Bar value={pct} /></span></span>
                  <span className="num" style={{ fontSize: 20 }}>{Math.round(pct * 100)}%</span>
                </Link>
              ); })}
          </div>
        </Section>
      ))}
    </Page>
  );
}
