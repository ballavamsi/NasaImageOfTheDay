import Link from "next/link";
import { useEffect, useState } from "react";
import Picture from "./Picture";
import { FIRST_DAY, clampDay, dayIndex, daysBetween, dayOfYear, daysInYear, formatDay, shiftDay } from "../lib/date.mjs";
import styles from "../styles/Orbit.module.css";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LONG = { day: "numeric", month: "long", year: "numeric" };

// Point on the ring; the year starts at the top and runs clockwise.
const point = (turn, radius) => {
  const angle = turn * 2 * Math.PI - Math.PI / 2;
  return [+(Math.cos(angle) * radius).toFixed(2), +(Math.sin(angle) * radius).toFixed(2)];
};

// One turn of the ring is one orbit of the Earth: every tick is a day with a picture.
export default function Orbit({ latest }) {
  const last = latest.date;
  const [day, setDay] = useState(last);
  const [shown, setShown] = useState(latest);
  const year = Number(day.slice(0, 4));
  const length = daysInYear(year);
  const index = dayIndex(day);
  const loading = shown.date !== day;

  // Wait until the pointer rests, so a drag doesn't request every day it passes.
  useEffect(() => {
    if (day === shown.date) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/date/${day}`, { signal: controller.signal });
        setShown(res.ok ? await res.json() : { date: day, missing: true });
      } catch (err) {
        if (err.name !== "AbortError") setShown({ date: day, missing: true });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [day, shown.date]);

  const go = (next) => setDay(clampDay(next, last));
  const changeYear = (by) => go(dayOfYear(year + by, index));

  const point_ = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    const turn = (Math.atan2(y, x) / (2 * Math.PI) + 1.25) % 1;
    go(dayOfYear(year, Math.floor(turn * length)));
  };

  const onKeyDown = (event) => {
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -30, PageUp: 30 }[event.key];
    if (step) go(shiftDay(day, step));
    else if (event.key === "Home") go(`${year}-01-01`);
    else if (event.key === "End") go(`${year}-12-31`);
    else return;
    event.preventDefault();
  };

  const open = !loading && !shown.missing;

  return (
    <section className={styles.orbit}>
      <div className={styles.dial}>
        <svg
          viewBox="-500 -500 1000 1000"
          role="slider"
          tabIndex={0}
          aria-label={`Day of ${year}`}
          aria-valuemin={0}
          aria-valuemax={length - 1}
          aria-valuenow={index}
          aria-valuetext={formatDay(day, LONG)}
          onKeyDown={onKeyDown}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            point_(e);
          }}
          onPointerMove={(e) => e.buttons && point_(e)}
        >
          <g className={styles.chart} aria-hidden="true">
            {[510, 640, 800].map((r) => <circle key={r} r={r} strokeDasharray={r === 640 ? "2 8" : undefined} />)}
            {Array.from({ length: 12 }, (_, i) => {
              const [x1, y1] = point(i / 12, 510);
              const [x2, y2] = point(i / 12, 900);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
          </g>
          <circle r="440" className={styles.track} />
          {/* Makes the whole band clickable, not just the thin ticks. */}
          <circle r="440" fill="none" stroke="transparent" strokeWidth="100" />
          <g className={styles.scale}>
          {Array.from({ length }, (_, i) => {
            const date = dayOfYear(year, i);
            const start = date.endsWith("-01");
            const [x1, y1] = point((i + 0.5) / length, start ? 405 : 425);
            const [x2, y2] = point((i + 0.5) / length, 455);
            const empty = date < FIRST_DAY || date > last;
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={empty ? styles.empty : styles.tick} />;
          })}
          {MONTHS.map((month, i) => {
            const [x, y] = point((dayIndex(`${year}-${String(i + 1).padStart(2, "0")}-01`) + 15) / length, 482);
            const turn = (Math.atan2(y, x) * 180) / Math.PI + 90;
            return (
              <text key={month} x={x} y={y} className={styles.month} transform={`rotate(${turn > 90 && turn < 270 ? turn + 180 : turn} ${x} ${y})`}>
                {month}
              </text>
            );
          })}
          </g>
          {/* Reticle: four sight lines that stop short of the picture. */}
          <path d="M0 -500V-470M0 470V500M-500 0H-470M470 0H500" className={styles.hand} />
          <g transform={`rotate(${((index + 0.5) / length) * 360})`}>
            <line x1="0" y1="-392" x2="0" y2="-462" className={styles.hand} />
            <circle cy="-440" r="17" className={styles.earth} />
          </g>
        </svg>

        <div className={styles.lens} data-loading={loading || undefined}>
          {shown.missing && !loading ? (
            <p>No picture for this day.</p>
          ) : (
            <Link href={`/image/${shown.date}`} aria-label={`Open ${shown.title}`}>
              <Picture key={shown.date} src={shown.url} alt={shown.title || ""} fill sizes="(min-width: 960px) 45vw, 70vw" priority />
            </Link>
          )}
        </div>
      </div>

      <div className={styles.entry}>
        <div className={styles.years}>
          <button type="button" onClick={() => changeYear(-1)} disabled={year <= 1995} aria-label="Previous year">−</button>
          <span>{year}</span>
          <button type="button" onClick={() => changeYear(1)} disabled={year >= Number(last.slice(0, 4))} aria-label="Next year">+</button>
        </div>
        <div aria-live="polite">
          <p className={styles.date}>{formatDay(day, LONG)}</p>
          <h1>{loading ? "Looking…" : shown.missing ? "Nothing here" : shown.title}</h1>
        </div>
        {open && <p className={styles.excerpt}>{shown.explanation}</p>}
        {open && <p><Link href={`/image/${shown.date}`} className="button">Open this day</Link></p>}
        <dl className={styles.readout}>
          <div><dt>Day of the year</dt><dd>{index + 1}</dd></div>
          <div><dt>Days since the first picture</dt><dd>{daysBetween(FIRST_DAY, day).toLocaleString("en-US")}</dd></div>
        </dl>
        <p className={styles.hint}>Drag around the ring, or use the arrow keys.</p>
      </div>
    </section>
  );
}
