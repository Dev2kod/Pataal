import { useEffect, useState } from "react";
import { addDays, parse, today } from "./dates";

/**
 * Today's date that changes at midnight, even if the app was left open (a phone keeps the
 * PWA alive for days). Rechecks when the tab comes back into view and on a timer at the next midnight.
 */
export function useToday(): string {
  const [day, setDay] = useState(today);
  useEffect(() => {
    const check = () => setDay((d) => (d === today() ? d : today()));
    const msToMidnight = parse(addDays(day, 1)).getTime() - Date.now() + 1000;
    const t = setTimeout(check, Math.max(1000, msToMidnight));
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => { clearTimeout(t); document.removeEventListener("visibilitychange", check); window.removeEventListener("focus", check); };
  }, [day]);
  return day;
}
