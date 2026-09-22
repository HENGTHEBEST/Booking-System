import Image from "next/image";

const DATES = [
  { label: "Thu", day: "24" },
  { label: "Fri", day: "25" },
  { label: "Sat", day: "26" },
];

const TIMES = ["4:00 PM", "5:30 PM", "7:30 PM"];

export default function ProductShowcase() {
  return (
    <section className="bg-[#FAF6EF] px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="font-serif text-3xl text-stone-900 sm:text-5xl">
          Beautiful experiences. Simple booking.
        </h2>
      </div>

      <div className="mx-auto mt-16 max-w-md overflow-hidden rounded-lg bg-white shadow-[0_30px_60px_-15px_rgba(41,32,20,0.18)]">
        <div className="relative h-40 w-full">
          <Image
            src="/categories/grooming.webp"
            alt="Atelier Noir Grooming Lounge"
            fill
            className="object-cover"
          />
        </div>

        <div className="p-8">
          <p className="text-xs uppercase tracking-wide text-stone-400">
            Grooming · Phnom Penh
          </p>
          <h3 className="mt-2 font-serif text-2xl text-stone-900">
            Atelier Noir Grooming Lounge
          </h3>

          <div className="mt-6 flex items-center justify-between border-t border-stone-100 pt-6">
            <span className="text-sm text-stone-700">
              Signature Haircut &amp; Rinse
            </span>
            <span className="text-sm text-stone-500">45 min · $55</span>
          </div>

          <div className="mt-6">
            <p className="text-xs uppercase tracking-wide text-stone-400">
              Select date
            </p>
            <div className="mt-3 flex gap-2">
              {DATES.map((date, i) => (
                <div
                  key={date.day}
                  className={`flex-1 rounded-md border py-2 text-center text-sm ${
                    i === 1
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 text-stone-600"
                  }`}
                >
                  <div className="text-[10px] uppercase tracking-wide opacity-70">
                    {date.label}
                  </div>
                  <div className="mt-0.5">{date.day}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="text-xs uppercase tracking-wide text-stone-400">
              Select time
            </p>
            <div className="mt-3 flex gap-2">
              {TIMES.map((time, i) => (
                <div
                  key={time}
                  className={`flex-1 rounded-md border py-2 text-center text-sm ${
                    i === 1
                      ? "border-stone-900 bg-stone-900 text-white"
                      : "border-stone-200 text-stone-600"
                  }`}
                >
                  {time}
                </div>
              ))}
            </div>
          </div>

          <button className="mt-8 w-full rounded-md bg-stone-900 py-3 text-sm font-medium text-white transition-colors hover:bg-stone-800">
            Book →
          </button>
        </div>
      </div>
    </section>
  );
}
