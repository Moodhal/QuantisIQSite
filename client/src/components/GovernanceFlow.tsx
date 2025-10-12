import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useState } from "react";

const flowNodes = [
  {
    id: 1,
    label: "Hazard Log",
    description: "Identify, document, and track hazards with our guided workshop toolkit.",
  },
  {
    id: 2,
    label: "Safety Case",
    description: "Develop DCB0160-aligned safety case with CSO sign-off.",
  },
  {
    id: 3,
    label: "DPIA",
    description: "Complete DPIA with automated risk scoring and mitigation tracking.",
  },
  {
    id: 4,
    label: "DTAC",
    description: "Manage your evidence portfolio for NHS digital compliance.",
  },
  {
    id: 5,
    label: "Deployment",
    description: "Controlled release with user validation and governance approval.",
  },
  {
    id: 6,
    label: "Audit & Review",
    description: "Monitor governance via QuantisIQ dashboard with automated reminders.",
  },
];

export function GovernanceFlow() {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const [hoveredNode, setHoveredNode] = useState<number | null>(null);

  return (
    <section
      id="governance-flow"
      ref={ref}
      className="py-24 md:py-32 bg-background"
      data-testid="section-governance-flow"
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
            data-testid="text-governance-flow-heading"
          >
            Our Governance Process
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A comprehensive framework ensuring safe digital transformation
          </p>
        </motion.div>

        <div className="relative">
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-primary via-secondary to-primary -translate-y-1/2" />

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-4">
            {flowNodes.map((node, index) => (
              <motion.div
                key={node.id}
                initial={{ opacity: 0, y: 30 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative flex flex-col items-center"
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
                data-testid={`node-${node.id}`}
              >
                <div
                  className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center text-center transition-all duration-300 cursor-pointer ${
                    hoveredNode === node.id
                      ? "bg-gradient-to-br from-primary to-secondary shadow-lg scale-110"
                      : "bg-card border-2 border-border"
                  }`}
                >
                  <span
                    className={`text-sm font-semibold transition-colors ${
                      hoveredNode === node.id ? "text-white" : "text-foreground"
                    }`}
                  >
                    {node.id}
                  </span>
                </div>

                <p
                  className={`mt-4 text-sm font-medium text-center transition-colors ${
                    hoveredNode === node.id ? "text-primary" : "text-foreground"
                  }`}
                >
                  {node.label}
                </p>

                {hoveredNode === node.id && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full mt-8 left-1/2 -translate-x-1/2 w-56 p-4 bg-card border border-border rounded-lg shadow-xl z-20"
                    data-testid={`tooltip-${node.id}`}
                  >
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-card border-l border-t border-border rotate-45" />
                    <p className="text-sm text-muted-foreground relative z-10">
                      {node.description}
                    </p>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
