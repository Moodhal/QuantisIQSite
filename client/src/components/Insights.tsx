import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const insights = [
  {
    title: "Why Governance is the Foundation of Digital Transformation",
    excerpt: "Explore how robust governance frameworks enable safe, sustainable digital innovation in healthcare settings.",
    readTime: "5 min read",
    slug: "governance-foundation-digital-transformation",
  },
  {
    title: "Co-Designing with Patients: Beyond Tickbox Inclusion",
    excerpt: "Discover authentic patient co-production methods that drive meaningful, accessible digital health solutions.",
    readTime: "7 min read",
    slug: "co-designing-patients-beyond-tickbox",
  },
  {
    title: "From Data to Decisions: The Role of Clinical Intelligence",
    excerpt: "Understanding how clinical data transforms into actionable insights while maintaining safety and privacy standards.",
    readTime: "6 min read",
    slug: "data-to-decisions-clinical-intelligence",
  },
];

export function Insights() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section
      id="insights"
      ref={ref}
      className="py-24 md:py-32 bg-accent/30"
      data-testid="section-insights"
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
            data-testid="text-insights-heading"
          >
            Insights & Thought Leadership
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Expert perspectives on digital health transformation and governance
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {insights.map((insight, index) => (
            <motion.div
              key={insight.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <a href={`/insights/${insight.slug}`} className="block h-full">
                <Card
                  className="h-full flex flex-col hover-elevate active-elevate-2 transition-all duration-300 hover:shadow-xl relative overflow-hidden group cursor-pointer"
                  data-testid={`card-insight-${index}`}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-secondary/0 group-hover:from-primary/5 group-hover:to-secondary/5 transition-all duration-300 pointer-events-none" />
                  <CardHeader className="relative">
                    <CardTitle className="text-xl leading-tight">
                      {insight.title}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-2">
                      {insight.readTime}
                    </p>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col relative">
                    <p className="text-muted-foreground mb-6 flex-1">
                      {insight.excerpt}
                    </p>
                    <Button
                      variant="ghost"
                      className="w-fit group/btn pointer-events-none"
                      data-testid={`button-read-insight-${index}`}
                    >
                      Read Article
                      <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </CardContent>
                </Card>
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
