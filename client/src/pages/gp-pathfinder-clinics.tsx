import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CheckCircle2, ArrowLeft } from "lucide-react";

export default function GPPathfinderClinics() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const { ref: summaryRef, inView: summaryInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const { ref: challengeRef, inView: challengeInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const { ref: approachRef, inView: approachInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const { ref: resultsRef, inView: resultsInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const { ref: ctaRef, inView: ctaInView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const approachItems = [
    "Facilitated hazard identification workshops within MDTs.",
    "Developed unified Clinical Safety Files and CSRMs for each tool.",
    "Conducted DCB0129/0160 compliance mapping.",
    "Designed SOPs and CSO review workflows.",
    "Built a prototype QuantisIQ dashboard to track governance actions.",
  ];

  const resultsItems = [
    "100% DCB0160 compliance achieved.",
    "Automated governance reminders introduced.",
    "40% reduction in time to sign-off.",
    "Standardised documentation across all sites.",
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header scrolled={scrolled} />
      {/* Hero Section */}
      <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 bg-gradient-to-br from-primary via-secondary to-primary overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative max-w-[1100px] mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Button
              asChild
              variant="ghost"
              className="mb-8 text-white/90 hover:text-white hover:bg-white/10"
              data-testid="button-back-to-home"
            >
              <a href="/#our-experience">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Our Experience
              </a>
            </Button>
            <h1
              className="text-4xl md:text-6xl font-bold text-white mb-6"
              data-testid="text-hero-title"
            >
              GP Pathfinder Clinics — Safer Digital Transformation
            </h1>
            <p
              className="text-xl md:text-2xl text-white/90 max-w-3xl"
              data-testid="text-hero-subtitle"
            >
              Clinical governance refresh, DCB0160 compliance, and scalable digital review model
            </p>
          </motion.div>
        </div>
      </section>

      {/* Summary Panel */}
      <section ref={summaryRef} className="py-12 md:py-16 bg-gradient-to-br from-background to-secondary/5">
        <div className="max-w-[1100px] mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={summaryInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <Card className="border-2 border-primary/20" data-testid="card-summary-panel">
              <CardContent className="pt-6">
                <div className="grid md:grid-cols-4 gap-6">
                  <div data-testid="summary-sector">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">SECTOR</h3>
                    <p className="text-lg font-medium text-foreground">Primary Care / NHS</p>
                  </div>
                  <div data-testid="summary-location">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">LOCATION</h3>
                    <p className="text-lg font-medium text-foreground">North West London</p>
                  </div>
                  <div data-testid="summary-timeline">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">TIMELINE</h3>
                    <p className="text-lg font-medium text-foreground">2024–2025</p>
                  </div>
                  <div data-testid="summary-scope">
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">SCOPE</h3>
                    <p className="text-lg font-medium text-foreground">6 multi-site GP practices</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* The Challenge */}
      <section ref={challengeRef} className="py-16 md:py-24 bg-background">
        <div className="max-w-[1100px] mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={challengeInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-foreground mb-6"
              data-testid="text-challenge-heading"
            >
              The Challenge
            </h2>
            <p
              className="text-lg text-muted-foreground leading-relaxed max-w-4xl"
              data-testid="text-challenge-description"
            >
              Practices needed a governance refresh to safely scale digital reviews, integrate AI tools, and align with DCB0160 and DTAC standards.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Our Approach */}
      <section ref={approachRef} className="py-16 md:py-24 bg-gradient-to-br from-background to-secondary/5">
        <div className="max-w-[1100px] mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={approachInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-foreground mb-8"
              data-testid="text-approach-heading"
            >
              Our Approach
            </h2>
            <div className="space-y-4" data-testid="list-approach-items">
              {approachItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={approachInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="flex items-start gap-3"
                  data-testid={`approach-item-${index}`}
                >
                  <CheckCircle2 className="w-6 h-6 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-lg text-muted-foreground">{item}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* The Results */}
      <section ref={resultsRef} className="py-16 md:py-24 bg-background">
        <div className="max-w-[1100px] mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={resultsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-foreground mb-8"
              data-testid="text-results-heading"
            >
              The Results
            </h2>
            <div className="space-y-4" data-testid="list-results-items">
              {resultsItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={resultsInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="flex items-start gap-3"
                  data-testid={`result-item-${index}`}
                >
                  <CheckCircle2 className="w-6 h-6 text-secondary flex-shrink-0 mt-0.5" />
                  <p className="text-lg text-muted-foreground">{item}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Visual Placeholder */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-background to-secondary/5">
        <div className="max-w-[1100px] mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={resultsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <Card className="overflow-hidden" data-testid="card-dashboard-preview">
              <div className="aspect-video bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/5 flex items-center justify-center p-12">
                <div className="text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <p className="text-muted-foreground font-medium">
                    QuantisIQ Dashboard Prototype — Governance Tracking View
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* CTA Footer */}
      <section ref={ctaRef} className="py-20 md:py-28 bg-gradient-to-br from-primary via-secondary to-primary">
        <div className="max-w-[1100px] mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={ctaInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <h2
              className="text-3xl md:text-4xl font-bold text-white mb-6"
              data-testid="text-cta-heading"
            >
              Learn how QuantisIQ can support your practice transformation.
            </h2>
            <Button
              asChild
              size="lg"
              className="bg-white text-primary hover:bg-white/90"
              data-testid="button-book-consultation"
            >
              <a href="/#contact">
                Book a Consultation
              </a>
            </Button>
          </motion.div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
