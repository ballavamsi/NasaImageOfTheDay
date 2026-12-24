import Link from "next/link";
import Meta from "../../../components/Meta";
import Stage from "../../../components/Stage";
import { getImageByDate } from "../../../lib/nasa";
import { FIRST_DAY, formatDay, shiftDay, today } from "../../../lib/date.mjs";
import { PAGE_CACHE } from "../../../config";
import styles from "../../../styles/Picture.module.css";

const NasaImage = ({ image, last }) => (
  <article>
    <Meta
      title={`${image.title} (${formatDay(image.date)})`}
      description={image.explanation.length > 160 ? `${image.explanation.slice(0, 157)}...` : image.explanation}
      path={`/image/${image.date}`}
      image={image.url}
    />
    <Stage image={image} />
    <div className={styles.text}>
      <header>
        <h1>{image.title}</h1>
        <time dateTime={image.date}>{formatDay(image.date, { day: "numeric", month: "long", year: "numeric" })}</time>
        {image.copyright && <p className={styles.credit}>Credit: {image.copyright}</p>}
      </header>
      <div>
        <p className={styles.explanation}>{image.explanation}</p>
        {image.video && !image.embed && (
          <p><a className="button" href={image.video} target="_blank" rel="noopener noreferrer">Watch the video at NASA</a></p>
        )}
      </div>
    </div>
    <nav className={styles.pager} aria-label="Other days">
      {image.date > FIRST_DAY ? <Link href={`/image/${shiftDay(image.date, -1)}`}>Previous day</Link> : <span />}
      {image.date < last && <Link href={`/image/${shiftDay(image.date, 1)}`}>Next day</Link>}
    </nav>
  </article>
);

export default NasaImage;

export const getServerSideProps = async ({ params, res }) => {
  const image = await getImageByDate(params.date);
  // Bad date or NASA unavailable: render the 404.
  if (!image) return { notFound: true };
  res.setHeader("Cache-Control", PAGE_CACHE);
  return { props: { image, last: today() } };
};
