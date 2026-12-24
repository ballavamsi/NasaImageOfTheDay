import { FIRST_DAY, isArchiveDay, shiftDay } from "./date.mjs";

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
// `url` is always a picture or null, `video` is the link to watch.
function normalize(item) {
  const image = item.media_type === "image" ? item.url : item.thumbnail_url;
  return {
    ...item,
    url: image || null,
    video: item.media_type !== "image" && item.url ? item.url : null,
  };
}

const newestFirst = (a, b) => b.date.localeCompare(a.date);

/** The 10 days before `date` plus `date`, newest first. [] if the date is bad or NASA is unavailable. */
export async function getImageRange(date, days = 10) {
  if (!isArchiveDay(date)) return [];
  const start = shiftDay(date, -days);
  const startDate = start < FIRST_DAY ? FIRST_DAY : start;

  try {
    const data = await apodFetch({ start_date: startDate, end_date: date });
    if (!Array.isArray(data)) {
      throw new Error(data && data.msg ? data.msg : "unexpected APOD payload");
    }
    return data.map(normalize).sort(newestFirst);
  } catch (err) {
    console.error(`Failed to load APOD range ${startDate}..${date}:`, err.message);
    return [];
  }
}

/** A single day's image, or null if the date is bad or NASA is unavailable. */
export async function getImageByDate(date) {
  if (!isArchiveDay(date)) return null;

  try {
    const data = await apodFetch({ date });
    if (!data || !data.date) {
      throw new Error(data && data.msg ? data.msg : "unexpected APOD payload");
    }
    return normalize(data);
  } catch (err) {
    console.error(`Failed to load APOD for ${date}:`, err.message);
    return null;
  }
}
