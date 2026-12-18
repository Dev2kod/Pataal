# 2027 Plan Tracker — Website Spec

A personal website that holds my 2027 plan (health, money, career) and lets me **track myself** against it every day, week and month.

This file is the full spec: features, pages, data model, design, seed data and build phases. It can be read by me, or handed to a coding assistant as the project brief.

> Tip: build it myself with Claude as a tutor, not a writer. Then this project becomes one more thing I can explain without notes in interviews.

---

## 1. Goals

1. **One place for the plan.** Everything from the plan doc and designs lives in the site: targets, schedules, budgets, timeline, learning topics and resources.
2. **Fast daily logging.** Logging a day should take under 60 seconds on a phone.
3. **Honest progress.** Charts and streaks show whether I am on pace (2 kg/month, Rs 18,000/month saved, 16-week plan on time).
4. **Nudges, not nagging.** The dashboard tells me what to do *today* and flags when I fall behind.
5. **Private.** My data is personal (weight, money). It stays on my device by default, or behind my own login.

### Non-goals (v1)

- No social features, no sharing.
- No medical advice or calorie counting.
- No bank connections. Money is entered by hand.

---

## 2. Users and usage

- **One user: me.** Phone first (logging), laptop second (reviewing, studying).
- **Daily (1 min):** tick daily rules, mark workout/fast/walk, quick note.
- **Weekly (5 min, Sunday):** enter weight, review the week, tick learning progress.
- **Every 2 weeks:** waist measurement.
- **Monthly (10 min):** progress photo note, money actuals, monthly review.

---

## 3. Tech stack

### v1 — local-first (recommended start)

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | React + Vite + TypeScript | I already know React/TS |
| Styling | Tailwind CSS (or plain CSS modules) | Fast, matches design tokens below |
| Charts | Recharts | Simple line/bar charts |
| State | Zustand (or React context) | Small, simple |
| Storage | IndexedDB via `idb` or Dexie.js | Works offline, no server |
| Routing | React Router | Pages below |
| PWA | `vite-plugin-pwa` | Install on phone, works offline |
| Backup | Export / import JSON file | No data lock-in |

### v2 — synced (optional, ties into my LLMOps learning)

| Layer | Choice |
| --- | --- |
| Backend | FastAPI (Python) or Node + Express |
| Database | PostgreSQL |
| Auth | JWT, single user |
| Deploy | Docker → Google Cloud Run |
| Observability | Structured logs + simple metrics (latency, errors) |

---

## 4. Information architecture (pages)

```
/                 Dashboard (today)
/log              Daily log (today, or pick a date)
/health           Health: weight & waist charts, workout, fasts, rules streaks
/health/routine   Weekly routine reference (schedule, workout, rules, snacks)
/money            Money: budget vs actual, emergency fund progress
/career           Career: timeline, HR checklist, resume fixes
/learn            Learning: 16-week plan (present project + new skill per block), topics
/learn/:topicId   Topic detail: concept checklist, resources, notes, "explain" write-up
/quiz             Quizzes (Talent Board first), score history
/review           Weekly & monthly reviews
/settings         Targets, start values, export/import, reset
```

Bottom nav on phone: **Today · Log · Health · Money · Learn**. Career, Quiz, Review and Settings sit under a "More" menu.

---

## 5. Features in detail

### 5.1 Dashboard (`/`)

**Top: "Today" card**
- Day of week and today's plan from the weekly schedule. Example: "Tuesday — FAST day · Easy walk".
- Buttons: `Mark walk done`, `Mark workout done` (shown only on Mon/Wed/Sat), `Fast completed` (shown only on Tue/Fri).
- Daily rules checklist (8 items) with a progress ring (e.g. 5/8).
- If today is a fast day, show the fast rules in a small expandable panel.

**Three progress tiles**
- **Health:** latest weight, change this month vs the 2 kg target, and a "pace" badge (On pace / Behind / Ahead).
- **Money:** emergency fund total vs the Jul 2027 milestone (Rs 68,000), plus this month's saved amount vs Rs 18,000 (or Rs 5,000 before Feb 2027).
- **Career:** current week of the 16-week plan, % of concepts ticked, and days until the next milestone.

**Next milestone strip**
- A horizontal timeline from Dec 2026 to Aug 2027. Today is marked and the next milestone is highlighted.

**Alerts** (rules in §7)
- "Weigh-in due" (Sunday), "Waist due" (every 2 weeks), "Monthly review due" (1st of the month).
- "Lost under 1 kg last month — check sugar, snacks, portions, sleep, walking. Do NOT add fast days."
- "Behind on learning: week 6 topics not started."

### 5.2 Daily log (`/log`)

One screen, one date (defaults to today, with a date picker for back-filling).

| Field | Type | Notes |
| --- | --- | --- |
| Day type | auto | From the schedule: `normal` / `fast` |
| Walk | toggle + minutes | Default 30 |
| Strength workout | toggle + rounds | Only Mon/Wed/Sat; rounds 1–3 |
| Fast completed | toggle | Only Tue/Fri |
| Broke fast gently | toggle | Only on fast days |
| Daily rules | 8 checkboxes | From seed data |
| Water (L) | number 0–5, step 0.5 | Target 2.5–3 |
| Sleep (hours) | number | Target 7–8 |
| Breakfast choice | select | Idli + sambar / Poha / Medu vada + idli / Other |
| Ate counter snacks | toggle | |
| Protein at every meal | toggle | (also one of the rules) |
| Felt dizzy/shaky on fast | toggle | If yes, show the "eat now" reminder |
| Study minutes | number | |
| DSA done | toggle | |
| Note | text | |

Autosave on every change. Show a ✓ "Saved" chip.

### 5.3 Health (`/health`)

