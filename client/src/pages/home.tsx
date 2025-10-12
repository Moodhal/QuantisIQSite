import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Services } from "@/components/Services";
import { Platform } from "@/components/Platform";
import { OurExperience } from "@/components/OurExperience";
import { Insights } from "@/components/Insights";
import { GovernanceFlow } from "@/components/GovernanceFlow";
import { FAQ } from "@/components/FAQ";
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
    
    // Add JSON-LD structured data for FAQ
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Do you provide CSO sign-off?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. We author the safety case, maintain the safety file and CSRMs, run hazard workshops, and provide CSO approval under our clinical governance framework and indemnity."
          }
        },
        {
          "@type": "Question",
          "name": "How do you cover DCB0129 and DCB0160 together?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Supplier evidence (0129) is mapped; deploying-organisation governance (0160) is led with your MDT. Gaps are logged with owners and a review cadence."
          }
        },
        {
          "@type": "Question",
          "name": "What triggers a safety file refresh?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Product updates, scope changes, new integrations, incidents/learning, or the annual review—whichever occurs first."
          }
        },
        {
          "@type": "Question",
          "name": "Are you vendor-agnostic?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. We compare options transparently (Anima, Accurx, Rapid Health, etc.). We accept no referral fees."
          }
        },
        {
          "@type": "Question",
          "name": "How long does a typical PCN engagement take?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Discovery 2–3 weeks; governance build 3–6 weeks; go-live & training 1–2 weeks; then quarterly reviews."
          }
        },
        {
          "@type": "Question",
          "name": "What does the QuantisIQ platform track?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Hazard log, CSRMs, action owners, review dates, audit trails, DTAC/DPIA evidence, inclusion metrics, and access dashboards."
          }
        },
        {
          "@type": "Question",
          "name": "Data security and hosting?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "UK/EU hosting, encryption in transit/at rest, role-based access, backups. DPIA templates and evidence management provided."
          }
        },
        {
          "@type": "Question",
          "name": "How do you handle DTAC and DPIA evidence?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "We prepare and maintain the evidence portfolio, align supplier 0129 artefacts, complete DPIA with mitigations, and manage version control."
          }
        },
        {
          "@type": "Question",
          "name": "Do you work with single practices, PCNs, or Trusts?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "All three. Packages scale from single-site to multi-site PCNs and federations."
          }
        },
        {
          "@type": "Question",
          "name": "Pricing?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Fixed-scope packages with optional retainer for ongoing governance; platform subscription per PCN/site."
          }
        }
      ]
    });
    document.head.appendChild(script);
    
    return () => {
      document.head.removeChild(style);
      document.head.removeChild(script);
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
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
