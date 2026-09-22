import Image from "next/image";

const ITEMS = [
  {
    image: "/categories/grooming.webp",
    name: "Atelier Noir Grooming Lounge",
    location: "Phnom Penh",
    offset: false,
  },
  {
    image: "/categories/wellness.webp",
    name: "The Quiet House Spa",
    location: "Siem Reap",
    offset: true,
  },
  {
    image: "/categories/stay.webp",
    name: "Baray Boutique Stay",
    location: "Siem Reap",
    offset: false,
  },
  {
    image: "/categories/dining.webp",
    name: "Maison Doré",
    location: "Phnom Penh",
    offset: true,
  },
];

export default function FeaturedGrid() {
  return (
    <section className="bg-white px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-serif text-3xl text-stone-900 sm:text-5xl">
          Places worth discovering
        </h2>

        <div className="mt-16 grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2">
          {ITEMS.map((item) => (
            <a
              key={item.name}
              href="#"
              className={`group block ${item.offset ? "sm:mt-16" : ""}`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-stone-200">
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-4 text-xs uppercase tracking-wide text-stone-400">
                {item.location}
              </p>
              <h3 className="mt-1 font-serif text-xl text-stone-900">
                {item.name}
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
