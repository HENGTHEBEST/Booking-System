import Image from "next/image";
import Reveal from "./Reveal";
import PhoneMockup from "./PhoneMockup";

const STEPS = [
  {
    number: "01",
    title: "Discover",
    description: "Find experiences that fit your mood.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Choose",
    description: "Explore services, availability, and details.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M3 10h18M8 3v4M16 3v4" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Book",
    description: "Reserve your moment in just a few taps.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12.5l2.5 2.5L16 9.5" />
      </svg>
    ),
  },
];

export default function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative w-full overflow-hidden lg:aspect-[1774/887]"
    >
      <Image
        src="/editorial/how-it-works-bg.webp"
        alt=""
        fill
        className="object-cover"
      />

      <div className="relative z-10 px-6 py-20 sm:py-24 lg:absolute lg:inset-0 lg:flex lg:items-center lg:py-0">
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <Reveal>
            <p className="text-xs uppercase tracking-[0.3em] text-stone-400">
              How BOOKORA works
            </p>
          </Reveal>
          <Reveal delay={120}>
            <h2 className="mt-4 font-serif text-3xl text-stone-900 sm:text-5xl">
              Simple. Seamless. Yours.
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-3">
            {STEPS.map((step, i) => (
              <Reveal key={step.number} delay={250 + i * 150}>
                <div className={i > 0 ? "border-l border-stone-300/70 pl-6" : "pr-6"}>
                  <span className="text-xs text-[#C9A227]">{step.number}</span>
                  <div className="mt-2 text-[#B8894F]">{step.icon}</div>
                  <h3 className="mt-3 font-serif text-lg text-stone-900">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm text-stone-500">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal delay={300} direction="right">
          <div className="flex justify-center lg:justify-end">
            <PhoneMockup />
          </div>
        </Reveal>
      </div>
      </div>
    </section>
  );
}
