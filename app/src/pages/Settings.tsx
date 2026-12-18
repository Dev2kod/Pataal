import { useRef, useState } from "react";
import { Confirm, Num, Page, Section, SyncNote } from "../components/ui";
import { DAY_NAMES, today } from "../lib/dates";
import { useData, useStore, useUpdate } from "../store";
import type { Data, Settings as S } from "../types";

export default function Settings() {
  const d = useData(); const update = useUpdate(); const replace = useStore((x) => x.replace); const reset = useStore((x) => x.reset);
  const s = d.settings; const set = (fn: (x: S) => void) => update((x) => fn(x.settings));
  const [msg, setMsg] = useState(""); const file = useRef<HTMLInputElement>(null);
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `pataal-backup-${today()}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000); // revoking at once can cancel the download in Safari/Firefox
    setMsg("Backup downloaded. Keep it somewhere private.");
  };
  const importJson = async (f: File) => {
    try { const parsed = JSON.parse(await f.text()) as Data; if (!parsed || typeof parsed !== "object" || typeof parsed.settings !== "object" || typeof parsed.logs !== "object") throw new Error(); replace(parsed); setMsg("Imported. Everything is restored."); }
    catch { setMsg("That file isn't a Pataal backup."); }
  };
  const date = (label: string, v: string, fn: (v: string) => void) => <label className="field"><span>{label}</span><input className="input" type="date" value={v} onChange={(e) => e.target.value && fn(e.target.value)} /></label>;

  return (
    <Page title="Settings" kicker="Your starting numbers, targets, weekly schedule, look and backups.">
      <div className="grid-2">
        <Section title="Start values">
          {date("Plan start date", s.startDate, (v) => set((x) => { x.startDate = v; }))}
          <label className="field"><span>Start weight (kg)</span><Num value={s.startWeightKg} step={0.1} onChange={(v) => v && set((x) => { x.startWeightKg = v; })} /></label>
          <label className="field"><span>Start waist (cm)</span><Num value={s.startWaistCm} step={0.5} onChange={(v) => set((x) => { x.startWaistCm = v; })} /></label>
          <label className="field"><span>Height (cm)</span><Num value={s.heightCm} onChange={(v) => v && set((x) => { x.heightCm = v; })} /></label>
        </Section>
        <Section title="Targets">
          <label className="field"><span>Loss per month (kg)</span><Num value={s.targetLossPerMonthKg} step={0.5} onChange={(v) => v && set((x) => { x.targetLossPerMonthKg = v; })} /></label>
          <div className="row"><label className="field" style={{ flex: 1 }}><span>First goal from</span><Num value={s.firstGoalKg[0]} onChange={(v) => v && set((x) => { x.firstGoalKg[0] = v; })} /></label><label className="field" style={{ flex: 1 }}><span>to (kg)</span><Num value={s.firstGoalKg[1]} onChange={(v) => v && set((x) => { x.firstGoalKg[1] = v; })} /></label></div>
          <div className="row"><label className="field" style={{ flex: 1 }}><span>Long term from</span><Num value={s.longTermKg[0]} onChange={(v) => v && set((x) => { x.longTermKg[0] = v; })} /></label><label className="field" style={{ flex: 1 }}><span>to (kg)</span><Num value={s.longTermKg[1]} onChange={(v) => v && set((x) => { x.longTermKg[1] = v; })} /></label></div>
          <label className="field"><span>Waist target (cm)</span><Num value={s.waistTargetCm} onChange={(v) => v && set((x) => { x.waistTargetCm = v; })} /></label>
        </Section>
        <Section title="Money and career dates">
          {date("Salary switch date", s.salarySwitchDate, (v) => set((x) => { x.salarySwitchDate = v; }))}
          {date("Target join date", s.targetJoinDate, (v) => set((x) => { x.targetJoinDate = v; }))}
          <label className="field"><span>Emergency fund milestone (Rs)</span><Num value={s.efMilestone.amount} step={1000} onChange={(v) => v && set((x) => { x.efMilestone.amount = v; })} /></label>
          <label className="field"><span>Bond amount (Rs)</span><Num value={s.bondAmount} step={1000} onChange={(v) => v !== undefined && set((x) => { x.bondAmount = v; })} /></label>
        </Section>
        <Section title="Weekly schedule" hint="Which days are fast days and which have the strength workout.">
          {[1, 2, 3, 4, 5, 6, 0].map((w) => { const day = d.schedule.find((x) => x.weekday === w)!;
            const edit = (fn: (x: typeof day) => void) => update((x) => { const y = x.schedule.find((z) => z.weekday === w)!; fn(y); y.activity = y.dayType === "fast" ? "Easy walk" : y.strength ? "Strength workout + walk" : w === 0 ? "Walk or rest" : "Walk"; });
            return <div key={w} className="between"><b style={{ width: 100 }}>{DAY_NAMES[w]}</b><div className="seg" role="group" aria-label={DAY_NAMES[w]}>
              <button type="button" aria-pressed={day.dayType === "fast"} onClick={() => edit((y) => { y.dayType = y.dayType === "fast" ? "normal" : "fast"; if (y.dayType === "fast") y.strength = false; })}>Fast</button>
              <button type="button" aria-pressed={day.strength} onClick={() => edit((y) => { y.strength = !y.strength; if (y.strength) y.dayType = "normal"; })}>Workout</button></div></div>; })}
          <p className="sub">Never more than two fast days. No strength training on fast days.</p>
        </Section>
      </div>
      <Section title="Look" hint="Light or dark for the whole app.">
        <div className="seg" role="group" aria-label="Look">
          {(["system", "light", "dark"] as const).map((t) => <button key={t} type="button" aria-pressed={s.theme === t} onClick={() => set((x) => { x.theme = t; })}>{t === "system" ? "Match my device" : t === "light" ? "Light" : "Dark"}</button>)}
        </div>
      </Section>
      <Section title="Your data" hint="Saved in this browser and, when sync is on, shared with your other devices. A backup file is still worth keeping now and then.">
        <SyncNote />
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={exportJson}>Export backup</button>
          <button type="button" className="btn" onClick={() => file.current?.click()}>Import backup</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ""; }} />
          <Confirm label="Reset everything" confirmLabel="Erase all my data, on every device" className="btn btn-danger" onConfirm={() => { reset(); setMsg("Reset to the starting plan."); }} />
        </div>
        {msg && <p role="status" className="chip chip-teal" style={{ justifySelf: "start" }}>{msg}</p>}
      </Section>
      <Section title="Account" hint="Logging out keeps your data in this browser; you need the password to open the site again.">
        {/* A full page load (not a router link) so the request reaches the login gate on the server. */}
        <a className="btn" style={{ justifySelf: "start" }} href="/logout">Log out</a>
      </Section>
    </Page>
  );
}
