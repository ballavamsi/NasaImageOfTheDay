import { test } from "node:test";
import assert from "node:assert/strict";
import { feedDay, normalize, plainText } from "../lib/apod.mjs";

test("strips markup and decodes entities", () => {
  assert.equal(plainText('<a href="x">ESA&#8217;s</a>&nbsp;Gaia &amp; &#x41;  &bogus;'), "ESA’s Gaia & A &bogus;");
  assert.equal(plainText(undefined), "");
});

test("normalizes a feed item", () => {
  const item = normalize({
    date: "2026-12-22",
    title: "Stars",
    explanation: "<strong>Explanation:</strong> How? <p>Tomorrow's picture: a bubble</p>",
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
