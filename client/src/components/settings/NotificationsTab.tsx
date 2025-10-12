import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bell } from "lucide-react";

export function NotificationsTab() {
  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold">Notification Settings</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Configure email alerts and weekly digests
          </p>
        </div>

        <div className="space-y-4 max-w-2xl">
          <div className="flex items-center justify-between space-x-4 p-4 rounded-lg border">
            <div className="space-y-0.5">
              <Label htmlFor="weekly-digest">Weekly Digest</Label>
              <p className="text-sm text-muted-foreground">
                Receive a summary of governance activities every Monday
              </p>
            </div>
            <Switch id="weekly-digest" defaultChecked data-testid="switch-weekly-digest" />
          </div>

          <div className="flex items-center justify-between space-x-4 p-4 rounded-lg border">
            <div className="space-y-0.5">
              <Label htmlFor="reviews-due">Reviews Due Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Get notified 7 days before CSRMs, DPIAs, and safety reviews are due
              </p>
            </div>
            <Switch id="reviews-due" defaultChecked data-testid="switch-reviews-due" />
          </div>

          <div className="flex items-center justify-between space-x-4 p-4 rounded-lg border">
            <div className="space-y-0.5">
              <Label htmlFor="high-risks">High Risk Alerts</Label>
              <p className="text-sm text-muted-foreground">
                Immediate notification when residual risks exceed threshold
              </p>
            </div>
            <Switch id="high-risks" defaultChecked data-testid="switch-high-risks" />
          </div>

          <div className="space-y-2 pt-4">
            <Label htmlFor="recipients">Additional Recipients</Label>
            <Input
              id="recipients"
              type="email"
              placeholder="email@example.com, email2@example.com"
              data-testid="input-notification-recipients"
            />
            <p className="text-xs text-muted-foreground">
              Comma-separated email addresses for CC on governance notifications
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button data-testid="button-save-notifications">
              <Bell className="h-4 w-4 mr-2" />
              Save Notification Settings
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
