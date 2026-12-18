/**
 * One shared copy of the app's data, so phone and laptop see the same thing.
 *
 * Only reachable after logging in: middleware.ts answers 401 for any request without a valid
 * session before this runs. Storage is Upstash Redis (Vercel → Storage → Upstash), which sets
 * KV_REST_API_URL and KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL / _TOKEN).
 *
 *   GET  /api/data                  → { rev, data }   (data is null before the first upload)
 *   PUT  /api/data { baseRev, data } → { rev }        or 409 { rev } when another device saved first
 *
 * The app merges and retries on 409 (app/src/lib/syncClient.ts), so no device overwrites another.
 */

/* Vercel provides process.env; declared here so the app's type check (which reaches this file from its tests) needs no Node types. */
declare const process: { env: Record<string, string | undefined> };

const REV = "pataal:rev";
const DATA = "pataal:data";
const MAX_BYTES = 2_000_000;

/* Save only if nobody saved since baseRev; both keys change together. */
const CAS = `local rev = tonumber(redis.call('GET', KEYS[1]) or '0')
if rev ~= tonumber(ARGV[1]) then return {0, rev} end
redis.call('SET', KEYS[2], ARGV[2])
redis.call('SET', KEYS[1], rev + 1)
return {1, rev + 1}`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

function redisConfig() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

async function redis(cmd: (string | number)[]): Promise<unknown> {
  const c = redisConfig()!;
  const r = await fetch(c.url, { method: "POST", headers: { authorization: `Bearer ${c.token}` }, body: JSON.stringify(cmd) });
  const out = (await r.json()) as { result?: unknown; error?: string };
  if (!r.ok || out.error) throw new Error(out.error || `Redis ${r.status}`);
  return out.result;
}

const notSetUp = () => json({ error: "Sync is not set up: add Upstash Redis to the Vercel project." }, 503);

export async function GET(): Promise<Response> {
  if (!redisConfig()) return notSetUp();
  const [rev, data] = (await redis(["MGET", REV, DATA])) as [string | null, string | null];
  return json({ rev: Number(rev ?? 0), data: data ? JSON.parse(data) : null });
}

export async function PUT(req: Request): Promise<Response> {
  if (!redisConfig()) return notSetUp();
  const text = await req.text();
  if (text.length > MAX_BYTES) return json({ error: "Too large" }, 413);
  let body: { baseRev?: unknown; data?: unknown };
  try { body = JSON.parse(text); } catch { return json({ error: "Not JSON" }, 400); }
  const { baseRev, data } = body;
  if (typeof baseRev !== "number" || !Number.isInteger(baseRev) || baseRev < 0) return json({ error: "baseRev must be a whole number" }, 400);
  if (!data || typeof data !== "object" || typeof (data as { settings?: unknown }).settings !== "object" || typeof (data as { logs?: unknown }).logs !== "object")
    return json({ error: "data does not look like Pataal data" }, 400);

  const [ok, rev] = (await redis(["EVAL", CAS, 2, REV, DATA, baseRev, JSON.stringify(data)])) as [number, number];
  return ok ? json({ rev }) : json({ rev }, 409);
}
