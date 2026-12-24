import { useRouter } from "next/router";
import { FIRST_DAY } from "../lib/date.mjs";

export default function DatePicker({ last }) {
  const router = useRouter();
  const open = (event) => {
    event.preventDefault();
    router.push(`/image/${new FormData(event.currentTarget).get("day")}`);
  };

  return (
    <form className="picker" onSubmit={open}>
      <label htmlFor="day">What did the sky look like on your birthday?</label>
      <input id="day" name="day" type="date" min={FIRST_DAY} max={last} required />
      <button type="submit" className="button">Show that day</button>
    </form>
  );
}
