import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export default function PlatformPage() {
  const [scrolled, setScrolled] = useState(true); // Always scrolled on standalone pages

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Header scrolled={scrolled} />
      <div className="pt-20 min-h-[calc(100vh-200px)] bg-gradient-to-br from-background via-secondary/5 to-secondary/10 flex items-center justify-center px-6">
        <div className="max-w-[800px] mx-auto text-center">
          <div className="mb-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Platform Features Coming Soon
            </h1>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              We're building a comprehensive platform page to showcase all the powerful features of QuantisIQ. 
              From live dashboards to governance automation, discover how our platform transforms digital health management.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-gradient-to-r from-primary to-secondary text-white border-transparent hover:opacity-90"
            >
              <a href="/#platform" data-testid="button-view-platform-section">
                View Platform Overview
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
            >
              <a href="/" data-testid="button-back-home">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </a>
            </Button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
