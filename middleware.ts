/**
 * Login gate for the whole site (Vercel Routing Middleware).
 *
 * Runs on Vercel before any file is served, so nothing (not even the JS bundle with the plan's
 * numbers) reaches a browser that has not logged in. The app itself is static and keeps its
 * data in IndexedDB; this only decides who may load it.
 *
 * The login lives only in Vercel → Project → Settings → Environment Variables (all three required;
 * without them every request gets a 503 "not set up" page, never an open site):
 *   AUTH_USERNAME   the username
 *   AUTH_PASSWORD   the password
 *   AUTH_SECRET     a long random string used to sign the session cookie
 *                   (changing it, or the username or password, logs every device out)
 *
 * Routes it owns: GET /login (form), POST /login (check), GET /logout.
 */

const COOKIE = "pataal_session";
const MAX_AGE_S = 60 * 60 * 24 * 30; // stay logged in for 30 days

interface Env { user: string; pass: string; secret: string }

/* No built-in login: a password or signing secret in the source would be readable by anyone who sees the repo. */
const readEnv = (): Env | null => {
  const user = process.env.AUTH_USERNAME;
  const pass = process.env.AUTH_PASSWORD;
  const secret = process.env.AUTH_SECRET;
  if (!user || !pass || !secret || secret.length < 32) return null;
  return { user, pass, secret };
};

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function hmac(secret: string, msg: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
}

