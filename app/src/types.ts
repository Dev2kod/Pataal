export type ISODate = string;
export type DayType = "normal" | "fast";

export interface Settings {
  startDate: ISODate;
  heightCm: number;
  startWeightKg: number;
  startWaistCm?: number;
  targetLossPerMonthKg: number;
  firstGoalKg: [number, number];
  longTermKg: [number, number];
  waistTargetCm: number;
  salarySwitchDate: ISODate;
  targetJoinDate: ISODate;
  efMilestone: { date: ISODate; amount: number };
  efTarget: [number, number];
  bondAmount: number;
  theme: "system" | "light" | "dark";
}

export interface ScheduleDay { weekday: number; dayType: DayType; strength: boolean; activity: string }

export interface DailyLog {
  date: ISODate;
  walkDone?: boolean;
  walkMinutes?: number;
  workoutDone?: boolean;
  workoutRounds?: number;
  fastCompleted?: boolean;
  brokeFastGently?: boolean;
  dizzyOnFast?: boolean;
  rules: Record<string, boolean>;
  waterL?: number;
  sleepH?: number;
  breakfast?: string;
  counterSnacks?: boolean;
  studyOwn?: number;
  studyNew?: number;
  dsaDone?: boolean;
  note?: string;
}

export interface Measurement { id: string; date: ISODate; kind: "weight" | "waist"; value: number }
export interface PhotoLog { id: string; date: ISODate; note: string }
export interface BloodTest { id: string; label: string; done: boolean; date?: ISODate; resultNote?: string }
export interface Category { id: string; label: string; kind: "fixed" | "variable" | "saving" }
export interface BudgetPlan { id: "now" | "feb2027"; label: string; income: number; lines: Record<string, number> }
export interface MonthActual { income?: number; lines: Record<string, number> }
export interface FundEntry { id: string; date: ISODate; amount: number; note?: string }
export type MilestoneStatus = "upcoming" | "in_progress" | "done";
export interface Milestone { id: string; when: string; startDate: ISODate; endDate: ISODate; title: string; short: string }
export interface ChecklistItem {
  id: string; group: "hr" | "resume" | "money" | "first_steps"; text: string;
  done: boolean; answer?: string; answeredOn?: ISODate;
}
export type AppStatus = "applied" | "screening" | "interview" | "offer" | "rejected" | "withdrawn";
export interface Application {
  id: string; company: string; role: string; appliedOn: ISODate; source?: string;
  status: AppStatus; ctcOffered?: number; coversBond?: boolean; notes?: string;
  /** Monthly take-home from the offer letter's salary split. Preferred over CTC / 12 when set. */
  inHandOffered?: number;
}
export type ConceptState = "not_started" | "learning" | "can_explain";
export interface TopicSeed {
  id: string; part: "A" | "B" | "fundamentals"; title: string; summary?: string;
  concepts: { id: string; text: string }[];
  resources: { id: string; title: string; url: string }[];
  buildTask?: string;
}
export interface TopicState {
  concepts: Record<string, ConceptState>;
  resources: Record<string, boolean>;
  buildStatus?: "todo" | "doing" | "done";
  explain?: { problem?: string; architecture?: string; choices?: string; wentWrong?: string; howIKnow?: string };
  onePager?: string;
  notes?: string;
}
export interface WeekBlock {
  id: string; label: string; start: ISODate; end: ISODate; focus: string;
  present: string[]; skills: string[]; build?: string;
  topicIds: string[]; // present + skills, used for progress
}
export interface QuizQuestion { id: string; topicId: string; prompt: string; options: string[]; explanation: string }
export interface QuizAttempt { id: string; topicId: string; date: ISODate; missed: string[]; score: number; total: number }
export interface Review { id: string; kind: "weekly" | "monthly"; period: string; wentWell: string; slipped: string; change: string; createdOn: ISODate }

export interface Data {
  settings: Settings;
  schedule: ScheduleDay[];
  logs: Record<ISODate, DailyLog>;
  measurements: Measurement[];
  photos: PhotoLog[];
  bloodTests: BloodTest[];
  monthActuals: Record<string, MonthActual>;
  fundEntries: FundEntry[];
  milestoneStatus: Record<string, MilestoneStatus>;
  checklist: ChecklistItem[];
  applications: Application[];
  topics: Record<string, TopicState>;
  quizAttempts: QuizAttempt[];
  reviews: Review[];
  /** When each part last changed, for syncing between devices (see lib/sync.ts). */
  sync?: { stamps: Record<string, number> };
}
