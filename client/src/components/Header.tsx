import { Button } from "@/components/ui/button";
import logoPath from "@assets/ChatGPT_Image_Oct_11__2025__12_33_13_AM-removebg-preview_1760221527746.png";

interface HeaderProps {
  scrolled: boolean;
}

export function Header({ scrolled }: HeaderProps) {
  const navItems = [
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Case Studies", href: "#case-studies" },
    { label: "Insights", href: "#insights" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/90 backdrop-blur-lg border-b border-border shadow-sm"
          : "bg-transparent"
      }`}
      data-testid="header-main"
    >
      <div className="max-w-[1400px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <a href="#" className="flex items-center" data-testid="link-logo">
            <img
              src={logoPath}
              alt="QuantisIQ"
              className="h-12 w-auto transition-opacity duration-300"
              data-testid="img-logo"
            />
          </a>

          <nav className="hidden md:flex items-center gap-8" data-testid="nav-main">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={`relative text-[13px] font-semibold tracking-wide transition-all duration-300 group ${
                  scrolled 
                    ? "text-foreground hover:text-primary" 
                    : "text-white hover:text-white/80"
                }`}
                data-testid={`link-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                {item.label}
                <span className={`absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-secondary transition-all duration-300 group-hover:w-full ${
                  !scrolled ? "opacity-80" : "opacity-100"
                }`} />
              </a>
            ))}
          </nav>

          <Button
            asChild
            variant="default"
            className={`hidden md:inline-flex bg-gradient-to-r from-primary to-secondary text-white border border-transparent transition-all duration-300 ${
              scrolled ? "hover:border-primary/30" : ""
            }`}
          >
            <a href="#contact" data-testid="button-book-consultation">Book Consultation</a>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className={`md:hidden transition-colors duration-300 ${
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
