import { FIRST_DAY, shiftDay, today } from "../lib/date.mjs";
import { PAGE_CACHE, SITE } from "../config";

export const getServerSideProps = async ({ res }) => {
  const paths = ["/", "/calendar", "/about"];
  for (let day = today(); day >= FIRST_DAY; day = shiftDay(day, -1)) paths.push(`/image/${day}`);
  res.setHeader("Content-Type", "application/xml");
  res.setHeader("Cache-Control", PAGE_CACHE);
  res.end(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` +
      paths.map((p) => `<url><loc>${SITE}${p}</loc></url>`).join("") +
      "</urlset>",
  );
  return { props: {} };
};

export default function Sitemap() {
  return null;
}