- **Weight chart:** weekly weigh-ins as a line. Overlay a target line from the start weight going down 2 kg/month, plus bands for the first goal (70–72 kg) and long-term direction (62–68 kg).
- **Waist chart:** every 2 weeks, with a target line at 90 cm.
- **Monthly table:** month, start weight, end weight, change, on pace? (≥ 2 kg = green, 1–2 = amber, < 1 = red with the checklist).
- **Consistency:** workout completion (x of 3 per week), fasts completed (x of 2), walk streak, and daily-rules average %.
- **Heatmap calendar:** one cell per day, coloured by rules % (GitHub-style).
- **Photo log:** monthly entries with date + note. Store only a note by default; optionally store the photo locally (never uploaded in v1).
- **Blood tests card:** TSH, blood sugar, kidney function, CBC. Each has a status (`not done` / `done`), a date and a free-text result note.
- **Warning signs card:** always visible: shin dent after 5-second press, new/worsening/one-sided swelling, breathlessness, foamy urine → "See a doctor".
- **Workout progression:** shows the current month's phase (Month 1: 2 rounds; Month 2: 3 rounds, slower reps, walks to 40 min; Month 3: more reps/pauses, maybe heavier dumbbells).

### 5.4 Weekly routine (`/health/routine`)

A read-only reference page (same content as the "Weekly health routine" design board):
- 7-day schedule
- 7-exercise circuit with reps and a link to each exercise's form guide
- Plate rule, cheap protein list
- Daily rules, fasting rules
- Tasty snack list and recipes (links)

### 5.5 Money (`/money`)

- **Budget plans:** two versions — "Now (Rs 31,000)" and "From Feb 2027 (Rs 49,000)". The active plan switches automatically on 1 Feb 2027 (configurable).
- **Monthly actuals:** for each month, enter the actual amount per category. Show planned vs actual with a difference column and highlight overspend in red.
- **Savings rows** (SIP, emergency fund) are highlighted. Show savings rate % per month.
- **Emergency fund tracker:** running balance (enter deposits/withdrawals). Progress bar to Rs 68,000 (Jul 2027), and a second bar to the 3-month target (~Rs 90,000–95,000).
- **Exit-month planner:** "If I leave in month X, my last salary goes to the bond. Fixed costs that month = rent + EMI + SIP + sent home + electricity + groceries…" → show whether the emergency fund covers it plus a buffer for the new employer's first payday.
- **Money checklist** (see seed data).

### 5.6 Career (`/career`)

- **Timeline:** vertical milestones (seed data) with status `upcoming` / `in progress` / `done`, and today marked.
- **Switch countdown:** days to the target join date (Aug 2027, editable).
- **HR checklist:** each item has a status and a field for the answer + date (answers must be "in writing").
- **Resume fixes checklist.**
- **Applications tracker (from Mar 2027):** company, role, date applied, source, status (`applied` / `screening` / `interview` / `offer` / `rejected`), CTC offered, covers bond (yes/no), notes. A small funnel shows how many are at each stage.
- **Offer comparison:** for each offer, compute the extra yearly income vs current salary and whether it recovers the Rs 50,000 bond (and in how many months).

### 5.7 Learning (`/learn`)

- **16-week plan view:** 8 blocks with dates. Each block pairs a **present project** (already on my resume) with a **new skill** built on that project, plus the build that ties them together, so both are studied in the same weeks. The current block is highlighted. Each block shows % of its concepts ticked. Overdue blocks turn amber.
- **Balance meter:** study minutes this week split into "Present project" vs "New skill", target about 60/40, both every week.
- **Topic list:** present work (7 projects), new skills (9) and fundamentals, each with progress and the block it belongs to.
- **Topic detail (`/learn/:topicId`):**
  - Concept checklist. Each concept has 3 states: `not started` → `learning` → `can explain without notes`.
  - The 5-question "explain without notes" test as text boxes (problem solved, architecture, choices and alternatives, what went wrong, how I know it works).
  - "One-page explanation in my own words" — a markdown editor with live preview.
  - Resources list with links; mark each `to read` / `done`.
  - Build task (Part B only) with a status.
  - Notes.

### 5.8 Quiz (`/quiz`)

- Multiple-choice quizzes per topic, starting with Talent Board (seed questions below).
- Shuffle options, show the explanation after each answer.
- Save each attempt: date, score, which questions were missed.
- "Weak spots" list: questions missed in 2+ attempts → link to the related topic.

### 5.9 Reviews (`/review`)

- **Weekly review (Sunday):** auto-summary (workouts x/3, fasts x/2, rules %, weight change, study minutes, topics moved to "can explain") plus 3 text prompts: *What went well? What slipped? One change for next week.*
- **Monthly review (1st):** weight change vs 2 kg, waist, savings vs plan, learning progress vs schedule, plus prompts. If weight loss < 1 kg, show the checklist (sugar, snacks, portions, sleep, walking) and the rule "do NOT add fast days or crash diet".

### 5.10 Settings

- Start values: start date, start weight, start waist, height.
- Targets: monthly loss (2 kg), first goal (70–72), long-term (62–68), waist (90 cm), emergency fund targets, savings per month.
- Schedule editor (which days are fast/workout).
- Salary switch date (default 1 Feb 2027), target join date (default Aug 2027).
- Export all data as JSON; import JSON; reset.
- Theme: light / dark.

---

## 6. Data model (TypeScript)

