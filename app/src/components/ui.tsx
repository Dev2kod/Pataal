import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../store";
import { clamp } from "../lib/calc";

type IconName = "sun" | "pen" | "heart" | "coin" | "book" | "more" | "flag" | "quiz" | "review" | "gear" | "check" | "down" | "plus" | "trash" | "ext" | "back" | "dot" | "half" | "list" | "alert";
const P: Record<IconName, ReactNode> = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  pen: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></>,
  heart: <path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 22l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8Z" />,
  coin: <><circle cx="12" cy="12" r="9" /><path d="M9 8h6M9 11.5h6M10 8c4 0 4 7-1 7l5 4" /></>,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
  more: <><circle cx="5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="19" cy="12" r="1.6" /></>,
  flag: <><path d="M4 22V4" /><path d="M4 4h13l-2 4 2 4H4" /></>,
  quiz: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01" /></>,
  review: <><rect x="4" y="4" width="16" height="17" rx="2" /><path d="M8 2v4M16 2v4M8 11h8M8 15h5" /></>,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /><circle cx="12" cy="12" r="7" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  down: <path d="M12 4v15M6 13l6 6 6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  ext: <path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" />,
  back: <path d="M15 5l-7 7 7 7" />,
  dot: <circle cx="12" cy="12" r="7" />,
  half: <><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor" /></>,
  list: <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />,
  alert: <><path d="M12 3 2 20h20Z" /><path d="M12 10v4M12 17h.01" /></>,
};
export const Icon = ({ name, size = 20 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[name]}</svg>
);

export const Tick = ({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) => (
  <button type="button" className="tick" aria-pressed={on} onClick={() => onChange(!on)}>
    <span className="box"><Icon name="check" size={16} /></span>
    <span className="txt">{children}</span>
  </button>
);

export const Ring = ({ value, size = 120, stroke = 12, children, tone = "accent" }: { value: number; size?: number; stroke?: number; children?: ReactNode; tone?: "accent" | "warm" }) => {
  const r = (size - stroke) / 2; const c = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flex: "none" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-muted)" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={`var(--${tone})`} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - clamp(value))} style={{ transition: "stroke-dashoffset .6s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>{children}</div>
    </div>
  );
};

export const Bar = ({ value, tone = "", label }: { value: number; tone?: "" | "warm" | "ink"; label?: string }) => (
  <div className={`bar ${tone}`} role="progressbar" aria-valuenow={Math.round(clamp(value) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
    <i style={{ width: `${clamp(value) * 100}%` }} />
  </div>
);

export const Page = ({ title, kicker, children, back, action }: { title: string; kicker?: string; children: ReactNode; back?: string; action?: ReactNode }) => (
  <div className="stack dive">
    <header className="between" style={{ alignItems: "flex-end" }}>
      <div>
        {back && <Link to={back} className="row sub" style={{ textDecoration: "none", marginBottom: 6, gap: 4 }}><Icon name="back" size={16} />Back</Link>}
        {kicker && <p className="label">{kicker}</p>}
        <h1>{title}</h1>
      </div>
      {action}
    </header>
    {children}
  </div>
);

export const Section = ({ title, hint, children, action, className = "" }: { title: string; hint?: string; children: ReactNode; action?: ReactNode; className?: string }) => (
  <section className={`card stack ${className}`}>
    <div className="between"><div><h2>{title}</h2>{hint && <p className="sub" style={{ marginTop: 4 }}>{hint}</p>}</div>{action}</div>
    {children}
  </section>
);

export const Stat = ({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: string }) => (
  <div>
    <p className="label">{label}</p>
    <p className="num big-num" style={{ margin: "6px 0 4px", color: tone }}>{value}</p>
    {note && <p className="sub">{note}</p>}
  </div>
);

export const Ext = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children} <Icon name="ext" size={13} /></a>
);

export function Num({ value, onChange, step = 1, min = 0, max, placeholder, id, ariaLabel }: { value: number | undefined; onChange: (v: number | undefined) => void; step?: number; min?: number; max?: number; placeholder?: string; id?: string; ariaLabel?: string }) {
  return <input id={id} aria-label={ariaLabel} className="input" type="number" inputMode="decimal" step={step} min={min} max={max} placeholder={placeholder}
    value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} />;
}

/** Small chip that flashes whenever the store saves. */
export function SavedChip() {
  const savedAt = useStore((s) => s.savedAt);
  const [show, setShow] = useState(false);
  useEffect(() => { if (!savedAt) return; setShow(true); const t = setTimeout(() => setShow(false), 1400); return () => clearTimeout(t); }, [savedAt]);
  return show ? <div className="saved" role="status"><span className="chip chip-teal pop"><Icon name="check" size={14} />Saved</span></div> : null;
}

export function Confirm({ label, confirmLabel = "Yes, do it", onConfirm, className = "btn btn-sm" }: { label: ReactNode; confirmLabel?: string; onConfirm: () => void; className?: string }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);
  return armed
    ? <button type="button" className="btn btn-sm btn-danger" onClick={() => { setArmed(false); onConfirm(); }}>{confirmLabel}</button>
    : <button type="button" className={className} onClick={() => setArmed(true)}>{label}</button>;
}
