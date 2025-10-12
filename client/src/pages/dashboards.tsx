import { PlaceholderPage } from "./placeholder";

export default function Dashboards() {
  return (
    <PlaceholderPage
      title="Dashboards"
      description="Overview and site-specific dashboards"
      expectedFeatures={[
        "PCN-wide overview with RAG status",
        "Site-by-site performance metrics",
        "Digital access analytics (GPAD)",
        "NHS App uptake tracking",
        "Quality indicators (QOF, FFT, GPPS)",
        "Exportable reports and charts",
      ]}
    />
  );
}