```ts
type ISODate = string; // "2026-12-21"

interface Settings {
  startDate: ISODate;
  heightCm: number;            // 165
  startWeightKg: number;       // e.g. 78
  startWaistCm?: number;
  targetLossPerMonthKg: number;  // 2
  firstGoalKg: [number, number]; // [70, 72]
  longTermKg: [number, number];  // [62, 68]
  waistTargetCm: number;         // 90
  salarySwitchDate: ISODate;     // "2027-02-01"
  targetJoinDate: ISODate;       // "2027-08-01"
  efMilestone: { date: ISODate; amount: number }; // { "2027-07-31", 68000 }
  efTarget: [number, number];    // [90000, 95000]
  theme: "light" | "dark";
}

type DayType = "normal" | "fast";

interface ScheduleDay {
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday
  dayType: DayType;
  strength: boolean;
  activity: string;               // "Strength workout + walk"
}

interface DailyLog {
  date: ISODate;
  dayType: DayType;
  walkDone: boolean;
  walkMinutes?: number;
  workoutDone?: boolean;
  workoutRounds?: number;
  fastCompleted?: boolean;
  brokeFastGently?: boolean;
  dizzyOnFast?: boolean;
  rules: Record<string, boolean>; // ruleId -> done
  waterL?: number;
  sleepH?: number;
  breakfast?: "idli_sambar" | "poha" | "vada_idli" | "other";
  counterSnacks?: boolean;
  studyMinutes?: number;
  studySplit?: { ownResume: number; newSkills: number };
  dsaDone?: boolean;
  note?: string;
}

interface Measurement {
  id: string;
  date: ISODate;
  kind: "weight" | "waist";
  value: number; // kg or cm
}

interface PhotoLog { id: string; date: ISODate; note: string; blobKey?: string }

interface BloodTest {
  id: "tsh" | "sugar" | "kidney" | "cbc";
  label: string;
  done: boolean;
  date?: ISODate;
  resultNote?: string;
}

interface BudgetPlan {
  id: "now" | "feb2027";
  label: string;
  income: number;
  lines: { categoryId: string; amount: number }[];
}

interface Category {
  id: string;
  label: string;
  kind: "fixed" | "variable" | "saving";
}

interface MonthActual {
  month: string; // "2027-02"
  income: number;
  lines: { categoryId: string; amount: number }[];
}

interface FundEntry {
  id: string;
  date: ISODate;
  fund: "emergency";
  amount: number; // + deposit, - withdrawal
  note?: string;
}

interface Milestone {
  id: string;
  when: string;          // "Mar - Apr 2027"
  startDate: ISODate;
  endDate: ISODate;
  title: string;
  status: "upcoming" | "in_progress" | "done";
}

interface ChecklistItem {
  id: string;
  group: "hr" | "resume" | "money" | "first_steps";
  text: string;
  done: boolean;
  answer?: string;
  answeredOn?: ISODate;
}

interface Application {
  id: string;
  company: string;
  role: string;
  appliedOn: ISODate;
  source?: string;
  status: "applied" | "screening" | "interview" | "offer" | "rejected" | "withdrawn";
  ctcOffered?: number;     // yearly
  coversBond?: boolean;
  notes?: string;
}

type ConceptState = "not_started" | "learning" | "can_explain";

interface Topic {
  id: string;              // "talent-board"
  part: "A" | "B" | "fundamentals";
  title: string;
  summary?: string;
  weekBlockId?: string;
  concepts: { id: string; text: string; state: ConceptState }[];
  resources: { id: string; title: string; url: string; done: boolean }[];
  buildTask?: { text: string; status: "todo" | "doing" | "done" };
  explainTest?: {
    problem: string; architecture: string; choices: string;
    wentWrong: string; howIKnow: string;
  };
  onePager?: string;       // markdown
  notes?: string;
}

interface WeekBlock {
  id: string;
  label: string;           // "Weeks 1-3"
  start: ISODate;
  end: ISODate;
  focus: string;
  topicIds: string[];
}

interface QuizQuestion {
  id: string;
  topicId: string;
  prompt: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}

interface QuizAttempt {
  id: string;
  topicId: string;
  date: ISODate;
  answers: Record<string, string>; // questionId -> optionId
  score: number;
  total: number;
}

interface Review {
  id: string;
  kind: "weekly" | "monthly";
  period: string;          // "2027-W03" or "2027-01"
  wentWell: string;
  slipped: string;
  change: string;
  createdOn: ISODate;
}
```

IndexedDB stores: `settings`, `schedule`, `dailyLogs` (key: date), `measurements`, `photos`, `bloodTests`, `budgetPlans`, `categories`, `monthActuals`, `fundEntries`, `milestones`, `checklist`, `applications`, `topics`, `weekBlocks`, `quizQuestions`, `quizAttempts`, `reviews`.

---

## 7. Calculations and rules

```ts
// BMI
bmi = weightKg / (heightM * heightM);

// Target weight on a given date (straight line, 2 kg per 30.4 days)
targetWeight(date) = startWeight - targetLossPerMonthKg * daysSince(startDate) / 30.4;

// Pace badge (compare latest weigh-in to the target line)
diff = latestWeight - targetWeight(latestDate);
pace = diff <= -0.5 ? "Ahead" : diff <= 0.5 ? "On pace" : "Behind";

// Monthly loss check
monthLoss = firstWeighInOfMonth - lastWeighInOfMonth;
if (monthLoss < 1) showChecklist(["sugar", "snacks", "portions", "sleep", "walking"]);
// Never suggest more fasting or crash dieting.

// Daily rules %
rulesPct = doneRules / totalRules;

// Weekly consistency
workouts = count(logs in week where workoutDone);   // target 3
fasts    = count(logs in week where fastCompleted); // target 2

// Savings rate
savingsRate = (sip + emergencyFund) / income;

// Emergency fund balance
efBalance = sum(fundEntries.amount);

// Exit month cover
exitMonthCost = rent + emi + sip + sentHome + electricity + groceries + transport + phone;
covered = efBalance >= exitMonthCost * 1.5; // 1.5 = buffer for first payday

// Offer recovers bond?
monthlyGain = offerCtc / 12 - currentMonthlyGross;
monthsToRecoverBond = 50000 / monthlyGain;

// Learning progress
topicPct = concepts.filter(c => c.state === "can_explain").length / concepts.length;
blockOverdue = today > block.end && blockPct < 1;
```

**Alerts**
- Sunday and no weight logged this week → "Weigh-in due".
- 14+ days since last waist → "Waist due".
- 1st of the month → "Monthly review due".
- Fast day + `dizzyOnFast` → "Eat now. Never push through dizziness."
- Current week block < 50% with 3 days left → "Behind on learning".
- A week with 60+ study minutes where the present project is under 25% or the new skill under 20% → "Make time for the present project / the new skill".

