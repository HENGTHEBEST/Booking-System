import GoldLine from "./GoldLine";

const STEPS = [
  {
    number: "01",
    title: "Discover",
    description: "Find experiences that fit your mood.",
  },
  {
    number: "02",
    title: "Choose",
    description: "Explore services, availability, and details.",
  },
  {
    number: "03",
    title: "Book",
    description: "Reserve your moment in just a few taps.",
  },
];

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" className="bg-white px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-center font-serif text-3xl text-stone-900 sm:text-5xl">
          How BOOKORA works
        </h2>

        <div className="mt-20 grid grid-cols-1 gap-16 sm:grid-cols-3 sm:gap-8">
          {STEPS.map((step, index) => (
            <div key={step.number} className="relative flex flex-col items-center text-center">
              {index < STEPS.length - 1 && (
                <GoldLine className="pointer-events-none absolute left-1/2 top-6 hidden h-4 w-[calc(100%+2rem)] sm:block" />
              )}

              <span className="font-serif text-sm text-[#C9A227]">
                {step.number}
              </span>
              <h3 className="mt-4 font-serif text-2xl text-stone-900">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[220px] text-sm text-stone-500">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
