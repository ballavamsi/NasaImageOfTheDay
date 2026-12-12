// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { getImageByDate } from "../../../lib/nasa";

export default async function handler({ query: { date } }, res) {
  const image = await getImageByDate(date);
  if (!image) {
    return res.status(404).json({ message: "No image for that date." });
  }
  return res.status(200).json(image);
}