---

## 8. Design system

Same look as the "My 2027 plan designs" canvas.

| Token | Value |
| --- | --- |
| `--bg` | `#F6F3EC` (warm off-white) |
| `--surface` | `#FFFFFF` |
| `--surface-muted` | `#EDE7DA` |
| `--ink` | `#1D1C1A` |
| `--ink-2` | `#4A4740` |
| `--ink-3` | `#5A574F` |
| `--line` | `#E6E0D3` |
| `--accent` (teal) | `#0E6B63` |
| `--accent-dark` | `#0A4F49` |
| `--accent-tint` | `#E4F1EF` |
| `--warm` (saffron) | `#B8661B` |
| `--warm-dark` | `#8A4A12` |
| `--warm-tint` | `#F3E1CC` |
| `--danger-tint` | `#FBE9E4` |
| `--danger-ink` | `#8C2A14` |

- **Fonts:** Space Grotesk (headings, big numbers), Inter (body).
- **Type scale:** 13 (labels, uppercase + 0.1em tracking), 15–16 (body), 22–28 (section heads), 46–92 (hero numbers / titles).
- **Radius:** 12–14 px cards, 99 px chips. **Spacing:** 8 px grid; card padding 24–28 px.
- **Patterns:** stat tiles (label / big number / one line); cards with a 4 px coloured top border for categories (Health = saffron, Money = ink, Career = teal); chips for day type (`Eat normally` teal tint, `Fast` saffron-dark); tick boxes with a 2 px teal border.
- **Dark mode:** `--bg #141413`, `--surface #1E1D1B`, `--ink #F2EFE8`; keep the accents, lighten the tints.
- **Accessibility:** 4.5:1 text contrast, 44 px touch targets, real `<button>`/`<input>`/`<label>`, visible focus rings, and never colour alone (pair it with an icon or text).

---

## 9. Seed data

Load on first run (and on "reset"). Format as JSON files in `src/seed/`.

### 9.1 Profile and targets

- Male, Mumbai, vegetarian (no eggs). Height 165 cm. Start weight 75–80 kg (enter the exact value on day 1).
- Target pace 2 kg/month. First goal 70–72 kg. Long-term direction 62–68 kg. Waist under 90 cm.
- Tracking: weight weekly, waist every 2 weeks, photo monthly.

### 9.2 Weekly schedule

| Day | Eating | Activity | Strength |
| --- | --- | --- | --- |
| Mon | Normal | Strength workout + walk | yes |
| Tue | FAST | Easy walk | no |
| Wed | Normal | Strength workout + walk | yes |
| Thu | Normal | Walk | no |
| Fri | FAST | Easy walk | no |
| Sat | Normal | Strength workout + walk | yes |
| Sun | Normal | Walk or rest | no |

### 9.3 Daily rules (ids)

| id | Text |
| --- | --- |
| `no_sugary_drinks` | No sugary drinks |
| `tea_limit` | Low-sugar tea, max 1-2 cups |
| `water` | 2.5-3 L water |
| `low_salt` | Low salt, little packaged food |
| `protein_every_meal` | Protein at every meal |
| `sleep` | 7-8 hours sleep |
| `walk_after_meals` | Short walk after meals |
| `early_dinner` | Dinner 2-3 hours before bed |

### 9.4 Fasting rules

- Black coffee only in the morning or early afternoon, max ~2 cups
- Plenty of water
- No strength training on fast days
- Break the fast gently: khichdi, dal or curd, not fried food
- Never extend a fast or add fast days
- Eat if dizzy or shaky

### 9.5 Food plan

- Plate rule: half sabzi/salad, quarter protein, quarter roti/rice.
- Cheap protein: soya chunks, dal/legumes, home-sprouted moong/chana, peanuts/roasted chana, homemade curd, paneer occasionally.
- Breakfast at work: idli with lots of sambar, or poha; swap medu vada for extra idli (vada ~once a week); less coconut chutney.
- Lunch at work: thali/dal-rice, more dal and sabzi, less rice, curd/chaas, skip counter snacks.
- Dinner: 2-3 rotis + sabzi + dal/curd/soya/sprouts/paneer.
- Lazy trick: cook extra dinner, carry for lunch 2-3 days/week.
- Snacks: sprouts chaat, masala chana, homemade bhel, masala peanuts, fruit chaat, masala chaas, chana chaat, boiled corn (chaat masala + lemon).

### 9.6 Workout (Mon/Wed/Sat, ~20 min circuit)

| # | Exercise | Reps | Form guide | Easier version |
| --- | --- | --- | --- | --- |
| 1 | Goblet squat | 10-15 | https://sweat.com/exercises/dumbbell-goblet-squat | Bodyweight squat to a chair |
| 2 | Push-ups | 10-15 | https://nuffieldhealth.com/article/master-the-push-up-with-our-push-up-challenge | https://sweat.com/exercises/incline-push-up · https://sweat.com/exercises/knee-push-ups |
| 3 | One-arm dumbbell row | 10-15 each | https://patient.info/video/bent-over-row-single-arm | Support one hand on a chair |
| 4 | Romanian deadlift | 10-15 | https://rowingstronger.substack.com/p/video-demo-reshoots-goblet-squat | Shorter range, stop at the knees |
| 5 | Shoulder press | 10-15 | https://sweat.com/exercises/standing-dumbbell-shoulder-press | https://sweat.com/exercises/shoulder-press (seated) |
| 6 | Band pull-apart | 10-15 | https://www.roguefitness.com/theindex/movement/how-to-do-band-pull-aparts | Hold the band wider |
| 7 | Plank | 20-40 sec | https://www.bannerhealth.com/healthcareblog/advise-me/how-to-do-a-plank-right-and-get-the-most-benefits | Knee plank |

Progression: Month 1 — 2 rounds. Month 2 — 3 rounds, slower reps, walks to 40 min. Month 3 — more reps/pauses, maybe heavier dumbbells.

