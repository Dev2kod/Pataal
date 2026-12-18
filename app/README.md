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
- **GitHub:** push the repo → vercel.com → Add New Project → import it, leaving **Root Directory** as the repo root. Vercel reads the root `vercel.json` (build in `app/`, serve `app/dist`, SPA rewrites, security headers) and runs `middleware.ts` (the login).
- **CLI:** `npx vercel login`, then `npx vercel --prod` from the repo root.

The site is set to `noindex`.

## Login
`middleware.ts` at the repo root puts a username/password login in front of the whole site. It runs on Vercel before any file is served, so the JS bundle (which holds the plan's numbers) is never sent to someone who has not logged in. A session lasts 30 days in a signed, HttpOnly cookie; **Settings → Log out** ends it.

The login is not in the code. Set all three of these in Vercel → Project → Settings → Environment Variables and redeploy; until they are set, the site answers with a "Login is not set up" page:

| Variable | Value |
| --- | --- |
| `AUTH_USERNAME` | username |
| `AUTH_PASSWORD` | password |
| `AUTH_SECRET` | a random string of at least 32 characters: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

Changing any of them logs every device out. The login only runs on Vercel: `npm run dev` has no login (use `npx vercel dev` from the repo root to try it locally). It needs the Vercel project's Root Directory to be the repo root, which is what the root `vercel.json` assumes.

## Sync between phone and laptop
Data is saved in the browser first, so the app works offline. With sync on, every device also shares one copy stored on Vercel (`api/data.ts` at the repo root), behind the same login.

To turn it on: Vercel → Project → **Storage** → add **Upstash Redis** (free tier) to this project, then redeploy. That sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Settings → Your data shows whether sync is on.

- Each change is recorded with the time it was made, per day's log, per measurement, per topic and so on (`src/lib/sync.ts`). When two devices both changed things, the copies are merged piece by piece and the later change wins, so logging different days on two devices never loses either. Deletions sync too.
- Changes go up 2 seconds after you make them and come down when you open the app (`src/lib/syncClient.ts`). Offline changes wait and go up later.
- The first device to sync uploads what it has; the next one merges with it rather than replacing it.
- **Reset everything** in Settings now erases the data on every device.
- Without Upstash (or with `npm run dev`) the app works exactly as before, from this browser only.

## Where things live
- `src/seed.ts` — the whole plan: schedule, rules, workout, budget, milestones, 16-week blocks, topics, quiz
- `src/lib/calc.ts` — every formula (pace, monthly loss, savings rate, exit-month cover, offer vs bond, learning %)
- `src/lib/alerts.ts` — the nudges (never suggests more fasting)
- `src/pages/*` — one file per page
- `tests/calc.test.ts` — unit tests for the formulas and alerts
