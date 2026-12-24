import Link from "next/link";
import Day from "../../../components/Day";
import { getImageByDate } from "../../../lib/nasa";
import { FIRST_DAY, shiftDay, today } from "../../../lib/date.mjs";
import { PAGE_CACHE } from "../../../config";

const NasaImage = ({ image, last }) => (
  <Day image={image} path={`/image/${image.date}`}>
    {image.date > FIRST_DAY ? <Link className="button" href={`/image/${shiftDay(image.date, -1)}`}>Previous day</Link> : <span />}
    {image.date < last && <Link className="button" href={`/image/${shiftDay(image.date, 1)}`}>Next day</Link>}
  </Day>
);

export default NasaImage;

export const getServerSideProps = async ({ params, res }) => {
  const image = await getImageByDate(params.date);
  // Bad date or NASA unavailable: render the 404.
  if (!image) return { notFound: true };
  res.setHeader("Cache-Control", PAGE_CACHE);
  return { props: { image, last: today() } };
};
