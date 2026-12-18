import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { Bar, Ext, Icon, Page, Section, Tick } from "../components/ui";
import { conceptState, topicPct } from "../lib/calc";
import { EXPLAIN_QUESTIONS, QUIZ, TOPICS, WEEK_BLOCKS } from "../seed";
import { ensureTopic, useData, useUpdate } from "../store";
import type { ConceptState, TopicState } from "../types";

const STATES: { s: ConceptState; label: string; icon: "dot" | "half" | "check" }[] = [
  { s: "not_started", label: "Not started", icon: "dot" },
  { s: "learning", label: "Learning", icon: "half" },
  { s: "can_explain", label: "Can explain without notes", icon: "check" },
];

export default function Topic() {
  const { topicId = "" } = useParams(); const t = TOPICS.find((x) => x.id === topicId);
  const d = useData(); const update = useUpdate(); const [preview, setPreview] = useState(false);
  const st = d.topics[topicId];
  const set = (fn: (s: TopicState) => void) => update((x) => fn(ensureTopic(x, topicId)));
  const html = useMemo(() => DOMPurify.sanitize(marked.parse(st?.onePager ?? "", { async: false }) as string, { FORBID_TAGS: ["style", "form", "input", "button"], FORBID_ATTR: ["style"] }), [st?.onePager]);
  if (!t) return <Page title="Topic not found" back="/learn"><p>That topic isn't in the plan. <Link to="/learn">Back to learning</Link></p></Page>;
  const pct = topicPct(d, t.id); const counts = STATES.map((x) => t.concepts.filter((c) => conceptState(st, c.id) === x.s).length);
  const explained = EXPLAIN_QUESTIONS.filter((q) => st?.explain?.[q.key]?.trim()).length;
  const hasQuiz = QUIZ.some((q) => q.topicId === t.id);
  const block = WEEK_BLOCKS.find((b) => b.topicIds.includes(t.id));
  const pair = block ? (block.present.includes(t.id) ? block.skills : block.present).map((id) => TOPICS.find((x) => x.id === id)?.title).join(" and ") || "every project" : "";

  return (
    <Page title={t.title} kicker={`${t.part === "A" ? "Present work, on my resume" : t.part === "B" ? "New skill" : "Fundamentals"}${block ? ` · ${block.label}, paired with ${pair}` : ""}`} back="/learn" backLabel="Learning"
      action={hasQuiz ? <Link to={`/quiz?topic=${t.id}`} className="btn btn-primary">Take the quiz</Link> : undefined}>
      <section className="card card-career stack">
        {t.summary && <p style={{ fontSize: 17 }}>{t.summary}</p>}
        <div className="between"><span className="label">{counts[2]} of {t.concepts.length} concepts pass the test</span><span className="num" style={{ fontSize: 22 }}>{Math.round(pct * 100)}%</span></div>
        <div style={{ display: "flex", height: 12, borderRadius: 99, overflow: "hidden", background: "var(--surface-muted)" }} role="img" aria-label={`${counts[2]} can explain, ${counts[1]} learning, ${counts[0]} not started`}>
          <i style={{ width: `${(counts[2] / t.concepts.length) * 100}%`, background: "var(--accent)" }} /><i style={{ width: `${(counts[1] / t.concepts.length) * 100}%`, background: "var(--warm)" }} />
        </div>
      </section>

      <Section title="Concepts" hint="Tap the state. Move to the tick only when you could explain it to an interviewer with no notes.">
        <div className="stack" style={{ gap: 8 }}>
          {t.concepts.map((c) => { const cs = conceptState(st, c.id);
            return (
              <div key={c.id} style={{ display: "flex", gap: 12, alignItems: "center", padding: "10px 12px", borderRadius: 12, background: cs === "can_explain" ? "var(--accent-tint)" : "var(--surface-muted)" }}>
                <span style={{ flex: 1, fontWeight: 500 }}>{c.text}</span>
                <div className="state" role="group" aria-label={`State of: ${c.text}`}>
                  {STATES.map((x) => <button key={x.s} type="button" data-s={x.s} aria-pressed={cs === x.s} aria-label={x.label} title={x.label} onClick={() => set((s) => { s.concepts[c.id] = x.s; })}><Icon name={x.icon} size={17} /></button>)}
                </div>
              </div>
            ); })}
        </div>
      </Section>

      {t.buildTask && (
        <Section title="Build" hint="The small project that turns this skill into a resume bullet.">
          <p style={{ fontWeight: 600 }}>{t.buildTask}</p>
          <div className="seg" role="group" aria-label="Build status">{(["todo", "doing", "done"] as const).map((b) => <button key={b} type="button" aria-pressed={(st?.buildStatus ?? "todo") === b} onClick={() => set((s) => { s.buildStatus = b; })}>{b === "todo" ? "To do" : b === "doing" ? "Doing" : "Done"}</button>)}</div>
        </Section>
      )}

      <Section title="Explain without notes" hint="Answer all five in your own words. If one is hard, that's where to study." action={<span className="chip">{explained}/5</span>}>
        {EXPLAIN_QUESTIONS.map((q, i) => (
          <label key={q.key} className="field"><span>{i + 1}. {q.q}</span>
            <textarea className="input" value={st?.explain?.[q.key] ?? ""} onChange={(e) => set((s) => { (s.explain ??= {})[q.key] = e.target.value; })} /></label>
        ))}
      </Section>

      <Section title="One page in my own words" hint="Markdown works: # headings, - lists, **bold**, `code`."
        action={<div className="seg" role="group" aria-label="View"><button type="button" aria-pressed={!preview} onClick={() => setPreview(false)}>Write</button><button type="button" aria-pressed={preview} onClick={() => setPreview(true)}>Preview</button></div>}>
        {preview
          ? <div className="md" style={{ minHeight: 160 }} dangerouslySetInnerHTML={{ __html: html || "<p class='sub'>Nothing written yet.</p>" }} />
          : <textarea className="input" style={{ minHeight: 260, fontFamily: "ui-monospace, monospace", fontSize: 15 }} value={st?.onePager ?? ""} onChange={(e) => set((s) => { s.onePager = e.target.value; })} placeholder={"# " + t.title + "\n\nThe problem it solved…"} aria-label="One-page explanation" />}
      </Section>

      <Section title="Resources" action={<span className="chip">{t.resources.filter((r) => st?.resources?.[r.id]).length}/{t.resources.length} read</span>}>
        <Bar value={t.resources.filter((r) => st?.resources?.[r.id]).length / t.resources.length} />
        <div className="stack" style={{ gap: 2 }}>
          {t.resources.map((r) => (
            <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1fr auto", alignItems: "center", gap: 8 }}>
              <Tick on={!!st?.resources?.[r.id]} onChange={(v) => set((s) => { s.resources[r.id] = v; })}>{r.title}</Tick>
              <Ext href={r.url}>Open</Ext>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Notes"><textarea className="input" style={{ minHeight: 140 }} value={st?.notes ?? ""} onChange={(e) => set((s) => { s.notes = e.target.value; })} placeholder="Questions to ask, code paths to reread, gotchas" aria-label="Notes" /></Section>
    </Page>
  );
}
