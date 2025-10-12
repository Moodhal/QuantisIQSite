import { useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NavItem {
  label: string;
  href: string;
}

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: NavItem[];
  onBookConsultation: (e: React.MouseEvent) => void;
  onNavClick: (e: React.MouseEvent, href: string) => void;
}

export function MobileMenu({
  isOpen,
  onClose,
  navItems,
  onBookConsultation,
  onNavClick,
}: MobileMenuProps) {
  useEffect(() => {
    if (isOpen) {
      // Lock body scroll
      document.body.style.overflow = "hidden";

      // Handle ESC key
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onClose();
        }
      };
      document.addEventListener("keydown", handleEsc);

      // Focus trap
      const menu = document.querySelector('[data-testid="mobile-menu"]');
      const focusableElements = menu?.querySelectorAll<HTMLElement>(
        'button, a, [tabindex]:not([tabindex="-1"])'
      );

      if (focusableElements && focusableElements.length > 0) {
        focusableElements[0].focus();

        const handleTab = (e: KeyboardEvent) => {
          if (e.key !== "Tab") return;

          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];

          if (e.shiftKey && document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          } else if (!e.shiftKey && document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        };

        document.addEventListener("keydown", handleTab);
        return () => {
          document.removeEventListener("keydown", handleEsc);
          document.removeEventListener("keydown", handleTab);
          document.body.style.overflow = "";
        };
      }

      return () => {
        document.removeEventListener("keydown", handleEsc);
        document.body.style.overflow = "";
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [isOpen, onClose]);

  const handleMobileNavClick = (e: React.MouseEvent, href: string) => {
    onNavClick(e, href);
    onClose();
  };

  const handleMobileBookConsultation = (e: React.MouseEvent) => {
    onBookConsultation(e);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-250"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Menu Panel */}
      <div
        className="fixed inset-y-0 right-0 w-full max-w-sm bg-background z-50 shadow-2xl transform transition-transform duration-250"
        data-testid="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">Menu</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              aria-label="Close menu"
              data-testid="button-close-menu"
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto p-6">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleMobileNavClick(e, item.href)}
                    className="block py-3 px-4 text-base font-medium text-foreground hover:bg-accent hover:text-accent-foreground rounded-lg transition-colors duration-200"
                    data-testid={`mobile-link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/login"
                  onClick={(e) => handleMobileNavClick(e, "/login")}
                  className="block py-3 px-4 text-base font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-lg transition-colors duration-200"
                  data-testid="mobile-link-login"
                >
                  Login
                </a>
              </li>
            </ul>
          </nav>

          {/* CTA Button */}
          <div className="p-6 border-t border-border">
            <Button
              onClick={handleMobileBookConsultation}
              className="w-full bg-gradient-to-r from-primary to-secondary text-white"
              size="lg"
              data-testid="mobile-cta-book"
            >
              Book Consultation
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
