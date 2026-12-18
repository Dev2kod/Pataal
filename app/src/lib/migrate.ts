import { seedData } from "../seed";
import type { Data } from "../types";

/** Brings saved data (from this browser or an imported backup) up to the current shape. */
export function migrate(saved: Partial<Data>): Data {
  const seed = seedData();
  const { zoom: _oldZoom, ...rest } = saved as Partial<Data> & { zoom?: unknown };
  const data = { ...seed, ...rest, settings: { ...seed.settings, ...rest.settings } } as Data;
  // the old "depth" look (colours changing per page) became "match the device"
  if (!["system", "light", "dark"].includes(data.settings.theme)) data.settings.theme = "system";
  // keep new seed checklist items and blood tests that older saves do not have
  data.checklist = [...data.checklist];
  for (const c of seed.checklist) if (!data.checklist.some((x) => x.id === c.id)) data.checklist.push(c);
  data.bloodTests = [...data.bloodTests];
  for (const b of seed.bloodTests) if (!data.bloodTests.some((x) => x.id === b.id)) data.bloodTests.push(b);
  if (!data.schedule?.length || data.schedule.length !== 7) data.schedule = seed.schedule;
  return data;
}