/** Compares two strings without leaking where they differ (both are hashed to equal length first). */
async function safeEqual(a: string, b: string, secret: string): Promise<boolean> {
  const [x, y] = await Promise.all([hmac(secret, "cmp:" + a), hmac(secret, "cmp:" + b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

/* The signature covers the username and password too, so changing either ends every session. */
const signingKey = (env: Env) => `${env.secret}|${env.user}|${env.pass}`;

async function makeSession(env: Env): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_S;
  return `${exp}.${await hmac(signingKey(env), `session:${exp}`)}`;
}

async function validSession(env: Env, value: string | undefined): Promise<boolean> {
  if (!value) return false;
  const [expStr, sig] = value.split(".");
  const exp = Number(expStr);
  if (!sig || !Number.isFinite(exp) || exp < Date.now() / 1000) return false;
  return safeEqual(sig, await hmac(signingKey(env), `session:${exp}`), env.secret);
}

const getCookie = (req: Request, name: string) =>
  req.headers.get("cookie")?.split(/;\s*/).find((c) => c.startsWith(name + "="))?.slice(name.length + 1);

/** Only same-site paths, so the login form cannot be used to bounce someone to another site. */
const safeNext = (n: string | null | undefined) => (n && n.startsWith("/") && !n.startsWith("//") && !n.startsWith("/\\") ? n : "/");

const NO_STORE = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" };

const redirect = (to: string, cookie?: string) =>
  new Response(null, { status: 303, headers: { location: to, ...NO_STORE, ...(cookie ? { "set-cookie": cookie } : {}) } });

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function loginPage(next: string, error: boolean, status = 200): Response {
  const html = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#121211"><link rel="icon" type="image/svg+xml" href="/icon.svg">
<title>Pataal · Log in</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px;
    background: linear-gradient(#F6F3EC 0%, #EFE6D4 30%, #121211 70%); color: #F2EFE8;
    font: 16px/1.55 Inter, system-ui, sans-serif; }
  form { width: min(380px, 100%); background: #1D1C1A; border: 1px solid #36332E; border-radius: 14px;
    padding: 28px; display: grid; gap: 16px; box-shadow: 0 20px 60px rgba(0,0,0,.35); }
  .logo { width: 64px; height: 64px; }
  h1 { margin: 0; font: 700 34px/1.05 "Space Grotesk", system-ui, sans-serif; letter-spacing: -0.02em; }
  h1 span { display: block; font-size: 15px; font-weight: 500; color: #A9A498; letter-spacing: 0; margin-top: 6px; }
  label { display: grid; gap: 6px; font-size: 13px; text-transform: uppercase; letter-spacing: .1em; color: #CFCABE; }
  input { font: inherit; text-transform: none; letter-spacing: 0; min-height: 44px; padding: 10px 12px; border-radius: 10px;
    border: 1px solid #36332E; background: #2A2825; color: #F2EFE8; }
  input:focus-visible, button:focus-visible { outline: 3px solid #58C2B6; outline-offset: 2px; }
  button { font: 600 16px/1 Inter, system-ui, sans-serif; min-height: 44px; border: 0; border-radius: 99px;
    background: #58C2B6; color: #0B1F1D; cursor: pointer; }
  .err { margin: 0; padding: 10px 12px; border-radius: 10px; background: #3A1D16; color: #F5A892; font-size: 15px; }
</style></head>
<body>
<form method="post" action="/login">
  <svg class="logo" viewBox="0 0 512 512" aria-hidden="true"><defs><clipPath id="r"><rect width="512" height="512" rx="112"/></clipPath></defs><g clip-path="url(#r)"><rect width="512" height="512" fill="#141413"/><circle cx="256" cy="134" r="52" fill="#F2EFE8"/><path d="M0 240H512V512H0ZM100 240H412V284H372V328H332V372H292V416H220V372H180V328H140V284H100Z" fill="#E7A057" fill-rule="evenodd"/><path d="M180 360H332V372H292V416H220V372H180Z" fill="#58C2B6"/></g></svg>
  <h1>Pataal<span>पाताल · 2027, from aakash to pataal</span></h1>
  ${error ? '<p class="err" role="alert">Wrong username or password.</p>' : ""}
  <input type="hidden" name="next" value="${esc(next)}">
  <label>Username<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required autofocus></label>
  <label>Password<input name="password" type="password" autocomplete="current-password" required></label>
  <button type="submit">Log in</button>
</form>
</body></html>`;
  return new Response(html, { status, headers: { "content-type": "text/html; charset=utf-8", ...NO_STORE } });
}

export default async function middleware(req: Request): Promise<Response | undefined> {
  const env = readEnv();
  if (!env) return new Response("Login is not set up: add AUTH_USERNAME, AUTH_PASSWORD and AUTH_SECRET in Vercel.", { status: 503, headers: NO_STORE });

  const url = new URL(req.url);
  const secure = url.protocol === "https:" ? "; Secure" : "";

  if (url.pathname === "/logout") return redirect("/login", `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`);

  if (url.pathname === "/login") {
    if (req.method === "POST") {
      const form = await req.formData().catch(() => null);
      const next = safeNext(form?.get("next")?.toString());
      const user = form?.get("username")?.toString() ?? "";
      const pass = form?.get("password")?.toString() ?? "";
      const [okUser, okPass] = await Promise.all([safeEqual(user, env.user, env.secret), safeEqual(pass, env.pass, env.secret)]);
      if (okUser && okPass) {
        return redirect(next, `${COOKIE}=${await makeSession(env)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE_S}${secure}`);
      }
      await new Promise((r) => setTimeout(r, 600)); // slow down guessing
      return loginPage(next, true, 401);
    }
    if (await validSession(env, getCookie(req, COOKIE))) return redirect(safeNext(url.searchParams.get("next")));
    return loginPage(safeNext(url.searchParams.get("next")), false);
  }

  // the app icons hold nothing private; serving them lets the login page show its tab icon
  if (/^\/icon(-[a-z0-9]+)?\.(svg|png)$/.test(url.pathname)) return undefined;

  if (await validSession(env, getCookie(req, COOKIE))) return undefined; // logged in: serve the site as usual

  // Page loads go to the login form; files (JS, CSS, manifest, service worker) just get a 401.
  const wantsPage = req.method === "GET" && (req.headers.get("accept") ?? "").includes("text/html");
  if (wantsPage) return redirect(`/login?next=${encodeURIComponent(url.pathname + url.search)}`);
  return new Response("Not logged in", { status: 401, headers: NO_STORE });
}
