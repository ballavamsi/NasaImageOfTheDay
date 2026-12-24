export const FIRST_DAY = "1995-06-16";

// APOD publishes on US Eastern time; a UTC server would ask for tomorrow and get an error.
export function today(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(now);
}

export function shiftDay(day, delta) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

// Trust boundary for URL input: a real calendar day inside the archive.
export function isArchiveDay(value, last = today()) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== value) return false;
  return value >= FIRST_DAY && value <= last;
}

export function formatDay(day, options = { day: "2-digit", month: "short", year: "numeric" }) {
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));
}

export const daysInYear = (year) => (new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1 ? 366 : 365);
export const dayIndex = (day) => Math.round((Date.parse(day) - Date.parse(`${day.slice(0, 4)}-01-01`)) / 86400000);
export const clampDay = (day, last) => (day < FIRST_DAY ? FIRST_DAY : day > last ? last : day);
export const dayOfYear = (year, index) => shiftDay(`${year}-01-01`, Math.min(Math.max(index, 0), daysInYear(year) - 1));
export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
