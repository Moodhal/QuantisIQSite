import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "@/components/MobileMenu";
import { FloatingCTA } from "@/components/FloatingCTA";
import darkLogoPath from "@assets/ChatGPT_Image_Oct_11__2025__12_33_13_AM-removebg-preview_1760221527746.png";
import whiteLogoPath from "@assets/ChatGPT_Image_Oct_12__2025__01_06_02_AM-removebg-preview_1760228568856.png";

interface HeaderProps {
  scrolled: boolean;
}

export function Header({ scrolled }: HeaderProps) {
  const [, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: "About", href: "/#about" },
    { label: "Services", href: "/#services" },
    { label: "Experience", href: "/#our-experience" },
    { label: "Insights", href: "/#insights" },
    { label: "FAQ", href: "/#faq" },
    { label: "Contact", href: "/#contact" },
  ];

  const handleBookConsultation = (e: React.MouseEvent) => {
    e.preventDefault();
    const currentPath = window.location.pathname;
    
    if (currentPath === "/") {
      // Already on home page, just scroll
      const contactSection = document.getElementById("contact");
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
        // Focus on first form input
        setTimeout(() => {
          const nameInput = document.querySelector<HTMLInputElement>('[name="name"]');
          if (nameInput) nameInput.focus();
        }, 500);
      }
    } else {
      // Navigate to home then scroll
      setLocation("/");
      setTimeout(() => {
        const contactSection = document.getElementById("contact");
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: "smooth" });
          setTimeout(() => {
            const nameInput = document.querySelector<HTMLInputElement>('[name="name"]');
            if (nameInput) nameInput.focus();
          }, 500);
        }
      }, 100);
    }
  };

  const handleNavClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    
    if (href.startsWith("/#")) {
      const hash = href.substring(2);
      const currentPath = window.location.pathname;
      
      if (currentPath === "/") {
        // Already on home, just scroll
        const element = document.getElementById(hash);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      } else {
        // Navigate to home first, then scroll
        setLocation("/");
        setTimeout(() => {
          const element = document.getElementById(hash);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }, 100);
      }
    } else {
      setLocation(href);
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
          scrolled
            ? "bg-background/80 backdrop-blur-lg border-b border-border shadow-sm"
            : "bg-transparent"
        }`}
        data-testid="header-main"
      >
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <a
              href="/"
              onClick={(e) => handleNavClick(e, "/")}
              className="flex items-center relative"
              data-testid="link-logo"
            >
              <img
                src={whiteLogoPath}
                alt="QuantisIQ"
                className={`h-12 w-auto transition-opacity duration-200 ${
                  scrolled ? "opacity-0" : "opacity-100"
                }`}
                data-testid="img-logo-white"
              />
              <img
                src={darkLogoPath}
                alt="QuantisIQ"
                className={`h-12 w-auto absolute top-0 left-0 transition-opacity duration-200 ${
                  scrolled ? "opacity-100" : "opacity-0"
                }`}
                data-testid="img-logo-dark"
              />
            </a>

            <nav className="hidden md:flex items-center gap-8" data-testid="header-nav">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className={`relative text-sm font-medium transition-all duration-200 group ${
                    scrolled
                      ? "text-foreground hover:text-primary"
                      : "text-white hover:text-white/80"
                  }`}
                  data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {item.label}
                  <span
                    className={`absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-300 group-hover:w-full ${
                      scrolled
                        ? "bg-gradient-to-r from-primary to-secondary"
                        : "bg-white"
                    }`}
                  />
                </a>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-4">
              <Button
                onClick={handleBookConsultation}
                variant={scrolled ? "default" : "outline"}
                className={`transition-all duration-200 ${
                  scrolled
                    ? "bg-gradient-to-r from-primary to-secondary text-white border-transparent hover:opacity-90"
                    : "bg-transparent text-white border-white hover:bg-white/10"
                }`}
                data-testid="cta-book-header"
              >
                Book Consultation
              </Button>

              <a
                href="/login"
                onClick={(e) => handleNavClick(e, "/login")}
                className={`text-sm font-medium transition-colors duration-200 ${
                  scrolled
                    ? "text-muted-foreground hover:text-foreground"
                    : "text-white/80 hover:text-white"
                }`}
                data-testid="link-login"
              >
                Login
              </a>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className={`md:hidden transition-colors duration-200 ${
                scrolled ? "text-foreground" : "text-white"
              }`}
              onClick={() => setMobileMenuOpen(true)}
              data-testid="mobile-menu-button"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </Button>
          </div>
        </div>
      </header>

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navItems={navItems}
        onBookConsultation={handleBookConsultation}
        onNavClick={handleNavClick}
      />

      <FloatingCTA
        isMenuOpen={mobileMenuOpen}
        onBookConsultation={handleBookConsultation}
      />
    </>
  );
}
