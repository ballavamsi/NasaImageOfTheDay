import { IBM_Plex_Mono, Newsreader } from "next/font/google";
import Script from "next/script";
import Nav from "./Nav";
import Meta from "./Meta";
import ProgressBar from "./ProgressBar";

const display = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], variable: "--display" });
const body = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--body" });

const Layout = ({ children }) => (
  <div className={`${display.variable} ${body.variable} site`}>
    <ProgressBar />
    <Meta />
    <Script src="/js/clarity.js" strategy="afterInteractive" />
    <Nav />
    <main>{children}</main>
  </div>
);

export default Layout;
