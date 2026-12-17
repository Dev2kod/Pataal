# Pataal — 2027, from aakash to pataal

Personal tracker for the 2027 plan (health, money, career). One idea runs through it: **three depths**.

| Depth | Where | What you see |
| --- | --- | --- |
| आकाश Aakash (sky) | Home, top layer | The whole year: countdown to the switch, phases, three pillar tiles, 16-week progress |
| ज़मीन Zameen (ground) | Home, middle layer · Health · Money · Career · Learn · Review | This week and month: day rings, workouts/fasts, savings, study balance |
| पाताल Pataal (the deep) | Home, bottom layer · Daily log · Topic pages · Quiz | Today, every rule, every concept, every resource |

The colours follow the depth: light sky → warm earth → near-black.

## Stack
React 19 + Vite + TypeScript · Tailwind v4 · Zustand + Immer · IndexedDB (idb-keyval) · Recharts · PWA (installable, works offline) · Vitest.

Data stays in the browser (IndexedDB). Use **Settings → Export backup** to move it to another device.

## Run
```bash
npm install
npm run dev      # http://localhost:5173
npm test         # formulas and alerts
npm run build
```

## Deploy on Vercel
Either:
- **GitHub:** push this folder to a repo → vercel.com → Add New Project → import it. If the repo root is `myplan/`, set **Root Directory** to `app`. Vercel reads `vercel.json` (Vite, `dist`, SPA rewrites).
- **CLI:** `npx vercel login`, then `npx vercel --prod` from this folder.

The site is set to `noindex`. For real privacy, turn on Vercel **Deployment Protection** (password or Vercel login).

## Where things live
- `src/seed.ts` — the whole plan: schedule, rules, workout, budget, milestones, 16-week blocks, topics, quiz
- `src/lib/calc.ts` — every formula (pace, monthly loss, savings rate, exit-month cover, offer vs bond, learning %)
- `src/lib/alerts.ts` — the nudges (never suggests more fasting)
- `src/pages/*` — one file per page
- `tests/calc.test.ts` — unit tests for the formulas and alerts
