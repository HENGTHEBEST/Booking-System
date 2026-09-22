import Image from "next/image";
import GoldLine from "./GoldLine";
import Reveal from "./Reveal";

export default function HeroSection() {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-stone-900">
      <Image
        src="/hero-static/hero.webp"
        alt="Sunset rooftop overlooking Phnom Penh"
        fill
        priority
        className="object-cover"
      />

      {/* Watch the journey */}
      <a
        href="#the-full-story"
        className="group absolute right-6 top-28 z-10 hidden items-center gap-3 sm:right-10 sm:flex"
      >
        <Reveal direction="left" delay={900} className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 text-white transition-colors group-hover:bg-white/10">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="text-xs uppercase leading-tight tracking-[0.15em] text-white/80">
            Watch
            <br />
            the journey
          </span>
        </Reveal>
      </a>

      {/* Main content */}
      <div className="relative z-10 flex h-full items-center px-6 sm:px-10">
        <div className="max-w-xl">
          <Reveal delay={200}>
            <p className="text-xs uppercase tracking-[0.3em] text-white/70">
              Discover · Book · Experience
            </p>
          </Reveal>
          <Reveal delay={400}>
            <h1 className="mt-6 font-serif text-5xl leading-[1.1] text-white sm:text-6xl">
              Discover <em className="italic">experiences</em> worth making
              time for.
            </h1>
          </Reveal>
          <Reveal delay={650}>
            <p className="mt-6 max-w-md text-white/80">
              From dining and wellness to stays, activities, and more —
              BOOKORA brings Cambodia&apos;s best experiences together.
            </p>
          </Reveal>
          <Reveal delay={850}>
            <a
              href="#mood"
              className="mt-8 inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-medium text-stone-900 transition-colors hover:bg-white/90"
            >
              Explore Experiences
              <span>→</span>
            </a>
          </Reveal>
        </div>
      </div>

      {/* Bottom bar: gold line + pagination + location */}
      <Reveal delay={1100}>
        <div className="absolute inset-x-0 bottom-8 z-10 flex items-end justify-between px-6 sm:px-10">
          <div className="flex items-center gap-4">
            <span className="text-xs text-white/70">01</span>
            <div className="flex items-center gap-1.5">
              <span className="h-px w-8 bg-white/70" />
              <span className="h-px w-4 bg-white/30" />
              <span className="h-px w-4 bg-white/30" />
            </div>
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-white/70">
            Phnom Penh, Cambodia
          </p>
        </div>
      </Reveal>
      <GoldLine className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full opacity-80" />
    </section>
  );
}
