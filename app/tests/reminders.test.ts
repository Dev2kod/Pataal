import { describe, expect, it } from "vitest";
import { seedData } from "../src/seed";
import { alerts } from "../src/lib/alerts";
import { migrate } from "../src/lib/migrate";

const d = () => seedData();
const ids = (data: ReturnType<typeof d>, now: string) => alerts(data, now).map((a) => a.id);

describe("reminders", () => {
  it("monthly review shows on days 1-7 until it is written", () => {
    expect(ids(d(), "2027-02-01")).toContain("monthly");
    expect(ids(d(), "2027-02-07")).toContain("monthly");
    expect(ids(d(), "2027-02-08")).not.toContain("monthly");
    const data = d(); data.reviews.push({ id: "r", kind: "monthly", period: "2027-01", wentWell: "", slipped: "", change: "", createdOn: "2027-02-02" });
    expect(ids(data, "2027-02-03")).not.toContain("monthly");
  });

  it("weekly review on Sunday until this week's review exists", () => {
    expect(ids(d(), "2027-01-10")).toContain("weekly"); // Sunday
    expect(ids(d(), "2027-01-09")).not.toContain("weekly"); // Saturday
    const data = d(); data.reviews.push({ id: "r", kind: "weekly", period: "2027-W01", wentWell: "", slipped: "", change: "", createdOn: "2027-01-10" });
    expect(ids(data, "2027-01-10")).not.toContain("weekly");
  });

  it("a missed Sunday weigh-in is caught up on Monday, but not on day 1", () => {
    expect(ids(d(), "2027-01-11")).toContain("weigh"); // Monday after an empty week
    const data = d(); data.measurements.push({ id: "w", date: "2027-01-10", kind: "weight", value: 77 });
    expect(ids(data, "2027-01-11")).not.toContain("weigh");
    const late = d(); late.measurements.push({ id: "w", date: "2027-01-11", kind: "weight", value: 77 });
    expect(ids(late, "2027-01-11")).not.toContain("weigh"); // weighed this Monday instead
    expect(ids(d(), "2026-12-21")).not.toContain("weigh"); // plan's first day
    expect(ids(d(), "2027-01-12")).not.toContain("weigh"); // Tuesday: no nagging
  });
});

describe("migrate", () => {
  it("an old backup with the depth look and missing fields loads cleanly", () => {
    const old = { ...d(), zoom: "pataal", settings: { ...d().settings, theme: "depth" }, checklist: [] } as unknown as Parameters<typeof migrate>[0];
    delete (old as { bloodTests?: unknown }).bloodTests;
    const m = migrate(old);
    expect("zoom" in m).toBe(false);
    expect(m.settings.theme).toBe("system");
    expect(m.checklist.length).toBe(d().checklist.length);
    expect(m.bloodTests.length).toBe(4);
  });
  it("keeps what was saved", () => {
    const saved = d(); saved.logs["2027-01-05"] = { date: "2027-01-05", rules: { water: true } }; saved.settings.startWeightKg = 80;
    const m = migrate(saved);
    expect(m.logs["2027-01-05"].rules.water).toBe(true); expect(m.settings.startWeightKg).toBe(80);
  });
});

describe("logging streak", () => {
  it("counts days in a row with anything ticked, and does not break while today is still empty", async () => {
    const { logStreak } = await import("../src/lib/calc");
    const data = d();
    data.logs["2027-01-03"] = { date: "2027-01-03", rules: { water: true } };
    data.logs["2027-01-04"] = { date: "2027-01-04", rules: {}, walkDone: true };
    data.logs["2027-01-05"] = { date: "2027-01-05", rules: {}, fastCompleted: true };
    expect(logStreak(data, "2027-01-05")).toBe(3);
    expect(logStreak(data, "2027-01-06")).toBe(3); // today not logged yet
    expect(logStreak(data, "2027-01-07")).toBe(0); // a whole day missed
    data.logs["2027-01-02"] = { date: "2027-01-02", rules: {} }; // opened but nothing ticked
    expect(logStreak(data, "2027-01-05")).toBe(3);
  });
});
