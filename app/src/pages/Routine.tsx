import { Ext, Page, Section } from "../components/ui";
import { DAY_NAMES } from "../lib/dates";
import { FAST_RULES, FOOD, PROGRESSION, RECIPES, RULES, WORKOUT } from "../seed";
import { useData } from "../store";

export default function Routine() {
  const d = useData(); const week = [1, 2, 3, 4, 5, 6, 0].map((w) => d.schedule.find((x) => x.weekday === w)!);
  return (
    <Page title="Weekly routine" kicker="The week, the workout and the food rules, in one place." back="/health" backLabel="Health">
      <Section title="The week">
        <div className="scroll"><table><thead><tr><th>Day</th><th>Eating</th><th>Activity</th></tr></thead><tbody>
          {week.map((x) => <tr key={x.weekday}><td><b>{DAY_NAMES[x.weekday]}</b></td><td><span className={`chip ${x.dayType === "fast" ? "chip-fast" : "chip-teal"}`}>{x.dayType === "fast" ? "Fast" : "Eat normally"}</span></td><td>{x.activity}</td></tr>)}
        </tbody></table></div>
      </Section>
      <Section title="Home workout" hint="Mon, Wed, Sat · about 20 minutes as a circuit · 2 x 5 kg dumbbells and a 10 kg band. Form beats reps.">
        <div className="stack" style={{ gap: 8 }}>
          {WORKOUT.map((w, i) => (
            <div key={w.name} style={{ display: "grid", gridTemplateColumns: "34px 1fr auto", gap: 12, alignItems: "center", padding: "12px 14px", borderRadius: 12, background: "var(--surface-muted)" }}>
              <span className="num" style={{ fontSize: 22, color: "var(--warm)" }}>{i + 1}</span>
              <span><b>{w.name}</b><br /><span className="sub">Easier: {w.easierUrl ? <Ext href={w.easierUrl}>{w.easier}</Ext> : w.easier}</span><br /><Ext href={w.guide}>Form guide</Ext></span>
              <span className="chip chip-warm">{w.reps}</span>
            </div>
          ))}
        </div>
        <div className="grid-3">{PROGRESSION.map((p) => <div key={p.month}><p className="label">Month {p.month}</p><p>{p.text}</p></div>)}</div>
      </Section>
      <div className="grid-2">
        <Section title="Plate rule">
          <div className="row" style={{ gap: 20 }}>
            <div className="plate" role="img" aria-label="Half sabzi or salad, a quarter protein, a quarter roti or rice" />
            <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none", display: "grid", gap: 8 }}>
              {FOOD.plate.map((p, i) => <li key={p.label} className="row"><i style={{ width: 14, height: 14, borderRadius: 4, background: ["var(--accent)", "var(--warm)", "var(--ink-3)"][i] }} /><b>{p.share}%</b> {p.label}</li>)}
            </ul>
          </div>
          <p className="label">Cheapest veg protein</p>
          <div className="row">{FOOD.protein.map((p) => <span key={p} className="chip">{p}</span>)}</div>
        </Section>
        <Section title="Meals">
          {FOOD.meals.map((m) => <div key={m.meal}><p className="label">{m.meal}</p><p>{m.plan}</p></div>)}
        </Section>
        <Section title="Daily rules"><ul style={{ margin: 0, paddingLeft: 20 }}>{RULES.map((r) => <li key={r.id}>{r.text}</li>)}</ul></Section>
        <Section title="Fasting rules"><ul style={{ margin: 0, paddingLeft: 20 }}>{FAST_RULES.map((r) => <li key={r}>{r}</li>)}</ul></Section>
      </div>
      <Section title="Tasty snacks and recipes" hint="Chaat masala + lemon makes them tasty. Skip the sev and papdi.">
        <div className="row">{FOOD.snacks.map((p) => <span key={p} className="chip chip-warm">{p}</span>)}</div>
        <div className="stack" style={{ gap: 8 }}>{RECIPES.map((r) => <div key={r.url} className="between"><Ext href={r.url}>{r.title}</Ext><span className="sub">{r.good}</span></div>)}</div>
      </Section>
    </Page>
  );
}
