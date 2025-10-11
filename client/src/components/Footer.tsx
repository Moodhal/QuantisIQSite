import logoPath from "@assets/ChatGPT_Image_Oct_11__2025__12_33_13_AM-removebg-preview_1760221527746.png";
import { Linkedin, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="py-12 bg-background border-t border-border" data-testid="footer-main">
      <div className="max-w-[1100px] mx-auto px-6">
        <div className="h-1 w-full bg-gradient-to-r from-primary via-secondary to-primary mb-12 rounded-full" />

        <div className="flex flex-col items-center gap-6">
          <img
            src={logoPath}
            alt="QuantisIQ"
            className="h-12 w-auto"
            data-testid="img-footer-logo"
          />

          <div className="flex items-center gap-4">
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg hover-elevate active-elevate-2 transition-colors text-muted-foreground hover:text-primary"
              data-testid="link-linkedin"
              aria-label="LinkedIn"
            >
              <Linkedin className="w-5 h-5" />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg hover-elevate active-elevate-2 transition-colors text-muted-foreground hover:text-primary"
              data-testid="link-twitter"
              aria-label="Twitter"
            >
              <Twitter className="w-5 h-5" />
            </a>
          </div>

          <p className="text-sm text-muted-foreground" data-testid="text-copyright">
            © QuantisIQ 2025. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
