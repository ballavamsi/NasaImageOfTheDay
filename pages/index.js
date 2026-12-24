import Archive from "../components/Archive";
import { getImageRange } from "../lib/nasa";
import { today } from "../lib/date.mjs";
import { PAGE_CACHE } from "../config";

export default function Home({ nasaData }) {
  if (!nasaData.length) {
    return <p className="status">NASA&apos;s image service is unavailable right now. Please try again shortly.</p>;
  }
  return <Archive images={nasaData} />;
}

export const getServerSideProps = async ({ res }) => {
  const nasaData = await getImageRange(today());
  if (nasaData.length) res.setHeader("Cache-Control", PAGE_CACHE);
  return { props: { nasaData } };
};
