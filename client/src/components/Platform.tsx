import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const platformHighlights = [
  "Live dashboards for safety, access, and patient engagement.",
  "Automated reminders for safety file reviews and governance deadlines.",
  "Role-based user access for GPs, pharmacists, CSOs, and admin teams.",
  "Auto-tracked hazard log and CSRM updates with version history.",
  "Governance timeline view showing each product's stage from workshop to sign-off.",
  "Integration-ready with EMIS, Accurx, Anima, and other NHS digital tools.",
  "Audit and documentation repository with export to PDF/Excel.",
  "AI Governance module (coming soon) to manage and sign off AI-driven tools.",
  "Digital inclusion metrics: NHS App uptake, PPG engagement, accessibility flags.",
];

export function Platform() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section
      id="platform"
      ref={ref}
      className="py-24 md:py-32 bg-gradient-to-br from-background via-secondary/5 to-secondary/10"
      data-testid="section-platform"
    >
      <div className="max-w-[1100px] mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Dashboard Placeholder */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="order-1 lg:order-1"
          >
            <div className="relative" data-testid="platform-dashboard-preview">
              {/* Animated glow effect */}
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-secondary/20 to-primary/20 rounded-3xl blur-2xl opacity-50 animate-pulse" />
              
              {/* Dashboard mockup */}
              <div className="relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 rounded-2xl shadow-2xl p-6 border border-gray-200 dark:border-gray-700">
                {/* Dashboard header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-secondary" />
                    <div>
                      <div className="h-3 w-24 bg-gradient-to-r from-gray-300 to-gray-200 dark:from-gray-600 dark:to-gray-700 rounded" />
                      <div className="h-2 w-16 bg-gray-200 dark:bg-gray-700 rounded mt-1.5" />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                  </div>
                </div>

                {/* Dashboard grid */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {/* Card 1 */}
                  <div className="col-span-2 bg-gradient-to-br from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-xl p-4">
                    <div className="h-2 w-20 bg-primary/40 rounded mb-3" />
                    <div className="h-8 w-full bg-gradient-to-r from-primary/30 to-secondary/30 rounded-lg mb-2" />
                    <div className="h-1.5 w-3/4 bg-primary/20 rounded" />
                  </div>
                  
                  {/* Card 2 */}
                  <div className="bg-gradient-to-br from-secondary/10 to-primary/10 dark:from-secondary/20 dark:to-primary/20 rounded-xl p-4">
                    <div className="h-2 w-12 bg-secondary/40 rounded mb-3" />
                    <div className="h-6 w-full bg-secondary/30 rounded-lg mb-2" />
                    <div className="h-1.5 w-2/3 bg-secondary/20 rounded" />
                  </div>
                </div>

                {/* Chart area */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                  <div className="flex items-end justify-between h-24 gap-2">
                    <div className="w-full bg-gradient-to-t from-primary to-primary/40 rounded-t" style={{ height: '60%' }} />
                    <div className="w-full bg-gradient-to-t from-secondary to-secondary/40 rounded-t" style={{ height: '85%' }} />
                    <div className="w-full bg-gradient-to-t from-primary to-primary/40 rounded-t" style={{ height: '45%' }} />
                    <div className="w-full bg-gradient-to-t from-secondary to-secondary/40 rounded-t" style={{ height: '70%' }} />
                    <div className="w-full bg-gradient-to-t from-primary to-primary/40 rounded-t" style={{ height: '55%' }} />
                    <div className="w-full bg-gradient-to-t from-secondary to-secondary/40 rounded-t" style={{ height: '90%' }} />
                  </div>
                </div>

                {/* Label */}
                <div className="mt-4 text-center">
                  <p className="text-xs text-muted-foreground italic">
                    QuantisIQ Platform — Dashboard Preview (Placeholder)
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="order-2 lg:order-2"
          >
            <h2
              className="text-4xl md:text-5xl font-bold text-foreground mb-6"
              data-testid="text-platform-headline"
            >
              Your Practice Intelligence Platform
            </h2>
            
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed" data-testid="text-platform-description">
              QuantisIQ unites governance, insight, and transformation in one secure platform. From DCB0160 safety files to live performance dashboards, everything you need to manage digital change safely is connected and measurable.
            </p>

            {/* Feature list */}
            <ul className="space-y-3 mb-8" data-testid="list-platform-highlights">
              {platformHighlights.map((highlight, index) => (
                <motion.li
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.05 }}
                  className="flex items-start gap-3"
                  data-testid={`platform-highlight-${index}`}
                >
                  <div className="mt-0.5 p-1 rounded-full bg-gradient-to-br from-primary/20 to-secondary/20">
                    <Check className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm text-foreground/80">{highlight}</span>
                </motion.li>
              ))}
            </ul>

            {/* CTA Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.7 }}
            >
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-primary to-secondary text-white border-transparent hover:opacity-90"
              >
                <a href="/platform" data-testid="button-explore-platform">
                  Explore Platform Features
                </a>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
