import moment from "moment";
import { useState } from "react";
import CardsGrid from "../components/CardsGrid";
import { getImageRange } from "../lib/nasa";

export default function Home({ nasaData }) {
  const [data, setData] = useState(nasaData);

  if (!data.length) {
    return (
      <p style={{ textAlign: "center", padding: "4rem 1rem" }}>
        NASA&apos;s image service is unavailable right now. Please try again shortly.
      </p>
    );
  }

  return <CardsGrid images={data}></CardsGrid>;
}

export const getServerSideProps = async () => {
  const nasaData = await getImageRange(moment().format("YYYY-MM-DD"));
  return { props: { nasaData } };
};
