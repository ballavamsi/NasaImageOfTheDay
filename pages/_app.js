import "../styles/globals.css";
import Layout from "../components/Layout";

function MyApp({ Component, pageProps, router }) {
  return (
    <Layout>
      {/* Keyed so previous/next day starts from fresh state. */}
      <Component key={router.asPath} {...pageProps} />
    </Layout>
  );
}

export default MyApp;
