import Head from "next/head";
import { SITE } from "../config";

// Share cards need an absolute, reasonably small image; NASA's originals can be huge.
const shareImage = (src) => `${SITE}/_next/image?url=${encodeURIComponent(src)}&w=1200&q=75`;

const Meta = ({
  title = "NASA image of the day",
  description = "NASA's Astronomy Picture of the Day, with the archive back to 1995.",
  path,
  image,
}) => (
  <Head>
    <title>{title}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta charSet="utf-8" />
    <meta name="description" content={description} key="description" />
    <meta name="author" content="Balla Vamsi Srinivas" />
    <meta name="theme-color" content="#0b1026" />
    <meta property="og:type" content="website" key="og:type" />
    <meta property="og:title" content={title} key="og:title" />
    <meta property="og:description" content={description} key="og:description" />
    {path && <meta property="og:url" content={SITE + path} key="og:url" />}
    {path && <link rel="canonical" href={SITE + path} key="canonical" />}
    {image && <meta property="og:image" content={shareImage(image)} key="og:image" />}
    <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} key="twitter:card" />
    <link rel="icon" href="/favicon.ico" />
  </Head>
);

export default Meta;
