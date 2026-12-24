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
    .replace(/ (?=[.,;:](\s|$))/g, "")
    .trim();
}

// "2026-12-24" -> "261224", the only date form the feed accepts.
export const feedDay = (day) => day.slice(2).replaceAll("-", "");

// Older days carry a NASA logo in `hdurl`; the real picture is only in the day's HTML.
export const stillImage = (html = "") =>
  html.match(/<img[^>]+src=["'](https:\/\/assets\.science\.nasa\.gov\/content\/dam\/science\/cds\/apod\/[^"']+)["']/i)?.[1] ?? null;

// `url` is always a picture or null; `video` is a page where the video plays.
export function normalize(item) {
  const picture = /^https:\/\/assets\.science\.nasa\.gov\/.+(?<!\.(mp4|mov|webm))$/i.test(item.hdurl || "") &&
    !item.hdurl.endsWith("/news-thumbnail.png");
  return {
    date: item.date,
    title: plainText(item.title),
    explanation: plainText(item.explanation)
      .replace(/^Explanation:\s*/i, "")
      .replace(/\s*Tomorrow['’]s (picture|image):.*$/i, ""),
    copyright: plainText(item.copyright || item.credit),
    media_type: item.media_type,
    url: picture ? item.hdurl : null,
    video: item.media_type === "video" ? item.permalink || null : null,
  };
}

// Only known players are embedded: the id is pulled out and the URL rebuilt.
export function videoEmbed(html = "") {
  const tube = html.match(/<iframe[^>]+src=["'](?:https?:)?\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/i);
  if (tube) return `https://www.youtube-nocookie.com/embed/${tube[1]}`;
  const vimeo = html.match(/<iframe[^>]+src=["'](?:https?:)?\/\/player\.vimeo\.com\/video\/(\d+)/i);
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : null;
}
