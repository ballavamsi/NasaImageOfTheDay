// Next.js API route support: https://nextjs.org/docs/api-routes/introduction
import { getImageRange } from "../../../lib/nasa";

export default async function handler({ query: { date } }, res) {
  return res.status(200).json(await getImageRange(date));
}
