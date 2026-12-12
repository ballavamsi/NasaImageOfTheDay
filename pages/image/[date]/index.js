import moment from "moment";
import styles from "../../../styles/ImageDetails.module.css";
import Link from "next/link";
import Image from "next/image";
import { getImageByDate } from "../../../lib/nasa";
import Meta from "../../../components/Meta";

const NasaImage = ({ image }) => {
  return (
    <div className={styles.container}>
      <Meta title={`NASA IOD - ${image.title} - ${image.date}`} />
      <div className={styles.back_button}>
        <Link href="/">
          <button>Back to Home</button>
        </Link>
      </div>
      <div className={styles.title}>{image.title}</div>
      <div className={styles.date}>
        {moment(image.date).format("DD MMM YYYY")}
      </div>
      <div className={styles.desc}>{image.explanation}</div>
      <div className={styles.image_section}>
        <Image
          src={image.hdurl || image.url}
          alt={image.title}
          width={1200}
          height={800}
          sizes="100vw"
          style={{ width: "100%", height: "auto", objectFit: "contain" }}
          priority
        />
        {image.copyright && (
          <sub className={styles.copyright}>&copy; {image.copyright}</sub>
        )}
      </div>
    </div>
  );
};

export default NasaImage;

export const getServerSideProps = async (context) => {
  const image = await getImageByDate(context.params.date);

  // No image (bad date, or NASA unavailable) — render the 404 rather than
  // crashing on image.title downstream.
  if (!image) {
    return { notFound: true };
  }

  return { props: { image } };
};
