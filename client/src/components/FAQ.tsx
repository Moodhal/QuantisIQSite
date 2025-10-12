import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useState, useEffect } from "react";
import { ChevronDown, Search } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const faqItems: FAQItem[] = [
  {
    id: "faq-cso-signoff",
    question: "Do you provide CSO sign-off?",
    answer: "Yes. We author the safety case, maintain the safety file and CSRMs, run hazard workshops, and provide CSO approval under our clinical governance framework and indemnity.",
  },
  {
    id: "faq-dcb0160",
    question: "How do you cover DCB0129 and DCB0160 together?",
    answer: "Supplier evidence (0129) is mapped; deploying-organisation governance (0160) is led with your MDT. Gaps are logged with owners and a review cadence.",
  },
  {
    id: "faq-refresh",
    question: "What triggers a safety file refresh?",
    answer: "Product updates, scope changes, new integrations, incidents/learning, or the annual review—whichever occurs first.",
  },
  {
    id: "faq-vendor",
    question: "Are you vendor-agnostic?",
    answer: "Yes. We compare options transparently (Anima, Accurx, Rapid Health, etc.). We accept no referral fees.",
  },
  {
    id: "faq-timeline",
    question: "How long does a typical PCN engagement take?",
    answer: "Discovery 2–3 weeks; governance build 3–6 weeks; go-live & training 1–2 weeks; then quarterly reviews.",
  },
  {
    id: "faq-platform",
    question: "What does the QuantisIQ platform track?",
    answer: "Hazard log, CSRMs, action owners, review dates, audit trails, DTAC/DPIA evidence, inclusion metrics, and access dashboards.",
  },
  {
    id: "faq-security",
    question: "Data security and hosting?",
    answer: "UK/EU hosting, encryption in transit/at rest, role-based access, backups. DPIA templates and evidence management provided.",
  },
  {
    id: "faq-dtac",
    question: "How do you handle DTAC and DPIA evidence?",
    answer: "We prepare and maintain the evidence portfolio, align supplier 0129 artefacts, complete DPIA with mitigations, and manage version control.",
  },
  {
    id: "faq-scope",
    question: "Do you work with single practices, PCNs, or Trusts?",
    answer: "All three. Packages scale from single-site to multi-site PCNs and federations.",
  },
  {
    id: "faq-pricing",
    question: "Pricing?",
    answer: "Fixed-scope packages with optional retainer for ongoing governance; platform subscription per PCN/site.",
  },
];

export function FAQ() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [openItems, setOpenItems] = useState<string[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Handle deep-linking from hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash && hash.startsWith("faq-")) {
        const item = faqItems.find((faq) => faq.id === hash);
        if (item) {
          setTimeout(() => {
            setOpenItems([item.id]);
            const element = document.getElementById(hash);
            if (element) {
              element.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          }, 500);
        }
      }
    };

    // Handle initial hash
    handleHashChange();

    // Listen for hash changes
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  // Filter FAQ items based on search query
  const filteredItems = faqItems.filter(
    (item) =>
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContactClick = () => {
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="faq"
      ref={ref}
      className="py-24 md:py-32 bg-background"
      data-testid="section-faq"
    >
      <div className="max-w-[1100px] mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2
            className="text-4xl md:text-5xl font-bold text-foreground mb-4"
            data-testid="text-faq-heading"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Quick answers for NHS teams evaluating QuantisIQ.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-8"
        >
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search questions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 border-border bg-card"
              data-testid="input-faq-search"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {isMobile ? (
            <Accordion
              type="multiple"
              value={openItems}
              onValueChange={(value: string[]) => setOpenItems(value)}
              className="space-y-4"
            >
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.05 }}
                >
                  <AccordionItem
                    value={item.id}
                    id={item.id}
                    className="border border-border rounded-xl bg-card overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                    data-testid={`accordion-item-${item.id}`}
                  >
                    <AccordionTrigger
                      className="px-6 py-4 text-left hover:no-underline group"
                      data-testid={`button-${item.id}`}
                    >
                      <div className="flex items-start justify-between w-full gap-4">
                        <span className="text-lg font-semibold text-foreground dark:text-foreground group-hover:text-primary transition-colors duration-200">
                          {item.question}
                        </span>
                        <ChevronDown className="w-5 h-5 text-primary shrink-0 transition-transform duration-250" />
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-4 pt-0">
                      <div className="pt-4 border-t border-border relative">
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-primary to-secondary" />
                        <p className="text-muted-foreground dark:text-muted-foreground leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
          ) : (
            <Accordion
              type="single"
              collapsible
              value={openItems[0] || ""}
              onValueChange={(value: string) => setOpenItems(value ? [value] : [])}
              className="space-y-4"
            >
              {filteredItems.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.05 }}
                >
                  <AccordionItem
                    value={item.id}
                    id={item.id}
                    className="border border-border rounded-xl bg-card overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                    data-testid={`accordion-item-${item.id}`}
                  >
                    <AccordionTrigger
                      className="px-6 py-4 text-left hover:no-underline group"
                      data-testid={`button-${item.id}`}
                    >
                      <div className="flex items-start justify-between w-full gap-4">
                        <span className="text-lg font-semibold text-foreground dark:text-foreground group-hover:text-primary transition-colors duration-200">
                          {item.question}
                        </span>
                        <ChevronDown className="w-5 h-5 text-primary shrink-0 transition-transform duration-250" />
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-4 pt-0">
                      <div className="pt-4 border-t border-border relative">
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-primary to-secondary" />
                        <p className="text-muted-foreground dark:text-muted-foreground leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </motion.div>
              ))}
            </Accordion>
          )}

          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground">
                No questions match your search. Try different keywords.
              </p>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12"
        >
          <Card className="p-8 text-center bg-gradient-to-br from-primary/5 via-secondary/5 to-primary/5 border-primary/10">
            <p className="text-lg text-foreground mb-4 font-medium">
              Still have questions? We're happy to help.
            </p>
            <Button
              onClick={handleContactClick}
              size="lg"
              className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-white"
              data-testid="button-faq-contact"
            >
              Contact Us
            </Button>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
