import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Icon, SavedChip } from "./components/ui";
import { APP_NAME } from "./seed";
import { useData, useStore } from "./store";
import { useToday } from "./lib/useToday";
import { startSync } from "./lib/syncClient";
import Today from "./pages/Dashboard";
import Log from "./pages/Log";
import Health from "./pages/Health";
import Routine from "./pages/Routine";
import Money from "./pages/Money";
import Career from "./pages/Career";
import Learn from "./pages/Learn";
import Topic from "./pages/Topic";
import Quiz from "./pages/Quiz";
import Review from "./pages/Review";
import Settings from "./pages/Settings";

/** The four places used most. Everything else sits under "More". */
const MAIN = [
  { to: "/", label: "Today", icon: "sun" },
  { to: "/health", label: "Health", icon: "heart" },
  { to: "/money", label: "Money", icon: "coin" },
  { to: "/learn", label: "Learn", icon: "book" },
] as const;
const MORE = [
  { to: "/career", label: "Career", icon: "flag", hint: "Timeline, HR answers, applications" },
  { to: "/review", label: "Review", icon: "review", hint: "Sunday and month-start check-ins" },
  { to: "/quiz", label: "Quiz", icon: "quiz", hint: "Test what you can explain" },
  { to: "/log", label: "Day log", icon: "pen", hint: "Fill in any past day" },
  { to: "/health/routine", label: "Routine", icon: "list", hint: "Week, workout and food rules" },
  { to: "/settings", label: "Settings", icon: "gear", hint: "Targets, look, backups, log out" },
] as const;

/** Applies light or dark to the whole app, following the device when set to "Match my device". */
function useTheme(theme: "system" | "light" | "dark") {
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.dataset.theme = dark ? "dark" : "light";
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121211" : "#F6F3EC");
    };
    apply(); mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
}

export default function App() {
  const [hydrated, setHydrated] = useState(() => useStore.persist.hasHydrated());
  useEffect(() => {
    const off = useStore.persist.onFinishHydration(() => setHydrated(true));
    if (useStore.persist.hasHydrated()) setHydrated(true);
    const t = setTimeout(() => setHydrated(true), 2500); // never block the app on storage
    return () => { off(); clearTimeout(t); };
  }, []);
  useEffect(() => (hydrated ? startSync() : undefined), [hydrated]);
  const data = useData();
  const { pathname } = useLocation();
  const [more, setMore] = useState(false);
  const day = useToday();
  useTheme(data.settings.theme);

  useEffect(() => { setMore(false); window.scrollTo(0, 0); }, [pathname]);
  const inMore = MORE.some((n) => pathname === n.to || pathname.startsWith(n.to + "/"));

  if (!hydrated) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><p className="num big-num">{APP_NAME}</p></div>;

  return (
    <>
      <nav className="rail" aria-label="Main">
        <Link to="/" className="mark" aria-label={`${APP_NAME}, today`}><img src="/icon.svg" alt="" width={44} height={44} /></Link>
        {MAIN.map((n) => <NavLink key={n.to} to={n.to} end={n.to === "/" || n.to === "/health"}><Icon name={n.icon} />{n.label}</NavLink>)}
        <span className="sep" aria-hidden="true" />
        {MORE.map((n) => <NavLink key={n.to} to={n.to}><Icon name={n.icon} />{n.label}</NavLink>)}
      </nav>
      <div className="shell">
        <div className="topbar">
          <Link to="/" className="brand"><img src="/icon.svg" alt="" width={30} height={30} /><b>{APP_NAME}</b><span>पाताल</span></Link>
        </div>
        {/* keyed by the date: at midnight every page re-reads today, including date fields that default to it */}
        <main key={day}>
          <Routes>
            <Route path="/" element={<Today />} />
            <Route path="/log" element={<Log />} />
            <Route path="/health" element={<Health />} />
            <Route path="/health/routine" element={<Routine />} />
            <Route path="/money" element={<Money />} />
            <Route path="/career" element={<Career />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:topicId" element={<Topic />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/review" element={<Review />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Today />} />
          </Routes>
        </main>
      </div>
      <nav className="tabbar" aria-label="Main">
        {MAIN.map((n) => <NavLink key={n.to} to={n.to} end={n.to === "/" || n.to === "/health"}><Icon name={n.icon} />{n.label}</NavLink>)}
        <button type="button" className={inMore ? "active" : ""} onClick={() => setMore(true)} aria-haspopup="dialog" aria-expanded={more}><Icon name="more" />More</button>
      </nav>
      {more && <MoreSheet onClose={() => setMore(false)} pathname={pathname} />}
      <SavedChip />
    </>
  );
}

function MoreSheet({ onClose, pathname }: { onClose: () => void; pathname: string }) {
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label="More pages" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>
        <span className="grab" aria-hidden="true" />
        {MORE.map((n, i) => (
          <Link key={n.to} ref={i === 0 ? first : undefined} to={n.to} className={pathname === n.to ? "active" : ""}>
            <Icon name={n.icon} /><span>{n.label}<small>{n.hint}</small></span>
          </Link>
        ))}
        <button type="button" className="btn" style={{ marginTop: 8 }} onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
