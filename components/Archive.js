import Link from "next/link";
import { useRef, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import DatePicker from "./DatePicker";
import Loading from "./Loading";
import Picture from "./Picture";
import { FIRST_DAY, formatDay, shiftDay } from "../lib/date.mjs";
import styles from "../styles/Home.module.css";

const FILTERS = {
  All: () => true,
  Photos: (item) => item.media_type === "image",
  Videos: (item) => item.media_type === "video",
};

export default function Archive({ images }) {
  const [items, setItems] = useState(images);
  const [filter, setFilter] = useState("All");
  const [hasMore, setHasMore] = useState(true);
  const busy = useRef(false);

  const loadOlder = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const res = await fetch(`/api/range/${shiftDay(items[items.length - 1].date, -1)}`);
      const data = await res.json();
      if (!Array.isArray(data) || data.length === 0) setHasMore(false);
      else setItems((current) => [...current, ...data]);
    } catch (err) {
      console.error("Failed to load more images:", err);
      setHasMore(false);
    } finally {
      busy.current = false;
    }
  };

  const [latest, ...rest] = items;
  const rows = rest.filter(FILTERS[filter]);

  return (
    <>
      <section className={styles.hero}>
        <Link href={`/image/${latest.date}`} className={styles.heroImage} aria-hidden="true" tabIndex={-1}>
          {latest.url && (
            <span className={styles.backdrop}>
              <Picture src={latest.url} alt="" fill sizes="20vw" />
            </span>
          )}
          <Picture src={latest.url} alt="" fill sizes="100vw" priority />
        </Link>
        <div className={styles.heroText}>
          <h1><Link href={`/image/${latest.date}`}>{latest.title}</Link></h1>
          <p><time dateTime={latest.date}>{formatDay(latest.date, { day: "numeric", month: "long", year: "numeric" })}</time></p>
          <p className={styles.excerpt}>{latest.explanation}</p>
        </div>
      </section>

      <DatePicker last={latest.date} />

      <div className={styles.filters} role="group" aria-label="Filter the archive">
        {Object.keys(FILTERS).map((name) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {name}
          </button>
        ))}
      </div>

      <InfiniteScroll dataLength={items.length} next={loadOlder} hasMore={hasMore} loader={<Loading />} style={{ overflow: "visible" }}>
        <ol className={styles.sheet}>
          {rows.map((item) => (
            <li key={item.date}>
              <Link href={`/image/${item.date}`}>
                <Picture src={item.url} alt="" fill sizes="(min-width: 860px) 50vw, 100vw" />
                <span className={styles.caption}>
                  <span className={styles.title}>{item.title}</span>
                  <time dateTime={item.date}>{formatDay(item.date)}</time>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </InfiniteScroll>

      {!rows.length && <p className="status">No {filter.toLowerCase()} in the days loaded so far.</p>}
      {/* A short filtered list may not scroll, so offer the load by hand. */}
      {filter !== "All" && hasMore && (
        <p className="status"><button type="button" className="button" onClick={loadOlder}>Load older days</button></p>
      )}
      {!hasMore &&
        (items[items.length - 1].date === FIRST_DAY ? (
          <p className="status">That is the whole archive.</p>
        ) : (
          <p className="status">
            Older days could not be loaded.{" "}
            <button type="button" className="button" onClick={() => { setHasMore(true); loadOlder(); }}>Try again</button>
          </p>
        ))}
    </>
  );
}
