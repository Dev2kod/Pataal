import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { produce } from "immer";
import { get as idbGet, set as idbSet, del as idbDel } from "idb-keyval";
import { seedData } from "./seed";
import type { DailyLog, Data, ISODate, TopicState } from "./types";

/** IndexedDB first; falls back to localStorage, then to memory, so the app always renders. */
const mem = new Map<string, string>();
const storage = {
  getItem: async (k: string) => {
    try { return (await idbGet<string>(k)) ?? null; } catch { try { return localStorage.getItem(k); } catch { return mem.get(k) ?? null; } }
  },
  setItem: async (k: string, v: string) => {
    try { await idbSet(k, v); } catch { try { localStorage.setItem(k, v); } catch { mem.set(k, v); } }
  },
  removeItem: async (k: string) => { try { await idbDel(k); } catch { mem.delete(k); } },
};

interface Store {
  data: Data;
  savedAt: number;
  update: (fn: (d: Data) => void) => void;
  replace: (d: Data) => void;
  reset: () => void;
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      data: seedData(),
      savedAt: 0,
      update: (fn) => set((s) => ({ data: produce(s.data, fn), savedAt: Date.now() })),
      replace: (d) => set({ data: { ...seedData(), ...d }, savedAt: Date.now() }),
      reset: () => set({ data: seedData(), savedAt: Date.now() }),
    }),
    {
      name: "pataal-v1",
      version: 1,
      storage: createJSONStorage(() => storage),
      partialize: (s) => ({ data: s.data }),
      merge: (persisted, current) => {
        const p = persisted as { data?: Partial<Data> } | undefined;
        const seed = seedData();
        if (!p?.data) return current;
        const { zoom: _oldZoom, ...saved } = p.data as Partial<Data> & { zoom?: unknown };
        const data = { ...seed, ...saved, settings: { ...seed.settings, ...saved.settings } } as Data;
        // the old "depth" look (colours changing per page) became "match the device"
        if (!["system", "light", "dark"].includes(data.settings.theme)) data.settings.theme = "system";
        // keep new seed checklist items that older saves do not have
        for (const c of seed.checklist) if (!data.checklist.some((x) => x.id === c.id)) data.checklist.push(c);
        return { ...current, data };
      },
    },
  ),
);

export const useData = () => useStore((s) => s.data);
export const useUpdate = () => useStore((s) => s.update);

export const ensureLog = (d: Data, date: ISODate): DailyLog => (d.logs[date] ??= { date, rules: {} });
export const ensureTopic = (d: Data, id: string): TopicState => (d.topics[id] ??= { concepts: {}, resources: {} });
