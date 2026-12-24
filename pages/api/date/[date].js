import { getImageByDate } from "../../../lib/nasa";

export default async function handler({ query: { date } }, res) {
  const image = await getImageByDate(date);
  if (!image) {
    return res.status(404).json({ message: "No image for that date." });
  }
  // Cached so repeat hits don't burn the NASA key's quota.
  res.setHeader("Cache-Control", "public, s-maxage=3600");
  return res.status(200).json(image);
}
