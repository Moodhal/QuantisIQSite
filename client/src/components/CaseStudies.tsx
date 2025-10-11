import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const caseStudies = [
  {
    title: "NHS Trust Digital Governance Framework",
    description: "Implemented comprehensive clinical safety framework for a large NHS trust, ensuring safe deployment of new digital tools across 15 departments.",
    category: "Governance",
    image: "gradient-1",
  },
  {
    title: "Primary Care AI Integration",
    description: "Led DTAC assessment and AI safety sign-off for innovative diagnostic support system, now supporting 50,000+ patients.",
    category: "AI Safety",
    image: "gradient-2",
  },
  {
    title: "Patient-Led Digital Inclusion Program",
    description: "Co-designed accessible digital health platform with patient advisory group, achieving 95% satisfaction rate across diverse demographics.",
    category: "Co-Production",
    image: "gradient-3",
  },
];

export function CaseStudies() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const getGradient = (type: string) => {
    const gradients = {
      "gradient-1": "from-primary/20 to-secondary/20",
      "gradient-2": "from-secondary/20 to-primary/20",
      "gradient-3": "from-primary/30 to-secondary/10",
    };
    return gradients[type as keyof typeof gradients] || gradients["gradient-1"];
  };

  return (
    <section
      id="case-studies"
      ref={ref}
      className="py-24 md:py-32 bg-background"
      data-testid="section-case-studies"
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
            data-testid="text-case-studies-heading"
          >
            Case Studies
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real-world impact across NHS and healthcare organizations
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {caseStudies.map((study, index) => (
            <motion.div
              key={study.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                className="h-full flex flex-col hover-elevate active-elevate-2 transition-all duration-300 hover:shadow-lg"
                data-testid={`card-case-study-${index}`}
              >
                <div className={`h-48 bg-gradient-to-br ${getGradient(study.image)} flex items-center justify-center`}>
                  <div className="text-center p-6">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-sm font-medium text-foreground">
                      {study.category}
                    </span>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="text-xl">
                    {study.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <p className="text-muted-foreground mb-6 flex-1">
                    {study.description}
                  </p>
                  <Button
                    variant="ghost"
                    className="w-fit group"
                    data-testid={`button-read-more-${index}`}
                  >
                    Read More
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
