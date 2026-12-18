import type { Data } from "../types";

/**
 * Sync between devices without losing entries.
 *
 * The data is split into small "units": settings, the schedule, one day's log, one topic, one
 * month's actuals, one measurement, one fund entry, and so on. Every change records when each
 * unit last changed (`sync.stamps`, ms since 1970). A unit that was deleted keeps its stamp, so
 * the deletion travels too. Merging two copies keeps, unit by unit, whichever changed last.
 */

const WHOLE = ["settings", "schedule"] as const;
const MAPS = ["logs", "topics", "monthActuals", "milestoneStatus"] as const;
const LISTS = ["measurements", "photos", "bloodTests", "fundEntries", "checklist", "applications", "quizAttempts", "reviews"] as const;

export type Stamps = Record<string, number>;

/** Every unit of the data, keyed like "settings", "logs/2027-01-05" or "measurements/ab12cd". */
export function units(d: Data): Map<string, unknown> {
  const m = new Map<string, unknown>();
  for (const k of WHOLE) m.set(k, d[k]);
  for (const k of MAPS) for (const [id, v] of Object.entries(d[k] ?? {})) m.set(`${k}/${id}`, v);
  for (const k of LISTS) for (const it of (d[k] ?? []) as { id: string }[]) m.set(`${k}/${it.id}`, it);
  return m;
}

/**
 * Stamps every unit that differs between prev and next with `at`. Relies on immer keeping
 * unchanged objects identical, so the comparison is by reference and cheap.
 */
export function stamp(prev: Data, next: Data, at: number): Data {
  const a = units(prev); const b = units(next);
  const stamps: Stamps = { ...prev.sync?.stamps };
  let changed = false;
  for (const k of new Set([...a.keys(), ...b.keys()])) if (a.get(k) !== b.get(k)) { stamps[k] = at; changed = true; }
  return changed || next.sync !== prev.sync ? { ...next, sync: { stamps } } : next;
}

/** Merges two copies unit by unit: the later change wins; on a tie (or no stamps) a unit that exists beats one that does not. */
export function mergeData(local: Data, remote: Data): Data {
  const ls = local.sync?.stamps ?? {}; const rs = remote.sync?.stamps ?? {};
  const lu = units(local); const ru = units(remote);
  const keys = new Set([...lu.keys(), ...ru.keys(), ...Object.keys(ls), ...Object.keys(rs)]);
  const pick = new Map<string, unknown>(); const stamps: Stamps = {};
  for (const k of keys) {
    const a = ls[k] ?? 0; const b = rs[k] ?? 0;
    const v = a > b ? lu.get(k) : b > a ? ru.get(k) : lu.has(k) ? lu.get(k) : ru.get(k);
    if (a || b) stamps[k] = Math.max(a, b);
    if (v !== undefined) pick.set(k, v);
  }

  const out = { ...local } as Record<string, unknown>;
  for (const k of WHOLE) out[k] = pick.get(k) ?? local[k];
  for (const k of MAPS) {
    const obj: Record<string, unknown> = {};
    for (const [key, v] of pick) if (key.startsWith(k + "/")) obj[key.slice(k.length + 1)] = v;
    out[k] = obj;
  }
  for (const k of LISTS) {
    // keep this device's order, then add items only the other copy has
    const ids = [...(local[k] ?? []), ...(remote[k] ?? [])].map((x) => (x as { id: string }).id);
    out[k] = [...new Set(ids)].map((id) => pick.get(`${k}/${id}`)).filter((x) => x !== undefined);
  }
  out.sync = { stamps };
  return out as unknown as Data;
}

/** JSON with object keys sorted, so the same content always gives the same text. */
const canon = (v: unknown): string =>
  v === null || typeof v !== "object" ? JSON.stringify(v) ?? "null"
    : Array.isArray(v) ? `[${v.map(canon).join(",")}]`
      : `{${Object.keys(v).sort().filter((k) => (v as Record<string, unknown>)[k] !== undefined).map((k) => `${JSON.stringify(k)}:${canon((v as Record<string, unknown>)[k])}`).join(",")}}`;

/** True when both copies hold the same units and stamps, whatever order lists and keys are in. */
export function sameData(a: Data, b: Data): boolean {
  const ua = units(a); const ub = units(b);
  if (ua.size !== ub.size || canon(a.sync?.stamps ?? {}) !== canon(b.sync?.stamps ?? {})) return false;
  for (const [k, v] of ua) if (!ub.has(k) || canon(v) !== canon(ub.get(k))) return false;
  return true;
}
