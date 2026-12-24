import Archive from "../components/Archive";
import { getImageRange } from "../lib/nasa";
import { today } from "../lib/date.mjs";

export default function Home({ nasaData }) {
  if (!nasaData.length) {
    return <p className="status">NASA&apos;s image service is unavailable right now. Please try again shortly.</p>;
  }
  return <Archive images={nasaData} />;
}

export const getServerSideProps = async () => ({
  props: { nasaData: await getImageRange(today()) },
});
