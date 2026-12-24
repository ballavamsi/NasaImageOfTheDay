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

export const monthLength = (month) => new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();

// Same day-of-month in another month, or that month's last day if it is shorter.
export function shiftMonth(day, delta) {
  const d = new Date(Date.UTC(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1 + delta, 1));
  const month = d.toISOString().slice(0, 7);
  return `${month}-${String(Math.min(Number(day.slice(8)), monthLength(month))).padStart(2, "0")}`;
}

// Day of the year under a point on the orbit: 1 January at the far side, running clockwise.
export function orbitIndex(x, z, length) {
  const turn = (Math.atan2(x, -z) / (2 * Math.PI) + 1) % 1;
  return Math.min(length - 1, Math.floor(turn * length));
}

export const isArchiveMonth = (value, last = today()) =>
  typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value) && value >= FIRST_DAY.slice(0, 7) && value <= last.slice(0, 7);
