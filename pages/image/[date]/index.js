import Link from "next/link";
import Meta from "../../../components/Meta";
import Picture from "../../../components/Picture";
import { getImageByDate } from "../../../lib/nasa";
import { FIRST_DAY, formatDay, shiftDay, today } from "../../../lib/date.mjs";
import styles from "../../../styles/Picture.module.css";

const NasaImage = ({ image, last }) => (
  <article className={styles.page}>
    <Meta title={`NASA IOD - ${image.title} - ${image.date}`} />
    <figure className={styles.figure}>
      <Picture
        src={image.hdurl || image.url}
        alt={image.title}
        width={1600}
        height={1200}
        sizes="(min-width: 860px) 65vw, 100vw"
        style={{ width: "100%", height: "auto" }}
        priority
      />
    </figure>
    <div className={styles.side}>
      <time dateTime={image.date}>{formatDay(image.date)}</time>
      <h1>{image.title}</h1>
      <p>{image.explanation}</p>
      {image.copyright && <p className={styles.credit}>&copy; {image.copyright}</p>}
      {image.video && /^https:\/\//.test(image.video) && (
        <p><a href={image.video} target="_blank" rel="noopener noreferrer">Watch the video ↗</a></p>
      )}
      <nav className={styles.pager} aria-label="Other days">
        {image.date > FIRST_DAY ? <Link href={`/image/${shiftDay(image.date, -1)}`}>← Previous day</Link> : <span />}
        {image.date < last && <Link href={`/image/${shiftDay(image.date, 1)}`}>Next day →</Link>}
      </nav>
    </div>
  </article>
);

export default NasaImage;

export const getServerSideProps = async (context) => {
  const image = await getImageByDate(context.params.date);
  // Bad date or NASA unavailable: render the 404.
  if (!image) return { notFound: true };
  return { props: { image, last: today() } };
};
