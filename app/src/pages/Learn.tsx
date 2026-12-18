import { Link } from "react-router-dom";
import { Bar, Icon, Page, Ring, Section } from "../components/ui";
import { STUDY_TARGET_PRESENT, blockOverdue, blockPct, conceptState, currentBlock, overallLearnPct, planWeek, topicPct, weekStats } from "../lib/calc";
import { daysBetween, fmt, today } from "../lib/dates";
import { THROUGHOUT, TOPICS, WEEK_BLOCKS } from "../seed";
import { useData } from "../store";
import type { Data } from "../types";

const title = (id: string) => TOPICS.find((t) => t.id === id)?.title ?? id;

const TopicChips = ({ ids, tone }: { ids: string[]; tone: "teal" | "warm" }) => (
  <div className="row" style={{ gap: 6 }}>
    {ids.map((id) => <Link key={id} to={`/learn/${id}`} className={`chip chip-${tone}`} style={{ textDecoration: "none" }}>{title(id)}</Link>)}
  </div>
);

export default function Learn() {
  const d = useData(); const now = today(); const cur = currentBlock(now); const ws = weekStats(d, now); const total = ws.studyOwn + ws.studyNew;
  const wk = planWeek(d.settings, now);
  const groups = [
    { key: "A", title: "Present work", hint: "Projects already on my resume. Tick a concept only when it passes the explain-without-notes test." },
    { key: "B", title: "New skills", hint: "Each one is built on a present project, so it becomes a bullet I can defend." },
    { key: "fundamentals", title: "Fundamentals", hint: "" },
  ] as const;
  return (
    <Page title="Learning" kicker={`${wk === 0 ? "Starts 21 Dec 2026" : `Week ${Math.min(16, wk)} of 16`} · every block pairs a project on my resume with a new skill built on it.`}>
      <div className="grid-2">
        <section className="card card-career row" style={{ gap: 20 }}>
          <Ring value={overallLearnPct(d)} size={120}><span><span className="num" style={{ fontSize: 28 }}>{Math.round(overallLearnPct(d) * 100)}%</span><br /><span className="label">can explain</span></span></Ring>
          <div style={{ flex: "1 1 180px" }}><h3>Every concept, every topic</h3><p className="sub" style={{ marginTop: 6 }}>Three states: not started, learning, and can explain without notes. Only the last one counts.</p></div>
        </section>
        <Balance own={ws.studyOwn} fresh={ws.studyNew} total={total} />
      </div>

      {cur && <NowBlock d={d} />}

      <Section title="16-week plan" hint="21 Dec 2026 – 11 Apr 2027. Each block: one present project and one new skill, studied in the same weeks.">
        <div className="stack" style={{ gap: 10 }}>
          {WEEK_BLOCKS.map((b) => { const pct = blockPct(d, b); const isCur = cur?.id === b.id; const late = blockOverdue(d, b, now); const has = b.topicIds.length > 0;
            return (
              <div key={b.id} className="stack" style={{ gap: 10, padding: 16, borderRadius: 14, border: isCur ? "2px solid var(--accent)" : "1px solid var(--line)", background: late ? "var(--warm-tint)" : isCur ? "var(--accent-tint)" : "var(--surface)" }}>
                <div className="between">
                  <div><b>{b.label}</b> <span className="sub">· {fmt(b.start)} – {fmt(b.end)}</span></div>
                  {isCur ? <span className="chip chip-teal">Now · {daysBetween(now, b.end)} days left</span> : late ? <span className="chip chip-warm">Overdue</span> : has ? <span className="num" style={{ fontSize: 15 }}>{Math.round(pct * 100)}%</span> : null}
                </div>
                {has ? (<>
                  <div className="grid-2" style={{ gap: 10 }}>
                    <div className="stack" style={{ gap: 6 }}><span className="label">Present project</span>{b.present.length ? <TopicChips ids={b.present} tone="teal" /> : <span className="sub">Every project (revision)</span>}</div>
                    <div className="stack" style={{ gap: 6 }}><span className="label">New skill</span><TopicChips ids={b.skills} tone="warm" /></div>
                  </div>
                  {b.build && <p style={{ fontSize: 15 }}><b>Build:</b> {b.build}</p>}
                  <Bar value={pct} label={`${b.label} progress`} />
                </>) : (
                  <div className="row"><span>{b.focus}.</span><Link to="/career" className="chip" style={{ textDecoration: "none" }}>Resume fixes</Link><Link to="/quiz" className="chip" style={{ textDecoration: "none" }}>Quizzes</Link></div>
                )}
              </div>
            ); })}
          <div className="stack" style={{ gap: 6, padding: 16, borderRadius: 14, border: "1px dashed var(--line)" }}>
            <span className="label">Every week, alongside the block</span>
            <TopicChips ids={THROUGHOUT} tone="teal" />
            <p className="sub">DSA for 30 minutes a few times a week; fundamentals whenever a project leans on them.</p>
          </div>
        </div>
      </Section>

      {groups.map((g) => (
        <Section key={g.key} title={g.title} hint={g.hint || undefined}>
          <div className="stack" style={{ gap: 6 }}>
            {TOPICS.filter((t) => t.part === g.key).map((t) => { const pct = topicPct(d, t.id); const learning = t.concepts.filter((c) => conceptState(d.topics[t.id], c.id) === "learning").length;
              const when = WEEK_BLOCKS.find((b) => b.topicIds.includes(t.id))?.label ?? (THROUGHOUT.includes(t.id) ? "Every week" : "");
              return (
                <Link key={t.id} to={`/learn/${t.id}`} className="link-card" style={{ gridTemplateColumns: "1fr auto", gap: 12, alignItems: "center", padding: "12px 14px", borderRadius: 12, background: "var(--surface)", border: "1px solid var(--line)" }}>
                  <span><b>{t.title}</b><span className="sub" style={{ display: "block" }}>{when && `${when} · `}{t.concepts.length} concepts{learning ? ` · ${learning} in progress` : ""}</span><span style={{ display: "block", marginTop: 6 }}><Bar value={pct} /></span></span>
                  <span className="num" style={{ fontSize: 20 }}>{Math.round(pct * 100)}%</span>
                </Link>
              ); })}
          </div>
        </Section>
      ))}
    </Page>
  );
}

