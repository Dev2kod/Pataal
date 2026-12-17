import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Icon, Page, Section } from "../components/ui";
import { fmt, today, uid } from "../lib/dates";
import { QUIZ, TOPICS } from "../seed";
import { useData, useUpdate } from "../store";

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const quizTopics = TOPICS.filter((t) => QUIZ.some((q) => q.topicId === t.id));

export default function Quiz() {
  const d = useData(); const update = useUpdate(); const [params] = useSearchParams();
  const topicId = quizTopics.some((t) => t.id === params.get("topic")) ? params.get("topic")! : quizTopics[0].id;
  const [run, setRun] = useState(0); const [i, setI] = useState(-1); const [picked, setPicked] = useState<number | null>(null); const [missed, setMissed] = useState<string[]>([]);
  const qs = useMemo(() => shuffle(QUIZ.filter((q) => q.topicId === topicId)).map((q) => ({ ...q, order: shuffle(q.options.map((_, k) => k)) })), [topicId, run]);
  const attempts = d.quizAttempts.filter((a) => a.topicId === topicId);
  const missCount: Record<string, number> = {}; for (const a of attempts) for (const m of a.missed) missCount[m] = (missCount[m] ?? 0) + 1;
  const weak = QUIZ.filter((q) => (missCount[q.id] ?? 0) >= 2);
  const q = qs[i]; const done = i >= qs.length;

  const start = () => { setRun((r) => r + 1); setI(0); setPicked(null); setMissed([]); };
  const answer = (k: number) => { if (picked !== null) return; setPicked(k); if (k !== 0) setMissed((m) => [...m, q.id]); };
  const next = () => {
    if (i + 1 >= qs.length) update((x) => { x.quizAttempts.push({ id: uid(), topicId, date: today(), missed, score: qs.length - missed.length, total: qs.length }); });
    setI(i + 1); setPicked(null);
  };

  return (
    <Page title="Quiz" kicker={TOPICS.find((t) => t.id === topicId)?.title}>
      {i < 0 && (
        <Section title={`${qs.length} questions`} hint="Options are shuffled every time. You see the reason after each answer.">
          <button type="button" className="btn btn-primary" style={{ justifySelf: "start" }} onClick={start}>Start</button>
        </Section>
      )}
      {q && !done && (
        <section className="card stack dive" key={q.id}>
          <div className="between"><span className="label">Question {i + 1} of {qs.length}</span><span className="sub">{missed.length} missed</span></div>
          <div className="bar"><i style={{ width: `${(i / qs.length) * 100}%` }} /></div>
          <h2>{q.prompt}</h2>
          <div className="stack" style={{ gap: 8 }}>
            {q.order.map((k) => { const right = k === 0; const show = picked !== null;
              return <button key={k} type="button" className="btn" disabled={show} onClick={() => answer(k)}
                style={{ justifyContent: "flex-start", textAlign: "left", borderRadius: 12, minHeight: 54, padding: "10px 16px", whiteSpace: "normal", lineHeight: 1.35,
                  background: show && right ? "var(--accent-tint)" : show && picked === k ? "var(--danger-tint)" : undefined,
                  borderColor: show && right ? "var(--accent)" : show && picked === k ? "var(--danger-ink)" : undefined, cursor: show ? "default" : "pointer" }}>
                {show && right && <Icon name="check" size={18} />}{q.options[k]}</button>; })}
          </div>
          {picked !== null && <div className={`alert ${picked === 0 ? "alert-info" : "alert-warn"}`}><div><b>{picked === 0 ? "Right." : "Not quite."}</b> {q.explanation}</div></div>}
          {picked !== null && <button type="button" className="btn btn-primary" style={{ justifySelf: "end" }} onClick={next} autoFocus>{i + 1 >= qs.length ? "See score" : "Next"}</button>}
        </section>
      )}
      {done && (
        <section className="card stack dive" style={{ textAlign: "center", justifyItems: "center" }}>
          <p className="label">Score</p><p className="num hero-num">{qs.length - missed.length}/{qs.length}</p>
          <p className="sub">{missed.length === 0 ? "Clean run. Now explain each answer out loud." : `Review the ${missed.length} you missed on the topic page.`}</p>
          <div className="row"><button type="button" className="btn btn-primary" onClick={start}>Try again</button><Link to={`/learn/${topicId}`} className="btn">Open topic</Link></div>
        </section>
      )}
      <div className="grid-2">
        <Section title="Score history">
          {attempts.length ? <div className="stack" style={{ gap: 6 }}>{[...attempts].reverse().slice(0, 12).map((a) => (
            <div key={a.id} style={{ display: "grid", gridTemplateColumns: "80px 1fr 50px", gap: 10, alignItems: "center" }}><span className="sub">{fmt(a.date)}</span><div className="bar"><i style={{ width: `${(a.score / a.total) * 100}%` }} /></div><b className="num">{a.score}/{a.total}</b></div>
          ))}</div> : <p className="sub">No attempts yet.</p>}
        </Section>
        <Section title="Weak spots" hint="Questions missed in 2 or more attempts.">
          {weak.length ? weak.map((w) => <Link key={w.id} to={`/learn/${w.topicId}`} className="alert alert-warn" style={{ textDecoration: "none", color: "inherit" }}><div><b>{w.prompt}</b><p className="sub">Missed {missCount[w.id]} times</p></div></Link>) : <p className="sub">None yet.</p>}
        </Section>
      </div>
    </Page>
  );
}
