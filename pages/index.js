import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import Day from "../components/Day";
import { getImageByDate, getImageRange } from "../lib/nasa";
import { FIRST_DAY, shiftDay, today } from "../lib/date.mjs";
import { PAGE_CACHE } from "../config";

// three.js is large: fetch it in the browser only, after the picture is on the page.
const Orbit = dynamic(() => import("../components/Orbit"), { ssr: false });

function Today({ latest }) {
  const [image, setImage] = useState(latest);
  const [day, setDay] = useState(latest.date);
  const [failed, setFailed] = useState(false);
  const wait = useRef(null);
  const wanted = useRef(latest.date);

  // The date moves at once; the picture follows when the dragging pauses.
  const pick = (next) => {
    if (next === wanted.current) return;
    wanted.current = next;
    setDay(next);
    setFailed(false);
    clearTimeout(wait.current);
    wait.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/date/${next}`);
        if (!res.ok) throw new Error(`responded ${res.status}`);
        const data = await res.json();
        if (wanted.current === next) setImage(data);
      } catch (err) {
        console.error(`Failed to load ${next}:`, err);
        if (wanted.current === next) setFailed(true);
      }
    }, 300);
  };

  return (
    <>
      <Day
        image={image}
        path="/"
        fold
        after={<Orbit day={day} last={latest.date} onPick={pick} loading={day !== image.date && !failed} failed={failed} />}
      >
        {day > FIRST_DAY ? <button type="button" className="button" onClick={() => pick(shiftDay(day, -1))}>Previous day</button> : <span />}
        {day < latest.date && <button type="button" className="button" onClick={() => pick(shiftDay(day, 1))}>Next day</button>}
      </Day>
    </>
  );
}

export default function Home({ latest }) {
  if (!latest) {
    return <p className="status">NASA&apos;s image service is unavailable right now. Please try again shortly.</p>;
  }
  return <Today latest={latest} />;
}

export const getServerSideProps = async ({ res }) => {
  const [newest] = await getImageRange(today(), 3);
  // The single-day request adds what the list leaves out (a video's player).
  const latest = newest ? (await getImageByDate(newest.date)) ?? newest : null;
  if (latest) res.setHeader("Cache-Control", PAGE_CACHE);
  return { props: { latest } };
};
