import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Services } from "@/components/Services";
import { CaseStudies } from "@/components/CaseStudies";
import { Insights } from "@/components/Insights";
import { GovernanceFlow } from "@/components/GovernanceFlow";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

export default function Home() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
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
        <CaseStudies />
        <Insights />
        <GovernanceFlow />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
