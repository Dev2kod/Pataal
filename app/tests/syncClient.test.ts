import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * Two devices (two fresh copies of the store and sync client) talking to the real API handler
 * (api/data.ts), whose Redis calls go to a small in-memory stand-in.
 */

const redisMem = new Map<string, string>();
async function fakeRedis(body: string): Promise<Response> {
  const cmd = JSON.parse(body) as (string | number)[];
  let result: unknown;
  if (cmd[0] === "MGET") result = cmd.slice(1).map((k) => redisMem.get(String(k)) ?? null);
  else if (cmd[0] === "EVAL") { // the compare-and-set script
    const [, , , revKey, dataKey, baseRev, data] = cmd;
    const rev = Number(redisMem.get(String(revKey)) ?? 0);
    if (rev !== Number(baseRev)) result = [0, rev];
    else { redisMem.set(String(dataKey), String(data)); redisMem.set(String(revKey), String(rev + 1)); result = [1, rev + 1]; }
  } else throw new Error("unexpected " + cmd[0]);
  return new Response(JSON.stringify({ result }), { headers: { "content-type": "application/json" } });
}

let loggedIn = true;
async function device() {
  vi.resetModules();
  const { GET, PUT } = await import("../../api/data");
  const fetchMock = async (url: string, init?: RequestInit) => {
    if (url === "https://redis.test") return fakeRedis(String(init?.body));
    if (!loggedIn) return new Response("Not logged in", { status: 401 });
    return init?.method === "PUT" ? PUT(new Request("https://x/api/data", { method: "PUT", body: init.body })) : GET();
  };
  vi.stubGlobal("fetch", fetchMock);
  const { useStore } = await import("../src/store");
  const { syncNow } = await import("../src/lib/syncClient");
  // each device keeps using the fetch it was created with
  const run = async () => { vi.stubGlobal("fetch", fetchMock); await syncNow(); };
  return { store: useStore, sync: run };
}

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); redisMem.clear(); loggedIn = true; });

describe("sync between two devices", () => {
  it("logs from the phone and the laptop end up on both", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://redis.test"); vi.stubEnv("KV_REST_API_TOKEN", "t");
    const phone = await device(); const laptop = await device();

    phone.store.getState().update((d) => { d.logs["2027-01-05"] = { date: "2027-01-05", rules: {}, walkDone: true }; });
    await phone.sync();
    expect(phone.store.getState().syncStatus).toBe("synced");
    expect(phone.store.getState().dirty).toBe(false);

    // laptop edits before it has seen the phone's change: its push gets a 409, merges, pushes again
    laptop.store.getState().update((d) => { d.logs["2027-01-06"] = { date: "2027-01-06", rules: {}, dsaDone: true }; });
    laptop.store.setState({ syncRev: 0 });
    await laptop.sync();
    expect(Object.keys(laptop.store.getState().data.logs).sort()).toEqual(["2027-01-05", "2027-01-06"]);

    await phone.sync();
    expect(Object.keys(phone.store.getState().data.logs).sort()).toEqual(["2027-01-05", "2027-01-06"]);
    expect(phone.store.getState().syncRev).toBe(laptop.store.getState().syncRev);
  });

  it("with no storage set up, the app stays local and says so", async () => {
    const solo = await device();
    solo.store.getState().update((d) => { d.settings.heightCm = 170; });
    await solo.sync();
    expect(solo.store.getState().syncStatus).toBe("off");
    expect(solo.store.getState().dirty).toBe(true);
  });

  it("an expired login is reported, and nothing is lost", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://redis.test"); vi.stubEnv("KV_REST_API_TOKEN", "t");
    const phone = await device(); loggedIn = false;
    phone.store.getState().update((d) => { d.settings.heightCm = 170; });
    await phone.sync();
    expect(phone.store.getState().syncStatus).toBe("logged_out");
    expect(phone.store.getState().data.settings.heightCm).toBe(170);
  });
});
