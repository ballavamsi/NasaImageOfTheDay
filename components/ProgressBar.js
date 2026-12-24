import { useEffect, useState } from "react";
import Router from "next/router";
import styles from "../styles/ProgressBar.module.css";

// Replaces the unmaintained `nextjs-progressbar`, which pinned React <19.
// Creeps toward 90% while a route loads, then completes and fades out.
const ProgressBar = () => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let creep;
    let hide;

    const start = () => {
      clearTimeout(hide);
      setVisible(true);
      setProgress(10);
      creep = setInterval(() => {
        // Ease toward 90% so the bar keeps moving without ever claiming done.
        setProgress((p) => (p >= 90 ? 90 : p + (90 - p) * 0.1));
      }, 200);
    };

    const done = () => {
      clearInterval(creep);
      setProgress(100);
      hide = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 300);
    };

    Router.events.on("routeChangeStart", start);
    Router.events.on("routeChangeComplete", done);
    Router.events.on("routeChangeError", done);

    return () => {
      clearInterval(creep);
      clearTimeout(hide);
      Router.events.off("routeChangeStart", start);
      Router.events.off("routeChangeComplete", done);
      Router.events.off("routeChangeError", done);
    };
  }, []);

  return (
    <div
      className={styles.bar}
      style={{ width: `${progress}%`, opacity: visible ? 1 : 0 }}
      aria-hidden="true"
    />
  );
};

export default ProgressBar;
