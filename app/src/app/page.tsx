import Navbar from "@/components/Navbar";
import ScrollFrameHero from "@/components/ScrollFrameHero";
import MoodSection from "@/components/MoodSection";
import CuratedSection from "@/components/CuratedSection";
import GoldLineTransition from "@/components/GoldLineTransition";
import HowItWorksSection from "@/components/HowItWorksSection";
import ProductShowcase from "@/components/ProductShowcase";
import CambodiaSection from "@/components/CambodiaSection";
import FeaturedGrid from "@/components/FeaturedGrid";
import TestimonialSection from "@/components/TestimonialSection";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <ScrollFrameHero />
        <MoodSection />
        <CuratedSection />
        <GoldLineTransition />
        <HowItWorksSection />
        <ProductShowcase />
        <CambodiaSection />
        <FeaturedGrid />
        <TestimonialSection />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