Equipment: 2 x 5 kg dumbbells, 10 kg resistance band.

### 9.7 Recipes

- Soya chunks curry — https://hebbarskitchen.com/soya-chunks-curry-recipe-soya-bean-curry/
- Meal maker curry — https://www.vegrecipesofindia.com/soya-chunks-curry/
- Soya chunks curry (pantry staples) — https://indianhealthyrecipes.com/recipes/soya-chunksgranules/
- Moong sprouts chaat — https://www.vegrecipesofindia.com/moong-sprouts-chaat-recipe
- Sprouts salad — https://www.vegrecipesofindia.com/moong-sprouts-salad-recipe
- Sprouted moong chaat — https://archanaskitchen.com/sprouted-moong-chaat-recipe
- More: https://tarladalal.com/recipes-for-protein-rich-foods-indian-veg-protein-rich-recipes-695
- Reference: ICMR-NIN Dietary Guidelines for Indians 2024 — https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf

### 9.8 First steps checklist (`first_steps`)

- Blood tests: thyroid (TSH), blood sugar, kidney function, CBC
- Record starting weight
- Record waist at belly-button level
- Take one starting photo
- Remove packaged snacks and cold drinks from home

Warning signs (always shown): shin dent after 5-second press; new, worsening or one-sided swelling; breathlessness; foamy urine.

### 9.9 Budget categories and plans

| categoryId | Label | Kind | Now (Rs 31,000) | From Feb 2027 (Rs 49,000) |
| --- | --- | --- | --- | --- |
| `rent` | Rent | fixed | 7,000 | 7,000 |
| `sent_home` | Sent home | fixed | 5,000 | 6,000 |
| `electricity` | Electricity | fixed | 1,000 | 1,000 |
| `emi` | Loan EMI | fixed | 3,500 | 3,500 |
| `sip` | Mutual fund SIP | saving | 2,500 | 7,500 |
| `food` | Groceries and food | variable | 5,500 | 5,500 |
| `transport` | Transport | variable | 1,500 | 1,500 |
| `phone` | Phone and internet | variable | 500 | 500 |
| `health` | Health | variable | 500 | 1,500 |
| `personal` | Personal and treats | variable | 1,500 | 4,500 |
| `emergency` | Emergency fund | saving | 2,500 | 10,500 |
| | **Total** | | **31,000** | **49,000** |

Emergency fund milestones: Dec 2026–Jan 2027 at Rs 2,500/month → from Feb 2027 at Rs 10,500/month → ~Rs 68,000 by Jul 2027 → exit month paid from the fund → after joining, refill to 3 months of expenses.

Money checklist (`money`):
- Confirm whether Rs 49,000 is in-hand after PF
- Check loan type and interest rate
- Check whether I have health insurance through work
- Open a separate savings account for the emergency fund
- Feb 2027: set up the new budget and raise the SIP to Rs 7,500
- Exit month: pay rent, EMI, SIP and money sent home from the emergency fund

Decisions: not prepaying the loan for now; avoid lifestyle inflation after the raise.

### 9.10 Career milestones

| id | When | Start | End | Title |
| --- | --- | --- | --- | --- |
| `learn` | Dec 2026 - Apr 2027 | 2026-12-21 | 2027-04-11 | 16-week learning plan: a present project and a new skill every week |
| `raise` | Feb 2027 | 2027-02-01 | 2027-02-28 | Salary ~Rs 49-50k, new budget, update resume and LinkedIn |
| `apply` | Mar - Apr 2027 | 2027-03-01 | 2027-04-30 | Finish the learning plan, mock interviews, start applying |
| `interview` | Apr - Jun 2027 | 2027-04-01 | 2027-06-30 | Interview seriously; ask offers to cover the bond as a joining bonus |
| `resign` | Jun - Jul 2027 | 2027-06-01 | 2027-07-31 | Accept an offer and resign right away; serve 30 days' notice |
| `exit` | Jul - Aug 2027 | 2027-07-01 | 2027-08-31 | Notice ends; last month's salary goes to the bond; emergency fund covers that month |
| `join` | Aug 2027+ | 2027-08-01 | 2027-08-31 | Join the new company with 2 years of experience |

Facts: AI Software Engineer at Tata Consulting Engineers (joined Aug 2025). B.E. IT, University of Mumbai (May 2025). Bond Rs 50,000 if leaving before Aug 2028; plan is for the last month's salary to cover it. Notice period 30 days.

