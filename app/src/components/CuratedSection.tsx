import Image from "next/image";
import Reveal from "./Reveal";

const LISTINGS = [
  {
    image: "/categories/grooming.webp",
    name: "Atelier Noir",
    category: "Grooming",
    location: "Phnom Penh",
    rating: "4.9",
    reviews: "120+",
    fromPrice: "$35",
  },
  {
    image: "/categories/dining.webp",
    name: "Kroya",
    category: "Dining",
    location: "Phnom Penh",
    rating: "4.8",
    reviews: "320+",
    fromPrice: "$25",
  },
  {
    image: "/categories/wellness.webp",
    name: "Sâni Wellness",
    category: "Wellness",
    location: "Phnom Penh",
    rating: "4.9",
    reviews: "200+",
    fromPrice: "$45",
  },
  {
    image: "/categories/stay.webp",
    name: "The Frangipani Hotel",
    category: "Stay",
    location: "Phnom Penh",
    rating: "4.8",
    reviews: "310+",
    fromPrice: "$80",
  },
];

export default function CuratedSection() {
  return (
    <section className="bg-white px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-end justify-between">
          <div>
            <Reveal>
              <p className="text-xs uppercase tracking-[0.3em] text-stone-400">
                Curated for you
              </p>
            </Reveal>
            <Reveal delay={120}>
              <h2 className="mt-4 font-serif text-3xl text-stone-900 sm:text-5xl">
                Handpicked experiences
              </h2>
            </Reveal>
            <Reveal delay={240}>
              <p className="mt-4 max-w-md text-stone-500">
                Discover places and services loved by our community.
              </p>
            </Reveal>
          </div>
          <a
            href="#"
            className="hidden shrink-0 items-center gap-1 text-sm text-stone-600 transition-colors hover:text-stone-900 sm:flex"
          >
            View all <span>→</span>
          </a>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {LISTINGS.map((listing, i) => (
            <Reveal key={listing.name} delay={i * 100}>
              <a href="#" className="group block">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-stone-200">
                  <Image
                    src={listing.image}
                    alt={listing.name}
                    fill
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-stone-700">
                    ♡
                  </span>
                </div>

                <div className="mt-4">
                  <h3 className="font-serif text-lg text-stone-900">
                    {listing.name}
                  </h3>
                  <p className="mt-1 text-sm text-stone-500">
                    {listing.category} · {listing.location}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-stone-600">
                      ★ {listing.rating} ({listing.reviews})
                    </span>
                    <span className="text-stone-900">
                      From {listing.fromPrice}
                    </span>
                  </div>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
