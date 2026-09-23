import Reveal from "./Reveal";
import { TestimonialsColumn, type Testimonial } from "./TestimonialsColumn";

const TESTIMONIALS: Testimonial[] = [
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
  {
    quote:
      "My spa appointments used to take a dozen messages back and forth. Now it's three taps and done.",
    name: "Chenda P.",
    location: "Siem Reap",
  },
  {
    quote:
      "I booked a portrait session with a photographer I'd never heard of before, purely from the gallery. Best decision this year.",
    name: "Vuthy R.",
    location: "Phnom Penh",
  },
  {
    quote:
      "As someone who books constantly for work meetings, having deposits and confirmations handled automatically is a relief.",
    name: "Sreymom T.",
    location: "Siem Reap",
  },
  {
    quote:
      "The reminders alone have saved me from missing two appointments already. Small thing, huge difference.",
    name: "Pisach N.",
    location: "Battambang",
  },
  {
    quote:
      "Every business on here actually feels curated, not just listed. It changed how I discover new places.",
    name: "Sokunthea V.",
    location: "Phnom Penh",
  },
  {
    quote:
      "Rescheduling used to be the worst part of booking anything. Here it takes ten seconds.",
    name: "Ratanak H.",
    location: "Phnom Penh",
  },
];

const firstColumn = TESTIMONIALS.slice(0, 3);
const secondColumn = TESTIMONIALS.slice(3, 6);
const thirdColumn = TESTIMONIALS.slice(6, 9);

export default function TestimonialSection() {
  return (
    <section className="bg-[#FAF6EF] px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto flex max-w-xl flex-col items-center text-center">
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

        <Reveal delay={200}>
          <div className="mt-14 flex max-h-[740px] justify-center gap-6 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)]">
            <TestimonialsColumn testimonials={firstColumn} duration={19} />
            <TestimonialsColumn
              testimonials={secondColumn}
              duration={23}
              className="hidden sm:block"
            />
            <TestimonialsColumn
              testimonials={thirdColumn}
              duration={17}
              className="hidden lg:block"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
