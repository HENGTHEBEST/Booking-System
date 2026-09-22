import Reveal from "./Reveal";

const TESTIMONIALS = [
  {
    quote:
      "Booking a grooming appointment was incredibly easy. BOOKORA makes it simple and beautiful.",
    name: "Dara S.",
    location: "Phnom Penh",
  },
  {
    quote:
      "Found an amazing restaurant we never would have discovered otherwise. Highly recommended!",
    name: "Sothea M.",
    location: "Phnom Penh",
  },
  {
    quote:
      "A seamless experience from browsing to booking. This is the future of lifestyle in Cambodia.",
    name: "Lina K.",
    location: "Phnom Penh",
  },
];

export default function TestimonialSection() {
  return (
    <section className="bg-[#FAF6EF] px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between">
          <div>
            <Reveal>
              <p className="text-xs uppercase tracking-[0.3em] text-stone-400">
                Trusted by explorers
              </p>
            </Reveal>
            <Reveal delay={120}>
              <h2 className="mt-4 font-serif text-3xl text-stone-900 sm:text-5xl">
                Loved by people discovering Cambodia.
              </h2>
            </Reveal>
          </div>
          <div className="hidden shrink-0 gap-2 sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-500">
              ←
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 text-stone-500">
              →
            </span>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 120}>
              <div className="rounded-sm bg-white p-8">
                <p className="text-[#C9A227]">★★★★★</p>
                <p className="mt-4 text-stone-700">&ldquo;{t.quote}&rdquo;</p>
                <div className="mt-6 flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-200 font-serif text-sm text-stone-600">
                    {t.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-stone-900">
                      {t.name}
                    </p>
                    <p className="text-xs text-stone-500">{t.location}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
