import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import SEOHelmet from "@/components/SEOHelmet";
import HeroSection from "@/components/HeroSection";
import TrustBar from "@/components/TrustBar";
import MapSection from "@/components/MapSection";
import DestinationsSection from "@/components/DestinationsSection";
import PackagesSection from "@/components/PackagesSection";
import GroupTravelSection from "@/components/GroupTravelSection";
import WhyChooseUs from "@/components/WhyChooseUs";
import ExperiencesSection from "@/components/ExperiencesSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import AwardsSection from "@/components/AwardsSection";
import GallerySection from "@/components/GallerySection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import FloatingCTA from "@/components/FloatingCTA";
import RecommendationsSection from "@/components/RecommendationsSection";
import FiestaServicesSection from "@/components/FiestaServicesSection";
import IslandDiscovery from "@/components/IslandDiscovery";
import ChatWidget from "@/components/ChatWidget";

const Index = () => {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEOHelmet
        title="Andaman Island Tours & Holiday Packages | Andaman Fiesta"
        description="Book Andaman tours with Andaman Fiesta. Handpicked packages for honeymoons, water sports, diving & adventure. Direct bookings, instant confirmation."
        path="/"
        breadcrumbs={[{ name: "Home", path: "/" }]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Andaman Fiesta",
          url: "https://andaman-fiesta.lovable.app",
          potentialAction: {
            "@type": "SearchAction",
            target: "https://andaman-fiesta.lovable.app/?q={search_term_string}",
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <Navbar darkMode={darkMode} toggleDark={() => setDarkMode((d) => !d)} />
      <HeroSection />
      <TrustBar />
      <MapSection />
      <DestinationsSection />
      <PackagesSection />
      <RecommendationsSection />
      <FiestaServicesSection />
      <IslandDiscovery />
      <GroupTravelSection />
      <WhyChooseUs />
      <ExperiencesSection />
      <TestimonialsSection />
      <AwardsSection />
      <GallerySection />
      <CTASection />
      <Footer />
      <FloatingCTA />
      <ChatWidget />
    </div>
  );
};

export default Index;
