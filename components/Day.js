import { useState } from "react";
import Meta from "./Meta";
import Picture from "./Picture";
import Stage from "./Stage";
import { formatDay } from "../lib/date.mjs";
import styles from "../styles/Picture.module.css";

function Explanation({ text, fold }) {
  const [open, setOpen] = useState(false);
  if (!fold) return <p className={styles.explanation}>{text}</p>;
  return (
    <div>
      <p id="explanation" className={open ? styles.explanation : `${styles.explanation} ${styles.folded}`}>{text}</p>
      <button type="button" className={styles.expand} aria-expanded={open} aria-controls="explanation" onClick={() => setOpen(!open)}>
        {open ? "Show less" : "Read more"}
      </button>
    </div>
  );
}

// One day: the picture, then what it is. `children` moves to other days.
export default function Day({ image, path, fold, after, children }) {
  return (
    <article className={styles.page}>
      <Meta
        title={path === "/" ? undefined : `${image.title} (${formatDay(image.date)})`}
        description={image.explanation.length > 160 ? `${image.explanation.slice(0, 157)}...` : image.explanation}
        path={path}
        image={image.url}
      />
      <Stage key={image.date} image={image} />
      <div className={styles.entry}>
        <time dateTime={image.date}>{formatDay(image.date, { day: "numeric", month: "long", year: "numeric" })}</time>
        <h1>{image.title}</h1>
        <Explanation key={image.date} text={image.explanation} fold={fold} />
        {image.video && !image.embed && (
          <p><a className="button" href={image.video} target="_blank" rel="noopener noreferrer">Watch the video at NASA</a></p>
        )}
        {image.copyright && <p className={styles.credit}>Credit: {image.copyright}</p>}
        <nav className={styles.pager} aria-label="Other days">{children}</nav>
        {after}
      </div>
    </article>
  );
}
