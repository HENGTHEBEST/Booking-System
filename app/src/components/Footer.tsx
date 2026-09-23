"use client";

import Link from "next/link";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Experiences", href: "#" },
      { label: "Cities", href: "#" },
      { label: "For Businesses", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Press", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "/help" },
      { label: "Safety", href: "/safety" },
      { label: "Terms", href: "/terms" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];

function SocialIcon({ children }: { children: React.ReactNode }) {
  return (
    <a
      href="#"
      className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-300 text-stone-500 transition-colors hover:border-stone-500 hover:text-stone-900"
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        {children}
      </svg>
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="bg-[#FAF6EF] px-6 py-16 text-stone-500">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <p className="font-serif text-lg text-stone-900">BOOKORA</p>
            <p className="mt-3 max-w-xs text-sm text-stone-500">
              A modern Cambodian booking marketplace for experiences,
              services, and more.
            </p>
            <div className="mt-5 flex gap-2">
              <SocialIcon>
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
              </SocialIcon>
              <SocialIcon>
                <path
                  d="M21 12a9 9 0 1 1-9-9c2.5 0 4.7 1 6.4 2.6"
                  strokeLinecap="round"
                />
                <path d="M21 3v5h-5" strokeLinecap="round" strokeLinejoin="round" />
              </SocialIcon>
              <SocialIcon>
                <path
                  d="M20.8 6.6a3 3 0 0 0-2.1-2.1C16.9 4 12 4 12 4s-4.9 0-6.7.5a3 3 0 0 0-2.1 2.1A31 31 0 0 0 2.7 12a31 31 0 0 0 .5 5.4 3 3 0 0 0 2.1 2.1C7.1 20 12 20 12 20s4.9 0 6.7-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-5.4 31 31 0 0 0-.5-5.4z"
                />
                <path d="M10 15l5-3-5-3z" strokeLinejoin="round" />
              </SocialIcon>
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-xs font-medium uppercase tracking-wide text-stone-900">
                {column.title}
              </p>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-stone-500 transition-colors hover:text-stone-900"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-900">
              Stay in the loop
            </p>
            <p className="mt-4 text-sm text-stone-500">
              Get the latest experiences, stories, and updates.
            </p>
            <form className="mt-4 flex" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your email"
                className="w-full rounded-l-sm border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none placeholder:text-stone-400 focus:border-stone-500"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="rounded-r-sm bg-stone-900 px-4 text-white transition-colors hover:bg-stone-800"
              >
                →
              </button>
            </form>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-2 border-t border-stone-200 pt-8 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} BOOKORA. All rights reserved.</p>
          <p>Made for a more inspired Cambodia.</p>
        </div>
      </div>
    </footer>
  );
}
