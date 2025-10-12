import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Brain, ClipboardCheck, Zap, FileCheck, BarChart3, Users, Globe, GraduationCap } from "lucide-react";

const services = [
  // Row 1 — Governance & Safety
  {
    icon: Shield,
    title: "Governance & Clinical Safety",
    description: "DCB0160/0129 compliance, safety case authoring, and hazard log development.",
    row: 1,
  },
  {
    icon: Brain,
    title: "AI Safety & CSO Sign-off",
    description: "Independent safety assurance for AI and digital tools with CSO accreditation.",
    row: 1,
  },
  {
    icon: ClipboardCheck,
    title: "Clinical Governance Audits",
    description: "SOP, policy, and quality system reviews for continuous improvement.",
    row: 1,
  },
  // Row 2 — Transformation & Systems Design
  {
    icon: Zap,
    title: "Digital Transformation Design",
    description: "Agile pathway mapping, automation integration, and workflow redesign.",
    row: 2,
  },
  {
    icon: FileCheck,
    title: "DTAC & DPIA Support",
    description: "End-to-end support for NHS digital compliance frameworks.",
    row: 2,
  },
  {
    icon: BarChart3,
    title: "Data & Performance Dashboards",
    description: "Bespoke analytics tools to track safety, efficiency, and patient engagement.",
    row: 2,
  },
  // Row 3 — Inclusion & Engagement
  {
    icon: Users,
    title: "Patient Co-Production & Digital Inclusion",
    description: "PPG engagement, accessibility audits, and co-design with patients.",
    row: 3,
  },
  {
    icon: Globe,
    title: "Practice Website & Access Audit",
    description: "Full UX and accessibility review to improve patient access and communication.",
    row: 3,
  },
  {
    icon: GraduationCap,
    title: "Workforce & Skills Mapping",
    description: "Identifying digital capability gaps and creating tailored training plans.",
    row: 3,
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
      className="py-24 md:py-32 bg-background"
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
        </motion.div>

        {/* Row 1 — Governance & Safety */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="rounded-2xl p-6 mb-6 bg-primary/5"
          data-testid="services-row-1"
        >
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.filter(s => s.row === 1).map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.2 + index * 0.1 }}
              >
                <Card
                  className="h-full hover-elevate active-elevate-2 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(99,102,241,0.15)] hover:scale-[1.02] group cursor-pointer border-primary/10"
                  data-testid={`card-service-${service.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <CardHeader className="text-center">
                    <div className="mb-4 p-4 rounded-xl bg-gradient-to-br from-primary/20 via-primary/10 to-secondary/20 w-fit mx-auto group-hover:from-primary/30 group-hover:via-primary/20 group-hover:to-secondary/30 transition-all duration-300">
                      <service.icon className="w-7 h-7 text-primary" />
                    </div>
                    <CardTitle className="text-lg">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-muted-foreground text-sm">
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Row 2 — Transformation & Systems Design */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="rounded-2xl p-6 mb-6 bg-secondary/5"
          data-testid="services-row-2"
        >
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.filter(s => s.row === 2).map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
              >
                <Card
                  className="h-full hover-elevate active-elevate-2 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(6,182,212,0.15)] hover:scale-[1.02] group cursor-pointer border-secondary/10"
                  data-testid={`card-service-${service.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <CardHeader className="text-center">
                    <div className="mb-4 p-4 rounded-xl bg-gradient-to-br from-secondary/20 via-secondary/10 to-primary/20 w-fit mx-auto group-hover:from-secondary/30 group-hover:via-secondary/20 group-hover:to-primary/30 transition-all duration-300">
                      <service.icon className="w-7 h-7 text-secondary" />
                    </div>
                    <CardTitle className="text-lg">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-muted-foreground text-sm">
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Row 3 — Inclusion & Engagement */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="rounded-2xl p-6 mb-12 bg-muted/30"
          data-testid="services-row-3"
        >
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.filter(s => s.row === 3).map((service, index) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              >
                <Card
                  className="h-full hover-elevate active-elevate-2 transition-all duration-300 hover:shadow-[0_8px_30px_rgba(99,102,241,0.1)] hover:scale-[1.02] group cursor-pointer border-muted"
                  data-testid={`card-service-${service.title.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <CardHeader className="text-center">
                    <div className="mb-4 p-4 rounded-xl bg-gradient-to-br from-primary/15 via-secondary/10 to-primary/15 w-fit mx-auto group-hover:from-primary/25 group-hover:via-secondary/20 group-hover:to-primary/25 transition-all duration-300">
                      <service.icon className="w-7 h-7 text-primary" />
                    </div>
                    <CardTitle className="text-lg">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-center">
                    <p className="text-muted-foreground text-sm">
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center"
        >
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto" data-testid="text-services-tagline">
            Every practice is different. QuantisIQ helps you design safer, smarter digital systems that work for your teams and patients.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
