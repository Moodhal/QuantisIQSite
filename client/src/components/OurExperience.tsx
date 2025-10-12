import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function OurExperience() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section
      id="our-experience"
      ref={ref}
      className="py-24 md:py-32 bg-background"
      data-testid="section-our-experience"
    >
      <div className="max-w-[1100px] mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2
            className="text-4xl md:text-5xl font-bold text-foreground mb-4"
            data-testid="text-our-experience-heading"
          >
            Our Experience
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real-world impact across NHS and healthcare organizations
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card
              className="h-full flex flex-col hover-elevate active-elevate-2 transition-all duration-300 hover:shadow-lg"
              data-testid="card-gp-pathfinder-clinics"
            >
              <div className="h-48 bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <div className="text-center p-6">
                  <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium text-foreground">
                    Governance & Compliance
                  </span>
                </div>
              </div>
              <CardHeader>
                <CardTitle className="text-xl" data-testid="text-case-study-title">
                  GP Pathfinder Clinics — Safer Digital Transformation
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                <p className="text-muted-foreground mb-6 flex-1" data-testid="text-case-study-summary">
                  QuantisIQ supported a governance refresh across multiple primary care sites, enabling full DCB0160 alignment, hazard workshops, and CSRM maintenance. This project informed the QuantisIQ model for safe, scalable digital transformation.
                </p>
                <Button
                  asChild
                  variant="ghost"
                  className="w-fit group"
                  data-testid="button-read-more-gp-pathfinder"
                >
                  <a href="/experience/gp-pathfinder-clinics">
                    Read More
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-center text-muted-foreground mt-12"
            data-testid="text-portfolio-expansion"
          >
            More experience stories will be added as QuantisIQ expands its portfolio.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
