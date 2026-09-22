import Image from "next/image";
import Reveal from "./Reveal";

export default function FinalCTA() {
  return (
    <section className="relative w-full overflow-hidden lg:aspect-[1999/668]">
      <Image
        src="/editorial/final-cta.webp"
        alt="A white lotus floating in a bowl at dusk"
        fill
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />

      <div className="relative z-10 flex min-h-[420px] items-center px-6 py-20 sm:px-10 lg:absolute lg:inset-0 lg:min-h-0 lg:py-0">
        <div className="mx-auto w-full max-w-6xl">
          <Reveal>
            <h2 className="font-serif text-2xl text-white sm:text-4xl">
              Your next experience is waiting.
            </h2>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-3 text-white/80">Discover something new.</p>
          </Reveal>
          <Reveal delay={400}>
            <a
              href="#mood"
              className="mt-8 inline-flex items-center gap-2 rounded-sm bg-white px-6 py-3 text-sm font-medium text-stone-900 transition-colors hover:bg-white/90"
            >
              Explore BOOKORA
              <span>→</span>
            </a>
          </Reveal>
        </div>
      </div>

      <Reveal delay={600} className="absolute bottom-8 right-6 z-10 sm:right-10">
        <p className="text-xs uppercase tracking-[0.2em] text-white/70">
          Discover · Book · Experience
        </p>
      </Reveal>
    </section>
  );
}
