import moment from "moment";

const APOD_ENDPOINT = "https://api.nasa.gov/planetary/apod";

// NASA's APOD API is slow and occasionally unreachable. Netlify gives a
// function 10s total, so cap our own wait well under that and let the caller
// degrade gracefully rather than blowing the whole request budget.
const FETCH_TIMEOUT_MS = 6000;

function apodUrl(params) {
  const url = new URL(APOD_ENDPOINT);
  url.searchParams.set("api_key", process.env.REACT_APP_NASATOKEN || "DEMO_KEY");
  url.searchParams.set("thumbs", "true");
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  return url;
}

async function apodFetch(params) {
  if (!process.env.REACT_APP_NASATOKEN) {
    console.warn("REACT_APP_NASATOKEN is not set; falling back to DEMO_KEY");
  }

  const res = await fetch(apodUrl(params), {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`NASA APOD responded ${res.status}`);
  }
  return res.json();
}

// Videos have no image of their own; APOD gives us a thumbnail when asked.
function applyThumbnail(item) {
  if (item && item.thumbnail_url) {
    item.url = item.thumbnail_url;
  }
  return item;
}

const newestFirst = (a, b) => moment(b.date).diff(moment(a.date));

/** The 10 days of images ending at `date`, newest first. [] if NASA is unavailable. */
export async function getImageRange(date, days = 10) {
  const endDate = moment(date).format("YYYY-MM-DD");
  const startDate = moment(endDate).add(-days, "days").format("YYYY-MM-DD");

  try {
    const data = await apodFetch({ start_date: startDate, end_date: endDate });
    if (!Array.isArray(data)) {
      throw new Error(data && data.msg ? data.msg : "unexpected APOD payload");
    }
    return data.map(applyThumbnail).sort(newestFirst);
  } catch (err) {
    console.error(`Failed to load APOD range ${startDate}..${endDate}:`, err.message);
    return [];
  }
}

/** A single day's image, or null if NASA is unavailable or has nothing. */
export async function getImageByDate(date) {
  const day = moment(date).format("YYYY-MM-DD");

  try {
    const data = await apodFetch({ date: day });
    if (!data || !data.date) {
      throw new Error(data && data.msg ? data.msg : "unexpected APOD payload");
    }
    return applyThumbnail(data);
  } catch (err) {
    console.error(`Failed to load APOD for ${day}:`, err.message);
    return null;
  }
}
