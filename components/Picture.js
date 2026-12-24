import Image from "next/image";

const OPTIMIZED = /^https:\/\/(apod\.nasa\.gov|img\.youtube\.com)\//;

// APOD sometimes links other hosts, which next/image refuses unless unoptimized.
export default function Picture({ src, alt, ...props }) {
  if (!src) return <span className="no-picture">No still image</span>;
  return <Image src={src} alt={alt} unoptimized={!OPTIMIZED.test(src)} {...props} />;
}
