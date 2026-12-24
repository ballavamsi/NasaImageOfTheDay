// Turns an item from science.nasa.gov's APOD feed (HTML in text fields) into what the pages render.
const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function plainText(html = "") {
  return String(html)
    .replace(/<[^>]*>/g, "")
    .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, code) => {
      if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? match;
      const n = Number(code[1].toLowerCase() === "x" ? `0${code.slice(1)}` : code.slice(1));
      return n <= 0x10ffff ? String.fromCodePoint(n) : match;
    })
    .replace(/\s+/g, " ")
    .trim();
}

// "2026-12-24" -> "261224", the only date form the feed accepts.
export const feedDay = (day) => day.slice(2).replaceAll("-", "");

// `url` is always a picture or null; `video` is a page where the video plays.
export function normalize(item) {
  const picture = /^https:\/\/assets\.science\.nasa\.gov\/.+(?<!\.(mp4|mov|webm))$/i.test(item.hdurl || "");
  return {
    date: item.date,
    title: plainText(item.title),
    explanation: plainText(item.explanation)
      .replace(/^Explanation:\s*/i, "")
      .replace(/\s*Tomorrow['’]s picture:.*$/i, ""),
    copyright: plainText(item.copyright || item.credit),
    media_type: item.media_type,
    url: picture ? item.hdurl : null,
    video: item.media_type === "video" ? item.permalink || null : null,
  };
}
