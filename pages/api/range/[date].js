import { getImageRange } from "../../../lib/nasa";
import { isArchiveDay } from "../../../lib/date.mjs";

export default async function handler({ query: { date } }, res) {
  if (!isArchiveDay(date)) {
    return res.status(400).json({ message: "Use a date as YYYY-MM-DD." });
  }
  const images = await getImageRange(date);
  if (images.length) res.setHeader("Cache-Control", "public, s-maxage=3600");
  return res.status(200).json(images);
}
