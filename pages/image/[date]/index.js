import Link from "next/link";
import Meta from "../../../components/Meta";
import Stage from "../../../components/Stage";
import { getImageByDate } from "../../../lib/nasa";
import { FIRST_DAY, dayIndex, daysInYear, formatDay, shiftDay, today } from "../../../lib/date.mjs";
import { PAGE_CACHE } from "../../../config";
import styles from "../../../styles/Picture.module.css";

const NasaImage = ({ image, last }) => {
  // Where this day falls on the year's orbit, clockwise from the top.
  const turn = ((dayIndex(image.date) + 0.5) / daysInYear(Number(image.date.slice(0, 4)))) * 360;

  return (
    <article className={styles.page}>
      <Meta
        title={`${image.title} (${formatDay(image.date)})`}
        description={image.explanation.length > 160 ? `${image.explanation.slice(0, 157)}...` : image.explanation}
        path={`/image/${image.date}`}
        image={image.url}
      />
      <Stage image={image} />
      <div className={styles.entry}>
        <div className={styles.when}>
          <svg viewBox="-20 -20 40 40" aria-hidden="true">
            <circle r="15" />
            <circle className={styles.earth} cy="-15" r="4" transform={`rotate(${turn})`} />
          </svg>
          <time dateTime={image.date}>{formatDay(image.date, { day: "numeric", month: "long", year: "numeric" })}</time>
        </div>
        <h1>{image.title}</h1>
        <p className={styles.explanation}>{image.explanation}</p>
        {image.video && !image.embed && (
          <p><a className="button" href={image.video} target="_blank" rel="noopener noreferrer">Watch the video at NASA</a></p>
        )}
        {image.copyright && <p className={styles.credit}>Credit: {image.copyright}</p>}
        <nav className={styles.pager} aria-label="Other days">
          {image.date > FIRST_DAY ? <Link className="button" href={`/image/${shiftDay(image.date, -1)}`}>Previous day</Link> : <span />}
          {image.date < last && <Link className="button" href={`/image/${shiftDay(image.date, 1)}`}>Next day</Link>}
        </nav>
      </div>
    </article>
  );
};

export default NasaImage;

export const getServerSideProps = async ({ params, res }) => {
  const image = await getImageByDate(params.date);
  // Bad date or NASA unavailable: render the 404.
  if (!image) return { notFound: true };
  res.setHeader("Cache-Control", PAGE_CACHE);
  return { props: { image, last: today() } };
};
