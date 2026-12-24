import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FIRST_DAY, clampDay, dayIndex, dayOfYear, daysInYear, formatDay, orbitIndex, shiftDay, shiftMonth } from "../lib/date.mjs";
import { createOrbit } from "../lib/orbit-scene";
import styles from "../styles/Orbit.module.css";

const MOTION = "(prefers-reduced-motion: reduce)";
const watchMotion = (fn) => {
  const query = matchMedia(MOTION);
  query.addEventListener("change", fn);
  return () => query.removeEventListener("change", fn);
};

// The year as Earth's orbit: drag the Earth round the Sun to choose a day.
export default function Orbit({ day, last, onPick, loading, failed }) {
  const reduced = useSyncExternalStore(watchMotion, () => matchMedia(MOTION).matches, () => false);
  const [broken, setBroken] = useState(false);
  const canvas = useRef(null);
  const scene = useRef(null);
  const flat = reduced || broken;

  const year = Number(day.slice(0, 4));
  const length = daysInYear(year);
  const index = dayIndex(day);
  // Share of this year that exists in the archive.
  const firstIndex = year === 1995 ? dayIndex(FIRST_DAY) : 0;
  const lastIndex = day.slice(0, 4) === last.slice(0, 4) ? dayIndex(last) : length - 1;

  const choose = (next) => onPick(clampDay(next, last));

  useEffect(() => {
    if (flat) return;
    try {
      scene.current = createOrbit(canvas.current);
    } catch (err) {
      console.error("3D is not available:", err);
      // Reported outside the effect body, as React's lint rule asks.
      queueMicrotask(() => setBroken(true));
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, [flat]);

  useEffect(() => {
    scene.current?.show((index + 0.5) / length, firstIndex / length, (lastIndex + 1) / length);
  }, [flat, index, length, firstIndex, lastIndex]);

  const drag = (event) => {
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const point = scene.current?.pointAt(event.clientX, event.clientY);
    if (point) choose(dayOfYear(year, orbitIndex(point.x, point.z, length)));
  };

  const onKeyDown = (event) => {
    const next = {
      ArrowLeft: () => shiftDay(day, -1),
      ArrowDown: () => shiftDay(day, -1),
      ArrowRight: () => shiftDay(day, 1),
      ArrowUp: () => shiftDay(day, 1),
      PageDown: () => shiftMonth(day, -1),
      PageUp: () => shiftMonth(day, 1),
      Home: () => `${year}-01-01`,
      End: () => `${year}-12-31`,
    }[event.key];
    if (!next) return;
    event.preventDefault();
    choose(next());
  };

  const long = formatDay(day, { day: "numeric", month: "long", year: "numeric" });

  return (
    <section className={styles.orbit} aria-label="Choose a day">
      <div className={styles.head}>
        <button type="button" className="button" aria-label="Previous year" disabled={year <= 1995} onClick={() => choose(shiftMonth(day, -12))}>−</button>
        <h2>{year}</h2>
        <button type="button" className="button" aria-label="Next year" disabled={day.slice(0, 4) >= last.slice(0, 4)} onClick={() => choose(shiftMonth(day, 12))}>+</button>
      </div>

      {flat ? (
        <p><input type="date" aria-label="Day" value={day} min={FIRST_DAY} max={last} onChange={(e) => e.target.value && choose(e.target.value)} /></p>
      ) : (
        <>
          <div
            className={styles.sky}
            role="slider"
            tabIndex={0}
            aria-label="Day of the year"
            aria-valuemin={1}
            aria-valuemax={length}
            aria-valuenow={index + 1}
            aria-valuetext={long}
            onKeyDown={onKeyDown}
          >
            <canvas ref={canvas} onPointerDown={drag} onPointerMove={drag} />
          </div>
        </>
      )}
      <p role="status">{failed ? `${long} could not be loaded. Try another day.` : loading ? `Loading ${long}…` : flat ? long : `${long}. Drag the Earth to change the day.`}</p>
    </section>
  );
}
