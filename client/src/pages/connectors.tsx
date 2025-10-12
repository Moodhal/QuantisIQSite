import { PlaceholderPage } from "./placeholder";

export default function Connectors() {
  return (
    <PlaceholderPage
      title="Data Connectors"
      description="Manage integrations and data sources"
      expectedFeatures={[
        "Configure ODS, GPPS, FFT, QOF, GPAD, NHS App connectors",
        "Connection status and health monitoring",
        "Manual data upload interface",
        "Sync history and error logs",
        "API key and credential management",
        "Data freshness indicators",
      ]}
    />
  );
}
