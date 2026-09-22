import Image from "next/image";

const LISTINGS = [
  {
    image: "/categories/grooming.webp",
    name: "Atelier Noir Grooming Lounge",
    category: "Grooming",
    location: "Phnom Penh",
    service: "Signature Haircut & Rinse",
    duration: "45 min",
    price: "$55",
  },
  {
    image: "/categories/dining.webp",
    name: "Maison Doré",
    category: "Dining",
    location: "Phnom Penh",
    service: "Contemporary Tasting Menu",
    duration: "2 hr",
    price: "$85",
  },
  {
    image: "/categories/wellness.webp",
    name: "The Quiet House Spa",
    category: "Wellness",
    location: "Siem Reap",
    service: "Signature Massage & Soak",
    duration: "90 min",
    price: "$70",
  },
  {
    image: "/categories/stay.webp",
    name: "Baray Boutique Stay",
    category: "Stay",
    location: "Siem Reap",
    service: "Garden Suite, One Night",
    duration: "1 night",
    price: "$120",
  },
];

export default function CuratedSection() {
  return (
    <section className="bg-white px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-serif text-3xl text-stone-900 sm:text-5xl">
          Curated for your next moment.
        </h2>
        <p className="mt-4 max-w-md text-stone-500">
          Discover places and experiences selected to make every booking feel
          effortless.
        </p>
      </div>

      <div className="mt-14 flex gap-6 overflow-x-auto px-6 pb-4 [scrollbar-width:none] sm:mt-16 sm:px-[max(1.5rem,calc((100vw-72rem)/2))] [&::-webkit-scrollbar]:hidden">
        {LISTINGS.map((listing) => (
          <a
            key={listing.name}
            href="#"
            className="group w-[300px] flex-shrink-0 sm:w-[340px]"
          >
            <div className="aspect-[4/5] w-full overflow-hidden rounded-sm bg-stone-200">
              <Image
                src={listing.image}
                alt={listing.name}
                width={480}
                height={600}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="mt-5">
              <p className="text-xs uppercase tracking-wide text-stone-400">
                {listing.category} · {listing.location}
              </p>
              <h3 className="mt-2 font-serif text-xl text-stone-900">
                {listing.name}
              </h3>

              <div className="mt-4 border-t border-stone-200 pt-4">
                <p className="text-sm text-stone-700">{listing.service}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm text-stone-500">
                    {listing.duration} · {listing.price}
                  </span>
                  <span className="text-sm text-stone-900 underline-offset-4 group-hover:underline">
                    Book →
                  </span>
                </div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
