import Script from "next/script";
import { useSyncExternalStore } from "react";

const KEY = "analytics";
const listeners = new Set();
const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
// Storage can be blocked; then nothing is recorded and we don't ask.
const read = () => {
  try {
    return localStorage.getItem(KEY) || "ask";
  } catch {
    return "no";
  }
};
const choose = (value) => {
  try {
    localStorage.setItem(KEY, value);
  } catch {}
  listeners.forEach((fn) => fn());
};

// Clarity records sessions, so it loads only after a yes.
export default function Consent() {
  const choice = useSyncExternalStore(subscribe, read, () => "server");
  if (choice === "yes") return <Script src="/js/clarity.js" strategy="afterInteractive" />;
  if (choice !== "ask") return null;
  return (
    <section className="consent" aria-label="Analytics consent">
      <p>May we record how you use this site with Microsoft Clarity, to improve it?</p>
      <button type="button" className="button" onClick={() => choose("yes")}>Allow</button>
      <button type="button" className="button" onClick={() => choose("no")}>No thanks</button>
    </section>
  );
}
