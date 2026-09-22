import Link from "next/link";

const NAV_LINKS = [
  { label: "Explore", href: "#mood" },
  { label: "How it works", href: "#how-it-works" },
  { label: "For Business", href: "#" },
];

export default function Navbar() {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="font-serif text-lg tracking-wide text-stone-900">
          BOOKORA
        </Link>

        <nav className="hidden items-center gap-8 sm:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm text-stone-600 transition-colors hover:text-stone-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link
            href="/login"
            className="hidden text-sm text-stone-600 transition-colors hover:text-stone-900 sm:inline"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-sm bg-stone-900 px-5 py-2 text-sm text-white transition-colors hover:bg-stone-800"
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
