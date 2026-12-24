import { test } from "node:test";
import assert from "node:assert/strict";
import { feedDay, normalize, plainText, stillImage, videoEmbed } from "../lib/apod.mjs";

test("strips markup and decodes entities", () => {
  assert.equal(plainText('<a href="x">ESA&#8217;s</a>&nbsp;Gaia &amp; &#x41;  &bogus;'), "ESA’s Gaia & A &bogus;");
  assert.equal(plainText(undefined), "");
  assert.equal(plainText("<a>Center</a> . Then ,  .NET"), "Center. Then, .NET");
});

test("normalizes a feed item", () => {
  const item = normalize({
    date: "2026-12-22",
    title: "Stars",
    explanation: "<strong>Explanation:</strong> How? <p>Tomorrow's image: a bubble</p>",
    media_type: "video",
    url: "https://science.nasa.gov/page/",
    permalink: "https://science.nasa.gov/page/",
    hdurl: "https://assets.science.nasa.gov/a/frame.png",
    basic_html: "<html></html>",
  });
  assert.equal(item.explanation, "How?");
  assert.equal(item.url, "https://assets.science.nasa.gov/a/frame.png");
  assert.equal(item.video, "https://science.nasa.gov/page/");
  assert.equal("basic_html" in item, false);
  assert.equal(normalize({ media_type: "image", hdurl: "https://assets.science.nasa.gov/a.mp4" }).url, null);
});

test("feed date form", () => assert.equal(feedDay("1995-06-16"), "950616"));

test("embeds only known video players", () => {
  assert.equal(videoEmbed('<iframe width="9" src="//www.youtube.com/embed/_3pqiS2mtrI?rel=0">'), "https://www.youtube-nocookie.com/embed/_3pqiS2mtrI");
  assert.equal(videoEmbed('<iframe src="https://player.vimeo.com/video/123">'), "https://player.vimeo.com/video/123");
  assert.equal(videoEmbed('<iframe src="https://evil.example/youtube.com/embed/_3pqiS2mtrI">'), null);
});

test("replaces the logo placeholder with the picture from the day's HTML", () => {
  const real = "https://assets.science.nasa.gov/content/dam/science/cds/apod/apod/2000/january/a.gif";
  assert.equal(stillImage(`<IMG SRC="${real}">`), real);
  assert.equal(stillImage('<img src="https://evil.example/a.gif">'), null);
  const placeholder = "https://assets.science.nasa.gov/content/dam/science/astro/misc/news-thumbnail.png";
  assert.equal(normalize({ media_type: "image", hdurl: placeholder }).url, null);
});
