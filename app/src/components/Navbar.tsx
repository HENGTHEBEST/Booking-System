"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const EXPERIENCES_LINKS = [
  { label: "Grooming", href: "#mood" },
  { label: "Dining", href: "#mood" },
  { label: "Wellness", href: "#mood" },
  { label: "Stay", href: "#mood" },
  { label: "Experiences", href: "#mood" },
];

const BUSINESS_LINKS = [
  { label: "List your business", href: "/signup" },
  { label: "Partner support", href: "/help" },
];

export default function Navbar({ overHero = false }: { overHero?: boolean } = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [openMenu, setOpenMenu] = useState<"experiences" | "business" | null>(
    null
  );
  const navRef = useRef<HTMLElement>(null);
  const lastScrollY = useRef(0);

  useEffect(() => {
    function onScroll() {
      const currentY = window.scrollY;
      setScrolled(currentY > window.innerHeight * 0.7);

      const scrolledDown = currentY > lastScrollY.current;
      const pastThreshold = currentY > 120;
      const shouldHide = scrolledDown && pastThreshold;
      setHidden(shouldHide);
      if (shouldHide) setOpenMenu(null);

      lastScrollY.current = currentY;
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    }
    document.addEventListener("click", onClickOutside);
    return () => document.removeEventListener("click", onClickOutside);
  }, []);

  const textColor = scrolled ? "text-stone-900" : "text-white";
  const mutedColor = scrolled ? "text-stone-600" : "text-white/90";

  return (
    <header
      ref={navRef}
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color,box-shadow] duration-300 ease-out ${
        scrolled
          ? "border-b border-stone-200 bg-white/90 backdrop-blur-sm"
          : overHero
            ? "border-b border-white/5 bg-white/[0.02] backdrop-blur-sm shadow-[0_4px_20px_rgba(0,0,0,0.08)]"
            : "bg-transparent"
      } ${hidden ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <Link href="/" className={`text-xl tracking-wide ${textColor}`}>
          <span className="font-serif">BOOKORA</span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <div className="relative">
            <button
              onClick={() =>
                setOpenMenu((m) => (m === "experiences" ? null : "experiences"))
              }
              className={`flex items-center gap-1 text-sm transition-colors hover:opacity-80 ${mutedColor}`}
            >
              Experiences
              <span className="text-xs">▾</span>
            </button>
            {openMenu === "experiences" && (
              <div className="absolute left-0 top-full mt-3 w-48 rounded-sm border border-stone-200 bg-white py-2 shadow-lg">
                {EXPERIENCES_LINKS.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() =>
                setOpenMenu((m) => (m === "business" ? null : "business"))
              }
              className={`flex items-center gap-1 text-sm transition-colors hover:opacity-80 ${mutedColor}`}
            >
              For Businesses
              <span className="text-xs">▾</span>
            </button>
            {openMenu === "business" && (
              <div className="absolute left-0 top-full mt-3 w-48 rounded-sm border border-stone-200 bg-white py-2 shadow-lg">
                {BUSINESS_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setOpenMenu(null)}
                    className="block px-4 py-2 text-sm text-stone-700 hover:bg-stone-50"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <a
            href="#"
            className={`text-sm transition-colors hover:opacity-80 ${mutedColor}`}
          >
            About
          </a>
          <Link
            href="/help"
            className={`text-sm transition-colors hover:opacity-80 ${mutedColor}`}
          >
            Help
          </Link>
        </nav>

        <div className="flex items-center gap-4">
          <button
            aria-label="Search"
            className={`hidden transition-colors hover:opacity-80 sm:block ${textColor}`}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>
          <Link
            href="/login"
            className={`rounded-sm border px-4 py-2 text-sm transition-colors ${
              scrolled
                ? "border-stone-300 text-stone-900 hover:bg-stone-50"
                : "border-white/40 text-white hover:bg-white/10"
            }`}
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className={`rounded-sm px-4 py-2 text-sm font-medium transition-colors ${
              scrolled
                ? "bg-stone-900 text-white hover:bg-stone-800"
                : "bg-white text-stone-900 hover:bg-white/90"
            }`}
          >
            Sign up
          </Link>
        </div>
      </div>
    </header>
  );
}
