import { useStore } from "../store";
import type { Data } from "../types";
import { migrate } from "./migrate";
import { mergeData, sameData } from "./sync";

/**
 * Keeps this device and the server copy (/api/data) in step.
 * Pull on start, when the app comes back into view and when back online; push 2 s after a change.
 * If another device saved first (409), pull, merge and push again. Without a server (npm run dev,
 * or Upstash not added yet) it stays quiet and the app works from this browser only.
 */

const URL_ = "/api/data";
const PUSH_DELAY = 2000;
let running = false; let again = false; let timer: ReturnType<typeof setTimeout> | undefined;

const status = (s: Parameters<ReturnType<typeof useStore.getState>["setSyncStatus"]>[0]) => useStore.getState().setSyncStatus(s);
const isJson = (r: Response) => (r.headers.get("content-type") ?? "").includes("application/json");

async function getRemote(): Promise<{ rev: number; data: Data | null } | "logged_out" | "off"> {
  const r = await fetch(URL_, { cache: "no-store", credentials: "same-origin" });
  if (r.status === 401) return "logged_out";
  if (!r.ok || !isJson(r)) return "off"; // 503 not set up, or the dev server answering with index.html
  return r.json();
}

export async function syncNow(): Promise<void> {
  if (running) { again = true; return; }
  running = true;
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      if (useStore.getState().syncStatus !== "synced") status("syncing");
      const remote = await getRemote();
      if (remote === "logged_out" || remote === "off") { status(remote); return; }

      const st = useStore.getState();
      if (remote.rev === st.syncRev && !st.dirty) { status("synced"); return; }
      const theirs = remote.data ? migrate(remote.data) : null;
      // no local changes: the server copy is simply newer; otherwise merge the two
      const merged = !theirs ? st.data : st.dirty ? mergeData(st.data, theirs) : theirs;
      const needPush = !theirs || !sameData(merged, theirs);
      // nothing can change the store between the await above and here (one thread)
      st.applyRemote(merged, remote.rev, needPush);
      if (!needPush) { status("synced"); return; }

      const seq = useStore.getState().editSeq;
      const r = await fetch(URL_, {
        method: "PUT", credentials: "same-origin", headers: { "content-type": "application/json" },
        body: JSON.stringify({ baseRev: remote.rev, data: useStore.getState().data }),
      });
      if (r.status === 409) continue; // another device saved first: pull, merge, try again
      if (r.status === 401) { status("logged_out"); return; }
      if (!r.ok || !isJson(r)) { status(r.status === 503 ? "off" : "offline"); return; }
      const { rev } = (await r.json()) as { rev: number };
      useStore.getState().markPushed(rev, seq);
      status("synced");
      return;
    }
    status("offline"); // kept losing the race; the next change or visit retries
  } catch {
    status("offline"); // no network: the data is safe in this browser and goes up later
  } finally {
    running = false;
    if (again) { again = false; schedule(0); }
  }
}

function schedule(ms = PUSH_DELAY) {
  clearTimeout(timer);
  timer = setTimeout(() => void syncNow(), ms);
}

/** Starts syncing once the saved data has loaded. Returns a function that stops it. */
export function startSync(): () => void {
  void syncNow();
  const offStore = useStore.subscribe((s, prev) => { if (s.editSeq !== prev.editSeq) schedule(); });
  const onVisible = () => {
    // leaving the app: send a pending change now; coming back: fetch what other devices saved
    if (document.visibilityState === "hidden") { if (timer) { clearTimeout(timer); void syncNow(); } }
    else void syncNow();
  };
  const onOnline = () => void syncNow();
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("online", onOnline);
  const poll = setInterval(() => { if (document.visibilityState === "visible") void syncNow(); }, 2 * 60_000);
  return () => { offStore(); clearTimeout(timer); clearInterval(poll); document.removeEventListener("visibilitychange", onVisible); window.removeEventListener("online", onOnline); };
}
