import Link from "next/link";
import { useRouter } from "next/router";
import DatePicker from "../../components/DatePicker";
import Meta from "../../components/Meta";
import Picture from "../../components/Picture";
import { getImageRange } from "../../lib/nasa";
import { FIRST_DAY, formatDay, isArchiveMonth, monthLength, shiftMonth, today } from "../../lib/date.mjs";
import { PAGE_CACHE } from "../../config";
import styles from "../../styles/Calendar.module.css";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthName = (month) => formatDay(`2000-${month}-01`, { month: "long" });

export default function Calendar({ month, images, last }) {
  const router = useRouter();
  const [year, mm] = month.split("-");
  const first = FIRST_DAY.slice(0, 7);
  const final = last.slice(0, 7);
  const go = (next) => {
    const clamped = next < first ? first : next > final ? final : next;
    router.push(`/calendar?month=${clamped}`);
  };
  const step = (delta) => shiftMonth(`${month}-01`, delta).slice(0, 7);

  const byDay = new Map(images.map((image) => [image.date, image]));
  const offset = (new Date(`${month}-01T00:00:00Z`).getUTCDay() + 6) % 7;

  return (
    <div className={styles.calendar}>
      <Meta title={`${monthName(mm)} ${year}`} path={`/calendar?month=${month}`} />
      <DatePicker last={last} />
      <h1>{monthName(mm)} {year}</h1>

      <div className={styles.controls}>
        <button type="button" className="button" disabled={month <= first} onClick={() => go(step(-1))}>Previous month</button>
        <select aria-label="Month" value={mm} onChange={(e) => go(`${year}-${e.target.value}`)}>
          {Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")).map((value) => (
            <option key={value} value={value}>{monthName(value)}</option>
          ))}
        </select>
        <select aria-label="Year" value={year} onChange={(e) => go(`${e.target.value}-${mm}`)}>
          {Array.from({ length: Number(final.slice(0, 4)) - 1994 }, (_, i) => String(Number(final.slice(0, 4)) - i)).map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
        <button type="button" className="button" disabled={month >= final} onClick={() => go(step(1))}>Next month</button>
      </div>

      {!images.length && <p className="status">This month could not be loaded. Please try again shortly.</p>}

      <ol className={styles.grid}>
        {WEEKDAYS.map((name) => <li key={name} className={styles.weekday} aria-hidden="true">{name}</li>)}
        {Array.from({ length: offset }, (_, i) => <li key={`blank-${i}`} aria-hidden="true" />)}
        {Array.from({ length: monthLength(month) }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          const image = byDay.get(date);
          return (
            <li key={date}>
              {image ? (
                <Link href={`/image/${date}`} title={image.title} aria-label={`${formatDay(date)}: ${image.title}`}>
                  <Picture src={image.url} alt="" fill sizes="14vw" />
                  <span>{i + 1}</span>
                </Link>
              ) : (
                <span>{i + 1}</span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export const getServerSideProps = async ({ query, res }) => {
  const last = today();
  const month = query.month ?? last.slice(0, 7);
  if (!isArchiveMonth(month, last)) return { notFound: true };
  const end = `${month}-${monthLength(month)}`;
  const to = end > last ? last : end;
  // getImageRange takes "days before the end"; stop at the 1st of the month.
  const images = await getImageRange(to, Number(to.slice(8)) - 1);
  if (images.length) res.setHeader("Cache-Control", PAGE_CACHE);
  return { props: { month, images, last } };
};
