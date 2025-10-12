import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Services } from "@/components/Services";
import { Platform } from "@/components/Platform";
import { OurExperience } from "@/components/OurExperience";
import { Insights } from "@/components/Insights";
import { GovernanceFlow } from "@/components/GovernanceFlow";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export default function Home() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      
      // Trigger background early to prevent header text from overlaying hero text
      // This ensures the dark header text always has a solid background
      setScrolled(scrollPosition > 50);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    
    // Initial check with a small delay to ensure DOM is ready
    const timer = setTimeout(handleScroll, 0);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      html {
        scroll-behavior: smooth;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header scrolled={scrolled} />
      <main>
        <Hero />
        <About />
        <Services />
        <Platform />
        <OurExperience />
        <Insights />
        <GovernanceFlow />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
