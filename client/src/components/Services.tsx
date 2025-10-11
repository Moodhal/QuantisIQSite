import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Zap, ClipboardCheck, FileCheck, Brain, HeartHandshake } from "lucide-react";

const services = [
  {
    icon: Shield,
    title: "Governance & Clinical Safety",
    description: "Comprehensive clinical safety frameworks ensuring patient protection in digital transformation.",
  },
  {
    icon: Zap,
    title: "Digital Transformation Design",
    description: "Strategic planning and implementation of healthcare digital solutions with agile methodology.",
  },
  {
    icon: ClipboardCheck,
    title: "Clinical Governance Audits",
    description: "Thorough audits of clinical governance processes to ensure compliance and best practices.",
  },
  {
    icon: FileCheck,
    title: "DTAC & DPIA Support",
    description: "Expert guidance on Digital Technology Assessment Criteria and Data Protection Impact Assessments.",
  },
  {
    icon: Brain,
    title: "AI Safety Sign-Off",
    description: "Rigorous safety evaluation and sign-off for AI and machine learning healthcare applications.",
  },
  {
    icon: HeartHandshake,
    title: "Patient Co-Production & Digital Inclusion",
    description: "Engaging patients in design processes and ensuring digital accessibility for all.",
  },
];

export function Services() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  return (
    <section
      id="services"
      ref={ref}
      className="py-24 md:py-32 bg-accent/30"
      data-testid="section-services"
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
            data-testid="text-services-heading"
          >
            Our Services
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Comprehensive digital health solutions combining governance, innovation, and patient safety
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card
                className="h-full hover-elevate active-elevate-2 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] group cursor-pointer"
                data-testid={`card-service-${index}`}
              >
                <CardHeader>
                  <div className="mb-4 p-3 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 w-fit group-hover:from-primary/20 group-hover:to-secondary/20 transition-colors">
                    <service.icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-xl">
                    {service.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    {service.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
