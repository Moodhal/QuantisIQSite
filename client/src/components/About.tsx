import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Shield, Sparkles, Users } from "lucide-react";

export function About() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  const icons = [
    {
      Icon: Shield,
      label: "Safety",
      color: "text-primary",
    },
    {
      Icon: Sparkles,
      label: "Transformation",
      color: "text-secondary",
    },
    {
      Icon: Users,
      label: "Inclusion",
      color: "text-primary",
    },
  ];

  return (
    <section
      id="about"
      ref={ref}
      className="py-24 md:py-32 bg-background"
      data-testid="section-about"
    >
      <div className="max-w-[1100px] mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <h2
              className="text-4xl md:text-5xl font-bold text-foreground mb-6"
              data-testid="text-about-heading"
            >
              Who We Are
            </h2>
            <p
              className="text-lg text-muted-foreground mb-8 leading-relaxed"
              data-testid="text-about-description"
            >
              QuantisIQ is led by clinicians and digital health experts who unite governance with agile change. We help practices and systems deliver safe, inclusive innovation.
            </p>

            <div className="flex gap-8 mt-10">
              {icons.map((item, index) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={inView ? { opacity: 1, scale: 1 } : {}}
                  transition={{ duration: 0.5, delay: 0.3 + index * 0.15 }}
                  className="flex flex-col items-center gap-2"
                  data-testid={`icon-${item.label.toLowerCase()}`}
                >
                  <div className={`p-3 rounded-lg bg-accent ${item.color}`}>
                    <item.Icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {item.label}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-square relative rounded-lg overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
              <svg
                viewBox="0 0 200 200"
                className="w-3/4 h-3/4"
                data-testid="img-about-graphic"
              >
                <defs>
                  <linearGradient id="prism-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(248, 84%, 58%)" />
                    <stop offset="100%" stopColor="hsl(180, 100%, 39%)" />
                  </linearGradient>
                </defs>
                <polygon
                  points="100,20 180,180 20,180"
                  fill="url(#prism-gradient)"
                  opacity="0.8"
                />
                <polygon
                  points="100,20 180,180 100,120"
                  fill="url(#prism-gradient)"
                  opacity="0.5"
                />
              </svg>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
