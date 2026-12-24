import Head from "next/head";

const Meta = ({
  title = "NASA IOD",
  keywords = "NASA, Image of the day, Astronomy, Space, Astronomy Picture of the Day, ballavamsi, balla vamsi",
  description = "NASA's Astronomy Picture of the Day, with the archive back to 1995.",
}) => (
  <Head>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta charSet="utf-8" />
    <meta name="description" content={description} />
    <meta name="keywords" content={keywords} />
    <meta name="author" content="Balla Vamsi Srinivas" />
    <meta name="theme-color" content="#0d0d0c" />
    <meta name="application-name" content="Nasa IOD" />
    <link rel="icon" href="/favicon.ico" />
    <title>{title}</title>
  </Head>
);

export default Meta;
