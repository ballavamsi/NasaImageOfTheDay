import { FIRST_DAY, isArchiveDay, shiftDay } from "./date.mjs";
import { feedDay, normalize } from "./apod.mjs";

// The old api.nasa.gov/planetary/apod now only forwards here, and was failing. No key needed.
const APOD_ENDPOINT = "https://science.nasa.gov/wp-json/wp/v2/apod-basic";

// Netlify gives a function 10s total, so cap our own wait well under that and
// let the caller degrade gracefully.
const FETCH_TIMEOUT_MS = 6000;

async function apodFetch(path) {
  const res = await fetch(`${APOD_ENDPOINT}${path}`, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new Error(`NASA APOD responded ${res.status}`);
  }
  return res.json();
}

const newestFirst = (a, b) => b.date.localeCompare(a.date);

/** The 10 days before `date` plus `date`, newest first. [] if the date is bad or NASA is unavailable. */
export async function getImageRange(date, days = 10) {
  if (!isArchiveDay(date)) return [];
  const start = shiftDay(date, -days);
  const startDate = start < FIRST_DAY ? FIRST_DAY : start;

  try {
    const data = await apodFetch(`?date_from=${feedDay(startDate)}&date_to=${feedDay(date)}`);
    if (!Array.isArray(data)) {
      throw new Error(data?.message || "unexpected APOD payload");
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
    const data = await apodFetch(`/${feedDay(date)}`);
    if (!data || !data.date) {
      throw new Error(data?.message || "unexpected APOD payload");
    }
    return normalize(data);
  } catch (err) {
    console.error(`Failed to load APOD for ${date}:`, err.message);
    return null;
  }
}
