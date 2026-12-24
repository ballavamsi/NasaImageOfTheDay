import Link from "next/link";
import { useRef, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import Loading from "./Loading";
import Picture from "./Picture";
import { formatDay, shiftDay } from "../lib/date.mjs";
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
        <Link href={`/image/${latest.date}`} className={styles.heroImage}>
          <Picture src={latest.url} alt={latest.title} fill sizes="(min-width: 860px) 65vw, 100vw" priority />
        </Link>
        <div className={styles.heroText}>
          <p>{formatDay(latest.date)}</p>
          <h1><Link href={`/image/${latest.date}`}>{latest.title}</Link></h1>
          <p className={styles.excerpt}>{latest.explanation}</p>
        </div>
      </section>

      <div className={styles.filters} role="group" aria-label="Filter the archive">
        {Object.keys(FILTERS).map((name) => (
          <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {name}
          </button>
        ))}
      </div>

      <InfiniteScroll dataLength={items.length} next={loadOlder} hasMore={hasMore} loader={<Loading />}>
        <ol className={styles.ledger}>
          {rows.map((item) => (
            <li key={item.date}>
              <Link href={`/image/${item.date}`}>
                <time dateTime={item.date}>{formatDay(item.date)}</time>
                <span className={styles.rowTitle}>{item.title}</span>
                <span className={styles.thumb}>
                  <Picture src={item.url} alt="" fill sizes="160px" />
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
      {!hasMore && <p className="status">No older days to show.</p>}
    </>
  );
}
