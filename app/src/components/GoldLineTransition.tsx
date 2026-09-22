"use client";

import { useEffect, useRef, useState } from "react";

const PATH_LENGTH = 620;

export default function GoldLineTransition() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="flex flex-col items-center justify-center bg-stone-900 px-6 py-32 text-center sm:py-40"
    >
      <p className="text-xs uppercase tracking-[0.3em] text-white/40">
        Your next moment starts here
      </p>

      <svg
        viewBox="0 0 800 80"
        className="mt-10 h-16 w-full max-w-2xl"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 60 C 120 10, 220 70, 340 40 S 560 10, 680 45 S 760 60, 800 30"
          stroke="url(#transition-gold)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={PATH_LENGTH}
          strokeDashoffset={inView ? 0 : PATH_LENGTH}
          style={{ transition: "stroke-dashoffset 2.2s ease-out" }}
        />
        <defs>
          <linearGradient id="transition-gold" x1="0" y1="0" x2="800" y2="0">
            <stop offset="0%" stopColor="#C9A227" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#F1DFA0" />
            <stop offset="100%" stopColor="#C9A227" stopOpacity="0.7" />
          </linearGradient>
        </defs>
      </svg>

      <div
        className="mt-10 space-y-2 transition-all duration-1000 ease-out"
        style={{
          opacity: inView ? 1 : 0,
          transform: inView ? "translateY(0)" : "translateY(8px)",
          transitionDelay: "1.4s",
        }}
      >
        <p className="font-serif text-2xl text-white sm:text-3xl">
          One place to discover.
        </p>
        <p className="font-serif text-2xl text-white sm:text-3xl">
          One place to book.
        </p>
      </div>
    </section>
  );
}
