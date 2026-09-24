import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import FullStorySection from "@/components/FullStorySection";
import MoodSection from "@/components/MoodSection";
import CuratedSection from "@/components/CuratedSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import CambodiaSection from "@/components/CambodiaSection";
import TestimonialSection from "@/components/TestimonialSection";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar overHero />
      <main>
        <HeroSection />
        <FullStorySection />
        <MoodSection />
        <CuratedSection />
        <HowItWorksSection />
        <CambodiaSection />
        <TestimonialSection />
        <FinalCTA />
        <Footer />
      </main>
    </>
  );
}
