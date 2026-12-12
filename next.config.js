/** @type {import('next').NextConfig} */
module.exports = {
  reactStrictMode: true,
  images: {
    // `images.domains` was removed in Next 16 in favour of remotePatterns.
    remotePatterns: [
      { protocol: "https", hostname: "apod.nasa.gov" },
      { protocol: "https", hostname: "ballavamsi.com" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "**.youtube.com" },
    ],
  },
};
