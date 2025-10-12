import { PlaceholderPage } from "./placeholder";

export default function DeepDive() {
  return (
    <PlaceholderPage
      title="Deep Dive"
      description="Vendor evaluations and technology assessments"
      expectedFeatures={[
        "Vendor discovery and evaluation tracking",
        "Meeting notes and decision history",
        "Recommendation workflow (Discovery → Reviewed → Recommended)",
        "DTAC evidence collection",
        "Comparison matrix for multiple vendors",
        "Decision documentation and audit trail",
      ]}
    />
  );
}
