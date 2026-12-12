import styles from "../styles/Layout.module.css";
import Nav from "./Nav";
import Meta from "./Meta";
import ProgressBar from "./ProgressBar";

const Layout = ({ children }) => {
  return (
    <>
      <ProgressBar />
      <Meta />
      <Nav />
      <div className={styles.main}>{children}</div>
    </>
  );
};

export default Layout;
