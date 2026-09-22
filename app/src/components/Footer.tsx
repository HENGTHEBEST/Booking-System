import Link from "next/link";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Grooming", href: "#mood" },
      { label: "Dining", href: "#mood" },
      { label: "Wellness", href: "#mood" },
      { label: "Stay", href: "#mood" },
      { label: "Experiences", href: "#mood" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "For Business",
    links: [
      { label: "List your business", href: "#" },
      { label: "Partner support", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-stone-900 px-6 py-16 text-stone-400">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-5">
          <div className="col-span-2">
            <p className="font-serif text-lg tracking-wide text-white">
              BOOKORA
            </p>
            <p className="mt-3 max-w-[220px] text-sm text-stone-500">
              Discover. Book. Experience.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-xs uppercase tracking-wide text-stone-500">
                {column.title}
              </p>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-stone-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-8 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} BOOKORA. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-white">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-white">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
