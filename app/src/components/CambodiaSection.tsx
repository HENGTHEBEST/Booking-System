import Image from "next/image";

export default function CambodiaSection() {
  return (
    <section className="bg-white py-24 sm:py-32">
      <div className="relative aspect-[21/9] w-full">
        <Image
          src="/editorial/cambodia.webp"
          alt="Phnom Penh at sunset along the riverside"
          fill
          className="object-cover"
        />
      </div>

      <div className="mx-auto mt-14 max-w-2xl px-6 text-center">
        <h2 className="font-serif text-3xl text-stone-900 sm:text-4xl">
          Made for the way Cambodia experiences life.
        </h2>
        <p className="mt-5 text-stone-500">
          From neighborhood favorites to exceptional experiences, BOOKORA
          brings Cambodia&apos;s places, services, and moments together in
          one beautifully simple marketplace.
        </p>
        <p className="mt-8 text-xs uppercase tracking-[0.2em] text-stone-400">
          Phnom Penh · Siem Reap · More coming soon
        </p>
      </div>
    </section>
  );
}
