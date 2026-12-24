export const SITE = "https://nasa-iod.netlify.app";

// Fresh for an hour, then served stale while it refreshes, so visits don't each wait on NASA.
export const PAGE_CACHE = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";
