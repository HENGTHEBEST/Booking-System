import Image from "next/image";
import GoldLine from "./GoldLine";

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
    gradient: "from-stone-200 via-rose-100/60 to-stone-400",
  },
];

export default function MoodSection() {
  return (
    <section className="bg-[#FAF6EF] px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center font-serif text-3xl text-stone-900 sm:text-5xl">
          What are you in the mood for?
        </h2>

        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((category) => (
            <a
              key={category.name}
              href="#"
              className="group flex flex-col transition-transform duration-500 ease-out hover:-translate-y-1"
            >
              <div className="aspect-[3/4] w-full overflow-hidden rounded-sm bg-stone-200">
                {category.image ? (
                  <Image
                    src={category.image}
                    alt={category.name}
                    width={480}
                    height={640}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div
                    className={`h-full w-full bg-gradient-to-br transition-transform duration-700 ease-out group-hover:scale-[1.03] ${category.gradient}`}
                  />
                )}
              </div>

              <div className="mt-5">
                <GoldLine className="h-3 w-10 origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100" />
                <div className="mt-3 flex items-center gap-2">
                  <span className="font-serif text-lg text-stone-900">
                    {category.name}
                  </span>
                  <span className="translate-x-0 text-stone-500 opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                    →
                  </span>
                </div>
                <p className="mt-1 text-sm text-stone-500">
                  {category.subtitle}
                </p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
