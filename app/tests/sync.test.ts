import { produce } from "immer";
import { describe, expect, it } from "vitest";
import { seedData } from "../src/seed";
import { mergeData, stamp } from "../src/lib/sync";
import type { Data } from "../src/types";

/** One local change, stamped the way the store does it. */
const change = (d: Data, at: number, fn: (x: Data) => void) => stamp(d, produce(d, fn), at);
const log = (date: string, extra: object = {}) => ({ date, rules: {}, ...extra });

describe("sync merge", () => {
  it("stamps only what changed", () => {
    const a = change(seedData(), 100, (x) => { x.logs["2027-01-05"] = log("2027-01-05", { walkDone: true }); });
    expect(a.sync!.stamps).toEqual({ "logs/2027-01-05": 100 });
    const b = change(a, 200, (x) => { x.settings.heightCm = 166; });
    expect(b.sync!.stamps).toEqual({ "logs/2027-01-05": 100, settings: 200 });
  });

  it("different days logged on two devices are both kept", () => {
    const base = seedData();
    const phone = change(base, 100, (x) => { x.logs["2027-01-05"] = log("2027-01-05", { walkDone: true }); });
    const laptop = change(base, 110, (x) => { x.logs["2027-01-04"] = log("2027-01-04", { dsaDone: true }); });
    const m = mergeData(phone, laptop);
    expect(m.logs["2027-01-05"].walkDone).toBe(true);
    expect(m.logs["2027-01-04"].dsaDone).toBe(true);
    expect(mergeData(laptop, phone).logs).toEqual(m.logs); // same answer from either side
  });

  it("the same day edited on two devices: the later edit wins", () => {
    const base = seedData();
    const phone = change(base, 100, (x) => { x.logs["2027-01-05"] = log("2027-01-05", { waterL: 2 }); });
    const laptop = change(base, 200, (x) => { x.logs["2027-01-05"] = log("2027-01-05", { waterL: 3 }); });
    expect(mergeData(phone, laptop).logs["2027-01-05"].waterL).toBe(3);
    expect(mergeData(laptop, phone).logs["2027-01-05"].waterL).toBe(3);
  });

  it("a deletion on one device stays deleted on the other", () => {
    const both = change(seedData(), 100, (x) => { x.measurements.push({ id: "m1", date: "2027-01-03", kind: "weight", value: 77 }, { id: "m2", date: "2027-01-10", kind: "weight", value: 76.5 }); });
    const phone = change(both, 200, (x) => { x.measurements = x.measurements.filter((m) => m.id !== "m1"); });
    const laptop = change(both, 150, (x) => { x.fundEntries.push({ id: "f1", date: "2027-01-01", amount: 2500 }); });
    const m = mergeData(laptop, phone);
    expect(m.measurements.map((x) => x.id)).toEqual(["m2"]);
    expect(m.fundEntries.map((x) => x.id)).toEqual(["f1"]);
  });

  it("a fresh device joining takes everything from the server", () => {
    const server = change(seedData(), 100, (x) => {
      x.logs["2027-01-05"] = log("2027-01-05", { walkDone: true });
      x.checklist[0].done = true;
      x.settings.startWeightKg = 79;
    });
    const fresh = seedData(); // no stamps at all
    const m = mergeData(fresh, server);
    expect(m.logs["2027-01-05"].walkDone).toBe(true);
    expect(m.checklist[0].done).toBe(true);
    expect(m.settings.startWeightKg).toBe(79);
    expect(m.checklist.map((c) => c.id)).toEqual(seedData().checklist.map((c) => c.id)); // order kept
  });

  it("two devices that both had data before sync existed: nothing is dropped", () => {
    const phone = { ...seedData(), logs: { "2027-01-05": log("2027-01-05", { walkDone: true }) } };
    const laptop = { ...seedData(), logs: { "2027-01-06": log("2027-01-06", { walkDone: true }) } };
    expect(Object.keys(mergeData(phone, laptop).logs).sort()).toEqual(["2027-01-05", "2027-01-06"]);
  });

  it("erase everything on one device reaches the other", () => {
    const used = change(seedData(), 100, (x) => { x.logs["2027-01-05"] = log("2027-01-05"); x.fundEntries.push({ id: "f1", date: "2027-01-01", amount: 2500 }); });
    const erased = stamp(used, seedData(), 200);
    const m = mergeData(used, erased);
    expect(m.logs).toEqual({}); expect(m.fundEntries).toEqual([]);
  });
});

describe("sameData", () => {
  it("ignores the order of lists and keys", async () => {
    const { sameData } = await import("../src/lib/sync");
    const a = change(seedData(), 100, (x) => { x.logs["b"] = log("b"); x.logs["a"] = log("a"); x.fundEntries.push({ id: "1", date: "d", amount: 1 }, { id: "2", date: "d", amount: 2 }); });
    const b = { ...a, logs: { a: a.logs.a, b: a.logs.b }, fundEntries: [...a.fundEntries].reverse() };
    expect(sameData(a, b)).toBe(true);
    expect(sameData(a, change(a, 200, (x) => { x.logs.a.walkDone = true; }))).toBe(false);
  });
});
