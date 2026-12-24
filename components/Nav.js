import Link from "next/link";
import { useRouter } from "next/router";

const LINKS = [["/calendar", "Calendar"], ["/about", "About"]];

export default function Nav() {
  const { pathname } = useRouter();
  return (
    <header className="nav">
      <Link href="/" className="logo">NASA <em>image of the day</em></Link>
      <nav>
        {LINKS.map(([href, label]) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
