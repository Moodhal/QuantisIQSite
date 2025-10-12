import { PlaceholderPage } from "./placeholder";

export default function NeedsAttention() {
  return (
    <PlaceholderPage
      title="Needs Attention"
      description="View and manage items requiring your action"
      expectedFeatures={[
        "Filtered list of actions assigned to you or pending approval",
        "Sort by priority, due date, or assignee",
        "Quick action buttons to complete or delegate tasks",
        "Bulk operations for multiple items",
        "Notifications for overdue items",
      ]}
    />
  );
}
