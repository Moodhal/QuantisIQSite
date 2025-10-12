import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArrowLeft, Clock } from "lucide-react";

const articles: Record<string, {
  title: string;
  readTime: string;
  date: string;
  content: string[];
}> = {
  "governance-foundation-digital-transformation": {
    title: "Why Governance is the Foundation of Digital Transformation",
    readTime: "5 min read",
    date: "October 2025",
    content: [
      "In today's rapidly evolving healthcare landscape, digital transformation has become essential for improving patient care and operational efficiency. However, without proper governance frameworks, digital initiatives often fail to deliver sustainable value.",
      "Clinical governance provides the essential foundation that ensures digital transformation projects are safe, compliant, and aligned with patient needs. At QuantisIQ, we've seen firsthand how robust governance frameworks enable NHS organizations to move faster while maintaining the highest safety standards.",
      "Key elements of effective digital governance include comprehensive hazard identification, DCB0160 compliance, clear accountability structures, and continuous monitoring. When these elements are in place, digital transformation becomes a strategic enabler rather than a source of risk.",
      "Our approach combines clinical expertise with digital innovation to help practices build governance systems that support agile change. This means developing safety cases that are living documents, not tick-box exercises.",
      "The future of digital health depends on our ability to balance innovation with safety. Strong governance frameworks make this possible, creating the confidence needed to adopt new technologies while protecting patients and staff."
    ]
  },
  "co-designing-patients-beyond-tickbox": {
    title: "Co-Designing with Patients: Beyond Tickbox Inclusion",
    readTime: "7 min read",
    date: "October 2025",
    content: [
      "Patient involvement in digital health design has often been reduced to a compliance exercise. True co-production requires authentic engagement that places patients at the heart of design decisions.",
      "At QuantisIQ, we've developed co-production methods that go beyond traditional consultation. Our approach involves patients from the earliest stages of concept development, ensuring their lived experiences shape every aspect of digital service design.",
      "Effective patient co-production requires creating safe spaces for honest feedback, providing appropriate support for different accessibility needs, and ensuring diverse representation from communities at risk of digital exclusion.",
      "We've seen remarkable outcomes when patients are genuine partners in digital transformation. Solutions become more intuitive, accessible, and aligned with real-world needs. Adoption rates increase, and patient satisfaction improves significantly.",
      "Digital inclusion isn't just about access to technology—it's about ensuring digital services work for everyone. Through authentic co-production, we can build healthcare technology that truly serves all patients, regardless of their digital skills or accessibility requirements.",
      "The shift from tokenistic consultation to meaningful co-production requires organizational commitment and appropriate resources. However, the benefits—both for patients and for the success of digital initiatives—make this investment essential."
    ]
  },
  "data-to-decisions-clinical-intelligence": {
    title: "From Data to Decisions: The Role of Clinical Intelligence",
    readTime: "6 min read",
    date: "October 2025",
    content: [
      "Healthcare generates vast amounts of data daily, yet transforming this data into actionable clinical intelligence remains a significant challenge. The gap between data collection and decision-making represents both an opportunity and a responsibility.",
      "Clinical intelligence systems must balance multiple priorities: providing timely insights for decision-making, maintaining patient privacy, ensuring data accuracy, and supporting clinical workflows without adding burden.",
      "At QuantisIQ, we help practices build data dashboards that focus on what matters most. This means tracking clinical safety metrics, governance compliance, patient engagement indicators, and operational efficiency—all in real-time.",
      "The key to effective clinical intelligence is making data accessible and actionable. Clinicians don't need more data; they need the right data, presented clearly, at the right time. Our dashboard designs prioritize usability and clinical relevance.",
      "Data governance and information governance are critical components of any clinical intelligence system. We ensure that data flows comply with GDPR, NHS information governance standards, and local policies while still enabling innovation.",
      "As AI and machine learning become more prevalent in healthcare, the importance of trustworthy clinical intelligence grows. By building transparent, auditable systems that maintain human oversight, we can harness the power of data while upholding our duty of care."
    ]
  }
};

export default function InsightArticle() {
  const [scrolled, setScrolled] = useState(true); // Always scrolled on article pages

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [, params] = useRoute("/insights/:slug");
  const slug = params?.slug || "";
  const article = articles[slug];

  if (!article) {
    return (
      <div className="min-h-screen bg-background">
        <Header scrolled={scrolled} />
        <div className="pt-24 min-h-[calc(100vh-200px)] flex items-center justify-center px-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-4">Article Not Found</h1>
            <Button asChild variant="outline">
              <a href="/#insights">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Insights
              </a>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header scrolled={scrolled} />
      <div className="pt-20 border-b border-border">
        <div className="max-w-[900px] mx-auto px-6 py-6">
          <Button asChild variant="ghost" data-testid="button-back-to-insights">
            <a href="/#insights">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Insights
            </a>
          </Button>
        </div>
      </div>

      {/* Article */}
      <article className="max-w-[900px] mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1
            className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight"
            data-testid="text-article-title"
          >
            {article.title}
          </h1>

          <div className="flex items-center gap-4 text-muted-foreground mb-12">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span data-testid="text-article-read-time">{article.readTime}</span>
            </div>
            <span>•</span>
            <span data-testid="text-article-date">{article.date}</span>
          </div>

          <div className="prose prose-lg max-w-none" data-testid="article-content">
            {article.content.map((paragraph, index) => (
              <p
                key={index}
                className="text-lg text-muted-foreground leading-relaxed mb-6"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-16 pt-8 border-t border-border">
            <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl p-8 text-center">
              <h3 className="text-2xl font-bold text-foreground mb-4">
                Ready to transform your digital health approach?
              </h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Our team of clinicians and digital health experts can help you build governance frameworks that enable safe, innovative digital transformation.
              </p>
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-primary to-secondary text-white border-transparent hover:opacity-90"
                data-testid="button-get-in-touch"
              >
                <a href="/#contact">Get in Touch</a>
              </Button>
            </div>
          </div>
        </motion.div>
      </article>
      <Footer />
    </div>
  );
}
