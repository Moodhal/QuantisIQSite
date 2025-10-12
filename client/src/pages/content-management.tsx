import { PlaceholderPage } from "./placeholder";

export default function ContentManagement() {
  return (
    <PlaceholderPage
      title="Content Management"
      description="Change logs, campaigns, and website audits"
      expectedFeatures={[
        "Change log with all system updates",
        "Campaign creation and management",
        "Website accessibility audit results",
        "Template library and versioning",
        "Content approval workflows",
        "Audit trail for all changes",
      ]}
    />
  );
}
