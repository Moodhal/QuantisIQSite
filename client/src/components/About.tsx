import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { Shield, Sparkles, Users } from "lucide-react";
import logoPath from "@assets/ChatGPT_Image_Oct_11__2025__12_33_13_AM-removebg-preview_1760221527746.png";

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
              QuantisIQ is a clinician-led digital health consultancy transforming how NHS organisations embed digital change safely. We unite governance, innovation, and patient inclusion — helping systems move faster without compromising safety. Our team includes GPs, CSOs, and digital specialists who've delivered transformation programmes across primary care, supporting DCB0160 compliance, workflow redesign, and inclusive digital access.
            </p>

            <div className="mt-10">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 tracking-wide">
                CORE VALUES
              </h3>
              <div className="flex gap-8">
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
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-square relative rounded-lg overflow-hidden bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center p-12">
              <img
                src={logoPath}
                alt="QuantisIQ Brand"
                className="w-full h-auto"
                data-testid="img-about-graphic"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
