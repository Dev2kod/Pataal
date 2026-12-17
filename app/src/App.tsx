import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Icon, SavedChip } from "./components/ui";
import { APP_NAME } from "./seed";
import { useData, useStore } from "./store";
import type { Depth } from "./types";
import Dashboard from "./pages/Dashboard";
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

const MAIN = [
  { to: "/", label: "Today", icon: "sun" },
  { to: "/log", label: "Log", icon: "pen" },
  { to: "/health", label: "Health", icon: "heart" },
  { to: "/money", label: "Money", icon: "coin" },
  { to: "/learn", label: "Learn", icon: "book" },
] as const;
const MORE = [
  { to: "/career", label: "Career", icon: "flag" },
  { to: "/quiz", label: "Quiz", icon: "quiz" },
  { to: "/review", label: "Review", icon: "review" },
  { to: "/health/routine", label: "Routine", icon: "list" },
  { to: "/settings", label: "Settings", icon: "gear" },
] as const;

export const DEPTHS: Record<Depth, { hi: string; name: string; scope: string; metres: string }> = {
  aakash: { hi: "आकाश", name: "Aakash", scope: "The whole year", metres: "0 m" },
  zameen: { hi: "ज़मीन", name: "Zameen", scope: "This week and month", metres: "−300 m" },
  pataal: { hi: "पाताल", name: "Pataal", scope: "Today, in full detail", metres: "−11,000 m" },
};

function routeDepth(path: string, zoom: Depth): Depth {
  if (path === "/") return zoom;
  if (path === "/log" || path === "/quiz" || path.startsWith("/learn/")) return "pataal";
  return "zameen";
}

export default function App() {
  const [hydrated, setHydrated] = useState(() => useStore.persist.hasHydrated());
  useEffect(() => {
    const off = useStore.persist.onFinishHydration(() => setHydrated(true));
    if (useStore.persist.hasHydrated()) setHydrated(true);
    const t = setTimeout(() => setHydrated(true), 2500); // never block the app on storage
    return () => { off(); clearTimeout(t); };
  }, []);
  const data = useData();
  const { pathname } = useLocation();
  const [more, setMore] = useState(false);
  const natural = routeDepth(pathname, data.zoom);
  const depth: Depth = data.settings.theme === "light" ? "aakash" : data.settings.theme === "dark" ? "pataal" : natural;

  useEffect(() => { document.documentElement.dataset.depth = depth; }, [depth]);
  useEffect(() => { setMore(false); window.scrollTo(0, 0); }, [pathname]);

  if (!hydrated) return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}><p className="num big-num">{APP_NAME}</p></div>;

  return (
    <>
      <div className="strata" />
      <nav className="rail" aria-label="Main">
        <Link to="/" className="brand" style={{ marginBottom: 10 }} aria-label={APP_NAME}><span style={{ fontSize: 26 }}>पा</span></Link>
        {[...MAIN, ...MORE].map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === "/" || n.to === "/health"}><Icon name={n.icon} />{n.label}</NavLink>
        ))}
      </nav>
      <div className="shell">
        <div className="topbar">
          <Link to="/" className="brand"><b>{APP_NAME}</b><span>पाताल</span></Link>
          <span className="gauge" title="How deep you are: year, week or today"><i />{DEPTHS[natural].name} · {DEPTHS[natural].metres}</span>
        </div>
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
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
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </main>
      </div>
      <nav className="tabbar" aria-label="Main">
        {MAIN.map((n) => <NavLink key={n.to} to={n.to} end={n.to === "/" || n.to === "/health"}><Icon name={n.icon} />{n.label}</NavLink>)}
        <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog"><Icon name="more" />More</button>
      </nav>
      {more && (
        <div className="sheet" role="dialog" aria-label="More pages" onClick={() => setMore(false)}>
          <div onClick={(e) => e.stopPropagation()}>
            {MORE.map((n) => <Link key={n.to} to={n.to}><Icon name={n.icon} />{n.label}</Link>)}
            <button type="button" className="btn" onClick={() => setMore(false)}>Close</button>
          </div>
        </div>
      )}
      <SavedChip />
    </>
  );
}