/** The block in progress, laid out as the week's two halves. */
function NowBlock({ d }: { d: Data }) {
  const now = today(); const b = currentBlock(now)!;
  if (!b.topicIds.length) return null;
  const half = (label: string, ids: string[], tone: "teal" | "warm") => (
    <div className="stack" style={{ gap: 8 }}>
      <span className="label">{label}</span>
      {ids.length ? ids.map((id) => (
        <Link key={id} to={`/learn/${id}`} className="more-link"><span>{title(id)} <span className="sub">· {Math.round(topicPct(d, id) * 100)}%</span></span><Icon name="arrow" size={18} /></Link>
      )) : <span className="sub">Revise every project</span>}
      <span className={`chip chip-${tone}`} style={{ justifySelf: "start" }}>{tone === "teal" ? "About 60% of the time" : "About 40% of the time"}</span>
    </div>
  );
  return (
    <Section title={`This block: ${b.label}`} hint={`${fmt(b.start)} – ${fmt(b.end)} · ${daysBetween(now, b.end)} days left`} className="card-career">
      <div className="grid-2">{half("Present project", b.present, "teal")}{half("New skill", b.skills, "warm")}</div>
      {b.build && <p><b>Build that ties them together:</b> {b.build}</p>}
    </Section>
  );
}

function Balance({ own, fresh, total }: { own: number; fresh: number; total: number }) {
  return (
    <section className="card card-career stack">
      <div className="between"><h3>Balance this week</h3><span className="num">{total} min</span></div>
      <div style={{ display: "flex", height: 16, borderRadius: 99, overflow: "hidden", background: "var(--surface-muted)", position: "relative" }}
        role="img" aria-label={`Present projects ${own} minutes, new skills ${fresh} minutes; target about ${Math.round(STUDY_TARGET_PRESENT * 100)} to ${Math.round((1 - STUDY_TARGET_PRESENT) * 100)}`}>
        <i style={{ width: `${total ? (own / total) * 100 : 0}%`, background: "var(--accent)" }} /><i style={{ width: `${total ? (fresh / total) * 100 : 0}%`, background: "var(--warm)" }} />
        <span aria-hidden="true" style={{ position: "absolute", left: `${STUDY_TARGET_PRESENT * 100}%`, top: -4, bottom: -4, width: 2, background: "var(--ink)" }} />
      </div>
      <p className="sub"><b style={{ color: "var(--accent)" }}>Present projects {own} min</b> · <b style={{ color: "var(--warm)" }}>new skills {fresh} min</b>. Aim for both every week, about 60 / 40; the line marks 60%. Log minutes on the <Link to="/log">day log</Link>.</p>
    </section>
  );
}
