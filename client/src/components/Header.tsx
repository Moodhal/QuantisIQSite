import { Button } from "@/components/ui/button";
import darkLogoPath from "@assets/ChatGPT_Image_Oct_11__2025__12_33_13_AM-removebg-preview_1760221527746.png";
import whiteLogoPath from "@assets/ChatGPT_Image_Oct_12__2025__01_06_02_AM-removebg-preview_1760228568856.png";

interface HeaderProps {
  scrolled: boolean;
}

export function Header({ scrolled }: HeaderProps) {
  const navItems = [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Our Experience", href: "#our-experience" },
    { label: "Insights", href: "#insights" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
  ];

  return (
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
          <a href="#" className="flex items-center relative" data-testid="link-logo">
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

          <nav className="hidden md:flex items-center gap-8" data-testid="nav-main">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`relative text-sm font-medium transition-all duration-200 group ${
                  scrolled 
                    ? "text-foreground hover:text-primary" 
                    : "text-white hover:text-white/80"
                }`}
                data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {item.label}
                <span className={`absolute bottom-0 left-0 w-0 h-0.5 transition-all duration-300 group-hover:w-full ${
                  scrolled 
                    ? "bg-gradient-to-r from-primary to-secondary" 
                    : "bg-white"
                }`} />
              </a>
            ))}
          </nav>

          <Button
            asChild
            variant={scrolled ? "default" : "outline"}
            className={`hidden md:inline-flex transition-all duration-200 ${
              scrolled 
                ? "bg-gradient-to-r from-primary to-secondary text-white border-transparent hover:opacity-90" 
                : "bg-transparent text-white border-white hover:bg-white/10"
            }`}
          >
            <a href="#contact" data-testid="button-book-consultation">Book Consultation</a>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className={`md:hidden transition-colors duration-200 ${
              scrolled ? "text-foreground" : "text-white"
            }`}
            data-testid="button-mobile-menu"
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
  );
}
