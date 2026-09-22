import Image from "next/image";
import Reveal from "./Reveal";

const CATEGORIES = [
  {
    name: "Grooming",
    subtitle: "Haircuts · Beauty · Barbers",
    image: "/categories/grooming.webp",
  },
  {
    name: "Dining",
    subtitle: "Restaurants · Cafés · Fine dining",
    image: "/categories/dining.webp",
  },
  {
    name: "Wellness",
    subtitle: "Spa · Massage · Self-care",
    image: "/categories/wellness.webp",
  },
  {
    name: "Stay",
    subtitle: "Hotels · Boutique stays",
    image: "/categories/stay.webp",
  },
  {
    name: "Experiences",
    subtitle: "Activities · Entertainment · Lifestyle",
    image: "/categories/experiences.webp",
  },
];

export default function MoodSection() {
  return (
    <section id="mood" className="bg-[#FAF6EF] px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl text-center">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.3em] text-stone-400">
            Explore by category
          </p>
        </Reveal>
        <Reveal delay={120}>
          <h2 className="mt-4 font-serif text-3xl text-stone-900 sm:text-5xl">
            What are you in the mood for?
          </h2>
        </Reveal>
        <Reveal delay={240}>
          <p className="mx-auto mt-4 max-w-md text-stone-500">
            From everyday essentials to extraordinary moments, find
            experiences that fit your lifestyle.
          </p>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-6 text-left sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((category, i) => (
            <Reveal key={category.name} delay={i * 100}>
              <a href="#" className="group flex flex-col">
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-sm bg-stone-200">
                  <Image
                    src={category.image}
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute bottom-4 left-4 flex h-9 w-9 items-center justify-center rounded-full bg-stone-900/70 text-white backdrop-blur-sm transition-colors group-hover:bg-stone-900">
                    <span className="translate-x-0 transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </span>
                </div>

                <div className="mt-4">
                  <span className="font-serif text-lg text-stone-900">
                    {category.name}
                  </span>
                  <p className="mt-1 text-sm text-stone-500">
                    {category.subtitle}
                  </p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
