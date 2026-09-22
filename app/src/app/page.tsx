import ScrollFrameHero from "@/components/ScrollFrameHero";
import MoodSection from "@/components/MoodSection";
import CuratedSection from "@/components/CuratedSection";

export default function Home() {
  return (
    <main>
      <ScrollFrameHero />
      <MoodSection />
      <CuratedSection />

      {/* Remaining landing page sections go here */}
    </main>
  );
}
