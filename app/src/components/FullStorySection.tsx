import ScrollScrubVideo from "./ScrollScrubVideo";
import Reveal from "./Reveal";

export default function FullStorySection() {
  return (
    <section id="the-full-story">
      <div className="flex min-h-[50vh] flex-col items-center justify-center bg-[#FAF6EF] px-6 text-center">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.3em] text-stone-400">
            The Golden Journey
          </p>
        </Reveal>
        <Reveal delay={150}>
          <h2 className="mt-4 font-serif text-3xl text-stone-900 sm:text-5xl">
            The Full Story
          </h2>
        </Reveal>
      </div>
      <ScrollScrubVideo />
    </section>
  );
}
