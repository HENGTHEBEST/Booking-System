import ScrollFrameHero from "@/components/ScrollFrameHero";

export default function Home() {
  return (
    <main>
      <ScrollFrameHero />

      {/* Remaining landing page sections go here */}
      <section className="flex min-h-screen items-center justify-center bg-white text-black">
        <p className="text-sm text-black/50">More sections coming soon.</p>
      </section>
    </main>
  );
}
