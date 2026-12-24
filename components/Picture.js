import Image from "next/image";

const OPTIMIZED = /^https:\/\/assets\.science\.nasa\.gov\//;

// APOD sometimes links other hosts, which next/image refuses unless unoptimized.
export default function Picture({ src, alt, ...props }) {
  if (!src) return <span className="no-picture">No still image</span>;
  // key: a reused card must not keep showing another day's picture while loading.
  return <Image key={src} src={src} alt={alt} unoptimized={!OPTIMIZED.test(src)} {...props} />;
}
