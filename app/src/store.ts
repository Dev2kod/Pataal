import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { produce } from "immer";
import { get as idbGet, set as idbSet, del as idbDel } from "idb-keyval";
import { seedData } from "./seed";
import { migrate } from "./lib/migrate";
import { stamp } from "./lib/sync";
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

export type SyncStatus = "off" | "syncing" | "synced" | "offline" | "logged_out";

interface Store {
  data: Data;
  savedAt: number;
  update: (fn: (d: Data) => void) => void;
  replace: (d: Data) => void;
  reset: () => void;
  /* Sync between devices (lib/syncClient.ts). syncRev and dirty are saved with the data. */
  syncRev: number;        // the server copy this device last saw
  dirty: boolean;         // this device has changes the server does not have yet
  editSeq: number;        // goes up on every local change (not saved)
  syncStatus: SyncStatus; // not saved
  applyRemote: (d: Data, rev: number, dirty: boolean) => void;
  markPushed: (rev: number, seq: number) => void;
  setSyncStatus: (s: SyncStatus) => void;
}

/** A local change: stamp what changed so it wins over older copies on other devices. */
const edit = (s: Store, next: Data) => ({ data: stamp(s.data, next, Date.now()), savedAt: Date.now(), dirty: true, editSeq: s.editSeq + 1 });

export const useStore = create<Store>()(
  persist(
    (set) => ({
      data: seedData(),
      savedAt: 0,
      update: (fn) => set((s) => edit(s, produce(s.data, fn))),
      replace: (d) => set((s) => edit(s, migrate(d))),
      reset: () => set((s) => edit(s, seedData())), // the erase reaches other devices too
      syncRev: 0, dirty: false, editSeq: 0, syncStatus: "off",
      applyRemote: (d, rev, dirty) => set({ data: d, syncRev: rev, dirty }),
      markPushed: (rev, seq) => set((s) => ({ syncRev: rev, dirty: s.editSeq !== seq })),
      setSyncStatus: (syncStatus) => set({ syncStatus }),
    }),
    {
      name: "pataal-v1",
      version: 1,
      storage: createJSONStorage(() => storage),
      partialize: (s) => ({ data: s.data, syncRev: s.syncRev, dirty: s.dirty }),
      merge: (persisted, current) => {
        const p = persisted as { data?: Partial<Data>; syncRev?: number; dirty?: boolean } | undefined;
        // saves from before sync existed count as unsynced changes, so they reach the server
        return p?.data ? { ...current, data: migrate(p.data), syncRev: p.syncRev ?? 0, dirty: p.dirty ?? true } : current;
      },
    },
  ),
);

export const useData = () => useStore((s) => s.data);
export const useUpdate = () => useStore((s) => s.update);

export const ensureLog = (d: Data, date: ISODate): DailyLog => (d.logs[date] ??= { date, rules: {} });
export const ensureTopic = (d: Data, id: string): TopicState => (d.topics[id] ??= { concepts: {}, resources: {} });
