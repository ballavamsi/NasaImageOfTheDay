import { Instrument_Sans, Instrument_Serif } from "next/font/google";
import Consent from "./Consent";
import Nav from "./Nav";
import Meta from "./Meta";
import ProgressBar from "./ProgressBar";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--display" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--body" });

const Layout = ({ children }) => (
  <div className={`${display.variable} ${body.variable} site`}>
    <a href="#content" className="skip">Skip to content</a>
    <ProgressBar />
    <Meta />
    <Nav />
    <main id="content">{children}</main>
    <footer className="footer">
      Pictures and text from <a href="https://science.nasa.gov/astronomy-picture-of-the-day/">NASA&apos;s Astronomy Picture of the Day</a>. Each picture belongs to its credited author.
    </footer>
    <Consent />
  </div>
);

export default Layout;