HR checklist (`hr`, answers in writing):
- Can the bond be recovered from my final settlement (last month's salary), and is that all I owe?
- Exact bond amount at exit: does it reduce pro-rata after 2 years?
- When the final settlement is paid after the 30-day notice ends
- Whether the Feb 2027 raise adds conditions (a new bond or a clawback)
- Get all answers in writing (an email from HR)

Resume fixes (`resume`):
- Change "2025 - Present" to "Aug 2025 - Present"
- Add numbers to bullets
- Trim skills to what I can discuss for 2+ minutes
- Get it to one page
- Add "Notice period: 30 days" to profiles

### 9.11 16-week blocks

Every block pairs a present project with a new skill built on it, studied in the same weeks (about 60% present, 40% new). SAP SuccessFactors is not part of the plan.

| id | Label | Start | End | Present project | New skill | Build that ties them together |
| --- | --- | --- | --- | --- | --- | --- |
| `w01` | Weeks 1-3 | 2026-12-21 | 2027-01-10 | talent-board | evals | A labelled test set for Talent Board; measure the current reranking weights on NDCG@k and recall@k |
| `w04` | Weeks 4-5 | 2027-01-11 | 2027-01-24 | logs-rag | retrieval | Hybrid search and a cross-encoder reranker, compared with plain vector search on a test set |
| `w06` | Weeks 6-7 | 2027-01-25 | 2027-02-07 | video-search, crane | yolo-training | YOLO trained on my own safety classes, compared with the stock model |
| `w08` | Weeks 8-9 | 2027-02-08 | 2027-02-21 | cosmos-vlm | transformers, fine-tuning | A small LoRA fine-tune for resume extraction |
| `w10` | Weeks 10-11 | 2027-02-22 | 2027-03-07 | finance-agent | mcp | An MCP server for the finance agent's tools |
| `w12` | Weeks 12-13 | 2027-03-08 | 2027-03-21 | lumen | llmops | Deploy Lumen on Cloud Run with tracing and cost/latency numbers |
| `w14` | Weeks 14-15 | 2027-03-22 | 2027-04-04 | every project (revision) | system-design | A 10x redesign doc for each project; start mock interviews |
| `w16` | Week 16 | 2027-04-05 | 2027-04-11 | — | — | Resume, mock interviews, start applying |

Every week alongside the block: DSA (30 min, a few times a week) and fundamentals.

### 9.12 Topics — present work (on my resume)

**`talent-board` — Talent Board (highest priority).** AI resume screening over ~1,800 resumes; FastAPI + React/TypeScript; adopted by HR.
- Concepts: PyMuPDF vs Surya OCR vs Docling, when each is needed · Structured extraction with gpt-oss:20b via Ollama, JSON-schema output · What makes extraction deterministic (temperature, constrained decoding) · Qwen3-Embedding-8B, why 1024 dims · Normalized embeddings and cosine similarity · PostgreSQL + pgvector; halfvec trade-offs · HNSW vs IVFFlat; HNSW parameters (m, ef_construction, ef_search) · Chunking resumes · Weighted reranking (JD evidence, mandatory/preferred keywords, experience, location): how weights were chosen and validated · Why a local LLM (data privacy)
- Resources:
  - PyMuPDF docs — https://pymupdf.readthedocs.io/en/latest/
  - Surya OCR — https://github.com/VikParuchuri/surya
  - Docling — https://github.com/docling-project/docling
  - Evaluating document parsers for air-gapped RAG — https://dev.to/ashokan/from-pdfs-to-markdown-evaluating-document-parsers-for-air-gapped-rag-systems-58eh
  - Ollama structured outputs docs — https://docs.ollama.com/capabilities/structured-outputs
  - Ollama structured outputs blog — https://ollama.com/blog/structured-outputs
  - Ollama + Pydantic in practice — https://dev.to/jangwook_kim_e31e7291ad98/ollama-structured-outputs-in-practice-getting-type-safe-json-from-local-llms-with-pydantic-m38
  - gpt-oss on Ollama — https://ollama.com/library/gpt-oss
  - Defeating nondeterminism in LLM inference — https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/
  - Qwen3-Embedding-8B model card — https://huggingface.co/Qwen/Qwen3-Embedding-8B
  - Qwen3 Embedding blog — https://qwenlm.github.io/blog/qwen3-embedding
  - Embeddings: what they are and why they matter — https://simonwillison.net/2023/Oct/23/embeddings/
  - Google ML Crash Course: Embeddings — https://developers.google.com/machine-learning/crash-course/embeddings
  - pgvector README — https://github.com/pgvector/pgvector
  - Neon: optimize pgvector search — https://neon.com/docs/ai/ai-vector-search-optimization
  - Pinecone: HNSW explained — https://www.pinecone.io/learn/series/faiss/hnsw/
  - Pinecone: vector indexes compared — https://www.pinecone.io/learn/vector-indexes
  - Weaviate: chunking strategies — https://weaviate.io/blog/chunking-strategies-for-rag
  - Azure: RAG chunking phase — https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-chunking-phase
  - Pinecone: rerankers — https://www.pinecone.io/learn/series/rag/rerankers/
  - Evidently: ranking metrics — https://www.evidentlyai.com/ranking-metrics
  - OWASP Top 10 for LLM apps — https://genai.owasp.org/llm-top-10/

**`logs-rag` — RAG over safety-camera logs.**
- Concepts: Sentence Transformers and MiniLM · ChromaDB collections and top-k retrieval · Semantic search vs metadata filters · Measuring sub-second latency
- Resources: Sentence Transformers — https://sbert.net · all-MiniLM-L6-v2 — https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2 · ChromaDB docs — https://docs.trychroma.com · Python perf_counter — https://docs.python.org/3/library/time.html#time.perf_counter

**`video-search` — Video search pipeline.**
- Concepts: FFmpeg 4-minute CCTV chunks · YOLO violation detection · Local Ollama LLM parses queries · FastAPI serves 10-second clips
- Resources: FFmpeg segment muxer — https://ffmpeg.org/ffmpeg-formats.html#segment · Ultralytics docs — https://docs.ultralytics.com · Predict mode — https://docs.ultralytics.com/modes/predict/ · FastAPI custom responses — https://fastapi.tiangolo.com/advanced/custom-response/

**`crane` — Crane-load detection.**
- Concepts: Monocular depth (MiDaS vs Depth Anything V2) · Relative vs metric depth · SAM segmentation for fall zones · YOLO real-time GPU tracking
- Resources: MiDaS — https://github.com/isl-org/MiDaS · Depth Anything V2 — https://github.com/DepthAnything/Depth-Anything-V2 · Segment Anything — https://github.com/facebookresearch/segment-anything · SAM 2 — https://github.com/facebookresearch/sam2 · Ultralytics track mode — https://docs.ultralytics.com/modes/track/

**`cosmos-vlm` — Cosmos Vision Language Model.**
- Concepts: What a VLM is (vision encoder + projector + LLM) · VLM vs YOLO
- Resources: HF: VLMs explained — https://huggingface.co/blog/vlms · NVIDIA Cosmos Reason — https://github.com/nvidia-cosmos/cosmos-reason1 · NVIDIA blog: post-training Cosmos Reason — https://developer.nvidia.com/blog/maximize-robotics-performance-by-post-training-nvidia-cosmos-reason

**`lumen` — Lumen (personal project).** React + Vite + Node/Express + SQLite + Gemini 2.0.
- Concepts: YouTube/article/text ingestion · Chunking and embeddings · RAG grounding to reduce hallucinations · Flashcard and quiz generation
- Resources: Gemini API — https://ai.google.dev/gemini-api/docs · Gemini embeddings — https://ai.google.dev/gemini-api/docs/embeddings · youtube-transcript-api — https://github.com/jdepoix/youtube-transcript-api · Anthropic: Contextual Retrieval — https://www.anthropic.com/news/contextual-retrieval

**`finance-agent` — Finance Assistant Agent (personal project).** Node + Express + MongoDB + LangGraph.
- Concepts: StateGraph, model/tools nodes, conditional edges · Checkpointer and per-user threads via JWT · Confirmation before destructive actions (interrupts)
- Resources: LangChain Academy: Intro to LangGraph — https://academy.langchain.com/courses/intro-to-langgraph · LangGraph Essentials — https://academy.langchain.com/courses/langgraph-essentials-python · LangGraph JS persistence — https://docs.langchain.com/oss/javascript/langgraph/persistence · Checkpointers — https://docs.langchain.com/oss/javascript/langgraph/checkpointers · Interrupts — https://docs.langchain.com/oss/javascript/langgraph/interrupts

**`fundamentals` — Fundamentals.**
- Concepts: Python · SQL · REST APIs · Docker · Git · Embeddings and vector search in general
- Resources: Python tutorial — https://docs.python.org/3/tutorial/ · SQLBolt — https://sqlbolt.com · MDN HTTP overview — https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview · FastAPI tutorial — https://fastapi.tiangolo.com/tutorial/ · Docker get started — https://docs.docker.com/get-started/ · Pro Git — https://git-scm.com/book/en/v2 · Learn Git Branching — https://learngitbranching.js.org · SBERT semantic search — https://sbert.net/examples/applications/semantic-search/README.html

### 9.13 Topics — new skills (each built on a present project)

**`evals` — Evaluating RAG and LLMs.** Paired with Talent Board. Build: a labelled test set for Talent Board.
- Concepts: recall@k, MRR, NDCG · Faithfulness and answer relevance · LLM-as-judge
- Resources: Ragas — https://docs.ragas.io · Ragas paper — https://arxiv.org/abs/2309.15217 · Evidently ranking metrics — https://www.evidentlyai.com/ranking-metrics · Your AI product needs evals — https://hamel.dev/blog/posts/evals/ · Evaluating LLM-evaluators — https://eugeneyan.com/writing/llm-evaluators/

**`retrieval` — Better retrieval.** Paired with the logs RAG. Build: hybrid search and a reranker, compared on a test set.
- Concepts: Hybrid search (keyword + vector, RRF) · Cross-encoder rerankers vs bi-encoders
- Resources: Supabase hybrid search — https://supabase.com/docs/guides/ai/hybrid-search · Neon BM25 + vector RRF — https://neon.com/guides/hybrid-search-postgres-bm25-vector-rrf · SBERT retrieve & re-rank — https://sbert.net/examples/applications/retrieve_rerank/README.html · Pinecone rerankers — https://www.pinecone.io/learn/series/rag/rerankers/

**`yolo-training` — Custom YOLO training.** Paired with video search and crane detection. Build: YOLO on my own safety classes.
- Concepts: Dataset format, train/val split, labelling · Precision, recall, mAP50 and mAP50-95
- Resources: Ultralytics train — https://docs.ultralytics.com/modes/train/ · Ultralytics performance metrics — https://docs.ultralytics.com/guides/yolo-performance-metrics/

**`fine-tuning` — LoRA fine-tuning.** Paired with the Cosmos VLM (with transformers). Build: a small LoRA fine-tune for resume extraction.
- Concepts: LoRA and QLoRA (what is trained, what is frozen) · Preparing a small instruction dataset from my own extraction outputs
- Resources: Unsloth fine-tuning guide — https://unsloth.ai/docs/get-started/fine-tuning-llms-guide · HF PEFT — https://huggingface.co/docs/peft · QLoRA paper — https://arxiv.org/abs/2305.14314

**`mcp` — MCP in depth.** Paired with the finance agent. Build: an MCP server for the finance agent's tools.
- Concepts: Tools, resources and prompts · Transports
- Resources: MCP docs — https://modelcontextprotocol.io · TypeScript SDK — https://github.com/modelcontextprotocol/typescript-sdk · Anthropic Academy: Intro to MCP — https://anthropic.skilljar.com/introduction-to-model-context-protocol · HF MCP course — https://huggingface.co/learn/mcp-course/unit0/introduction

**`llmops` — Production and LLMOps.** Paired with Lumen. Build: deploy Lumen on Cloud Run with tracing.
- Concepts: Logging, tracing, monitoring · Caching, cost and latency
- Resources: Langfuse — https://langfuse.com/docs · OpenTelemetry GenAI — https://opentelemetry.io/docs/specs/semconv/gen-ai/ · Cloud Run docs — https://cloud.google.com/run/docs · Made With ML — https://madewithml.com

**`system-design` — AI system design.** Paired with every project (revision). Build: redesign each project at 10x scale.
- Resources: System Design Primer — https://github.com/donnemartin/system-design-primer · Building a generative AI platform — https://huyenchip.com/2024/07/25/genai-platform.html · Patterns for LLM systems — https://eugeneyan.com/writing/llm-patterns/

**`transformers` — Transformers and attention.** Paired with the Cosmos VLM.
- Concepts: Self-attention, multi-head attention, positional encoding · Decoder-only vs encoder models
- Resources: Illustrated Transformer — https://jalammar.github.io/illustrated-transformer/ · 3Blue1Brown neural networks — https://www.3blue1brown.com/topics/neural-networks · Let's build GPT — https://www.youtube.com/watch?v=kCc8FmEb1nY · Zero to Hero — https://karpathy.ai/zero-to-hero.html

**`dsa` — DSA (30 min, a few times a week).**
- Concepts: Arrays, hashing, two pointers, sliding window · Stacks, binary search, linked lists, trees · Graphs, heaps, basic DP
- Resources: NeetCode roadmap — https://neetcode.io/roadmap · Striver A2Z sheet — https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2

"Explain without notes" test (for every present-work bullet): problem solved · end-to-end architecture · why each choice and the alternatives · what went wrong · how I know it works. Method: read the code line by line, rebuild a small version with Claude as a tutor, write a one-page explanation in my own words.

### 9.14 Quiz seed — Talent Board (correct answer marked ✅)

1. **Scanned resume, PyMuPDF returns almost no text. Why?** ✅ No text layer, only an image → needs OCR (Surya) · Can't read non-UTF-8 fonts · Skips pages with tables · File too large. *Explanation:* PyMuPDF reads the text layer; scans are images.
2. **What does constrained decoding (JSON schema in Ollama) guarantee?** ✅ Valid JSON matching the schema's structure · Every value correct · Byte-identical output on any hardware · No invented skills. *Explanation:* it controls the shape, not the facts.
3. **What does temperature 0 do?** ✅ Greedy sampling, less run-to-run variation · Forces the schema · Faster GPU · Shorter output.
4. **Why can you use only 1024 of Qwen3-Embedding-8B's 4096 dims?** ✅ Matryoshka (MRL) training: the first N dims still work · pgvector applies PCA · Last dims are zero · Ollama quantizes.
5. **After truncating to 1024 dims, what next?** ✅ Re-normalize to unit length · Nothing · Multiply by 4 · Retrain.
6. **Why not index 4096-dim vectors in pgvector HNSW directly?** ✅ Index limits: vector 2,000 dims, halfvec 4,000 · No HNSW support · No cosine on large vectors · Columns capped at 1024.
7. **halfvec vs vector trade-off?** ✅ Half the storage (2 bytes/dim), small precision loss · Doubles recall · Can't use HNSW · Only L2.
8. **HNSW vs IVFFlat?** ✅ HNSW: better speed-recall, builds on empty table; IVFFlat: faster build, less memory, needs data first · IVFFlat always better recall · Same algorithm · Both exact.
9. **Raising hnsw.ef_search at query time?** ✅ Higher recall, slower queries · Rebuilds index · Less memory · No effect.
10. **How do you know your reranking weights are good?** ✅ Labelled set of JDs with HR-judged candidates; compare weight settings on NDCG@k / recall@k · HR said it felt better · LLM chose them · Equal weights.

---

## 10. Build phases and acceptance criteria

### Phase 0 — Setup (½ day)
- Vite + React + TS project, Tailwind, router, design tokens as CSS variables, fonts.
- ✅ Empty pages render with the nav; tokens visible on a style-guide page.

### Phase 1 — Data layer + seed (1 day)
- IndexedDB (Dexie) stores from §6; seed loader from §9; export/import JSON.
- ✅ First run loads all seed data. Export → reset → import restores everything.

### Phase 2 — Daily log + dashboard (2 days)
- `/log` with autosave; `/` with Today card, rules ring, tiles, alerts.
- ✅ Logging a day takes < 60 s on a phone. The dashboard shows the right day type for any date.

### Phase 3 — Health (2 days)
- Measurements, weight/waist charts with target line, monthly table, heatmap, blood tests, photo notes, routine page.
- ✅ The pace badge matches §7 for test data. A month with < 1 kg loss shows the checklist and never suggests more fasting.

### Phase 4 — Money (1–2 days)
- Plans, monthly actuals, planned vs actual, emergency fund ledger, exit-month planner.
- ✅ Totals match §9.9 (31,000 / 49,000). The active plan switches on the salary date.

### Phase 5 — Learning + quiz (2–3 days)
- 16-week blocks, topics, concept states, explain test, markdown one-pager, resources, balance meter, quiz with attempts and weak spots.
- ✅ The current block is highlighted by date. A topic % updates when a concept moves to "can explain". Quiz scores are saved.

### Phase 6 — Career + reviews (1–2 days)
- Timeline, countdown, HR/resume checklists with answers, applications tracker, offer comparison, weekly/monthly reviews.
- ✅ The offer comparison shows months to recover Rs 50,000. Reviews auto-fill the week's stats.

### Phase 7 — PWA + polish (1 day)
- Installable, offline, dark mode, accessibility pass (keyboard, contrast, labels).
- ✅ Works offline after first load; Lighthouse accessibility ≥ 95.

### Phase 8 (optional) — v2 sync + deploy
- FastAPI/Express API, Postgres, JWT, Docker, Cloud Run, logging and basic metrics.
- ✅ Data syncs between phone and laptop; the deploy is reproducible from a Dockerfile.

---

## 11. Folder structure (v1)

```
src/
  app/            router, layout, nav
  pages/          Dashboard, Log, Health, Routine, Money, Career, Learn, Topic, Quiz, Review, Settings
  components/     StatTile, Card, Chip, Checklist, ProgressRing, Heatmap, Timeline, Charts/*
  db/             dexie.ts, repositories/*
  seed/           settings.json, schedule.json, rules.json, workout.json, budget.json,
                  milestones.json, checklists.json, weekBlocks.json, topics.json, quiz-talent-board.json
  lib/            dates.ts, calc.ts (all §7 formulas), alerts.ts
  styles/         tokens.css, globals.css
tests/            calc.test.ts, alerts.test.ts (Vitest)
```

Write unit tests for every formula in `lib/calc.ts` and every rule in `lib/alerts.ts` before building the UI that uses them.

---

## 12. Privacy and safety notes

- Health and money data stay on the device in v1. Exports are plain JSON: keep them somewhere private.
- The site never gives medical advice. It only shows my own plan's rules and the warning signs, and points me to a doctor for those.
- No feature should ever suggest adding fast days, extending a fast or crash dieting.
- Bond and HR items are reminders to confirm in writing, not legal advice.