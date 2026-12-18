import { describe, expect, it } from "vitest";
import { PLANS, seedData } from "../src/seed";
import { activePlan, bmi, exitCover, exitMonthCost, expectedEf, lossBand, monthLoss, offerMath, offerMonthly, paceFromDiff, planTotal, planWeek, plannedSavings, targetWeight, topicPct, blockPct, blockOverdue, studyLopsided } from "../src/lib/calc";
import { alerts } from "../src/lib/alerts";
import { TOPICS, WEEK_BLOCKS } from "../src/seed";
import { addDays, isoWeek, weekStart } from "../src/lib/dates";

const d = () => seedData();

describe("calc", () => {
  it("bmi", () => expect(bmi(78, 165)).toBeCloseTo(28.65, 1));
  it("target weight falls 2 kg per 30.4 days and is flat before the start", () => {
    const s = d().settings;
    expect(targetWeight(s, "2026-12-01")).toBe(78);
    expect(targetWeight(s, "2027-01-20")).toBeCloseTo(78 - (2 * 30) / 30.4, 5);
  });
  it("pace badge", () => {
    expect(paceFromDiff(-0.6)).toBe("Ahead"); expect(paceFromDiff(0.5)).toBe("On pace"); expect(paceFromDiff(0.6)).toBe("Behind");
  });
  it("month loss and bands", () => {
    const ms = [{ id: "1", date: "2027-01-03", kind: "weight" as const, value: 78 }, { id: "2", date: "2027-01-31", kind: "weight" as const, value: 77.4 }];
    expect(monthLoss(ms, "2027-01")).toBeCloseTo(0.6); expect(monthLoss(ms, "2027-02")).toBeNull();
    expect(lossBand(2)).toBe("green"); expect(lossBand(1.5)).toBe("amber"); expect(lossBand(0.6)).toBe("red");
  });
  it("budget totals match the plan", () => {
    expect(planTotal(PLANS[0])).toBe(31000); expect(planTotal(PLANS[1])).toBe(49000); expect(plannedSavings(PLANS[1])).toBe(18000);
  });
  it("plan switches on the salary date", () => {
    const s = d().settings;
    expect(activePlan(s, "2027-01-31").id).toBe("now"); expect(activePlan(s, "2027-02-01").id).toBe("feb2027");
  });
  it("emergency fund reaches Rs 68,000 by Jul 2027", () => expect(expectedEf(d().settings, "2027-07")).toBe(68000));
  it("exit month cover uses a 1.5x buffer", () => {
    expect(exitMonthCost(PLANS[1])).toBe(32500);
    expect(exitCover(48750, PLANS[1]).covered).toBe(true); expect(exitCover(48000, PLANS[1]).covered).toBe(false);
  });
  it("offer recovers the bond, take-home against take-home", () => {
    expect(offerMath(63000, 49000, 50000).monthsToRecoverBond).toBeCloseTo(50000 / 14000, 5);
    expect(offerMath(45000, 49000, 50000).monthsToRecoverBond).toBe(Infinity);
  });
  it("offer monthly prefers take-home and marks CTC / 12 as gross", () => {
    expect(offerMonthly({ ctcOffered: 900000, inHandOffered: 63000 })).toEqual({ amount: 63000, exact: true });
    expect(offerMonthly({ ctcOffered: 900000 })).toEqual({ amount: 75000, exact: false });
    expect(offerMonthly({})).toBeNull();
  });
  it("learning progress", () => {
    const data = d(); data.topics["logs-rag"] = { concepts: { c1: "can_explain", c2: "learning" }, resources: {} };
    expect(topicPct(data, "logs-rag")).toBe(0.25);
    expect(blockPct(data, WEEK_BLOCKS[1])).toBeCloseTo(1 / 6); // logs RAG (4 concepts) + better retrieval (2)
    expect(blockOverdue(data, WEEK_BLOCKS[1], "2027-01-25")).toBe(true); expect(blockOverdue(data, WEEK_BLOCKS[1], "2027-01-24")).toBe(false);
  });
  it("every block pairs a present project with a new skill, and SAP is gone", () => {
    for (const b of WEEK_BLOCKS.filter((x) => x.topicIds.length)) {
      expect(b.skills.length).toBeGreaterThan(0);
      for (const id of b.present) expect(TOPICS.find((t) => t.id === id)?.part).toBe("A");
      for (const id of b.skills) expect(TOPICS.find((t) => t.id === id)?.part).toBe("B");
    }
    expect(TOPICS.some((t) => /successfactors|sap/i.test(t.id + t.title))).toBe(false);
    expect(WEEK_BLOCKS[0].start).toBe("2026-12-21"); expect(WEEK_BLOCKS.at(-1)!.end).toBe("2027-04-11");
    for (let i = 1; i < WEEK_BLOCKS.length; i++) expect(addDays(WEEK_BLOCKS[i - 1].end, 1)).toBe(WEEK_BLOCKS[i].start);
  });
  it("study balance nudges only when one side is nearly skipped", () => {
    expect(studyLopsided(30, 20)).toBeNull(); expect(studyLopsided(60, 40)).toBeNull();
    expect(studyLopsided(100, 10)).toBe("new"); expect(studyLopsided(10, 100)).toBe("present");
  });
  it("plan week", () => { const s = d().settings; expect(planWeek(s, "2026-12-17")).toBe(0); expect(planWeek(s, "2026-12-21")).toBe(1); expect(planWeek(s, "2027-04-11")).toBe(16); });
  it("dates", () => { expect(weekStart("2026-12-20")).toBe("2026-12-14"); expect(isoWeek("2027-01-03")).toBe("2026-W53"); expect(isoWeek("2027-01-04")).toBe("2027-W01"); });
});

describe("alerts", () => {
  it("before the start only shows the countdown", () => expect(alerts(d(), "2026-12-17").map((a) => a.id)).toEqual(["prestart"]));
  it("Sunday without a weigh-in", () => expect(alerts(d(), "2027-01-03").some((a) => a.id === "weigh")).toBe(true));
  it("dizzy on a fast says eat, and no alert ever suggests more fasting", () => {
    const data = d(); data.logs["2027-01-05"] = { date: "2027-01-05", rules: {}, dizzyOnFast: true };
    data.measurements.push({ id: "1", date: "2026-12-21", kind: "weight", value: 78 }, { id: "2", date: "2026-12-28", kind: "weight", value: 77.8 });
    const a = alerts(data, "2027-01-05");
    expect(a[0].title).toBe("Eat now."); expect(a.some((x) => x.id === "slow")).toBe(true);
    for (const x of a) expect(/add (a )?fast day|fast longer|extend/i.test(`${x.title} ${x.body ?? ""}`.replace("Do NOT add fast days", ""))).toBe(false);
  });
  it("behind on learning near the end of a block", () => { expect(alerts(d(), "2027-01-22").some((a) => a.id === "learn")).toBe(true); expect(alerts(d(), "2027-01-15").some((a) => a.id === "learn")).toBe(false); });
});
