import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export function OrganisationTab() {
  const { data: org } = useQuery<any>({ queryKey: ["/api/org"] });

  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold">Organisation Details</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Basic information about your organisation
          </p>
        </div>

        <div className="grid gap-4 max-w-2xl">
          <div className="space-y-2">
            <Label htmlFor="org-name">Organisation Name</Label>
            <Input
              id="org-name"
              defaultValue={org?.name || ""}
              placeholder="Your organisation name"
              data-testid="input-org-name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="org-type">Organisation Type</Label>
            <Select defaultValue={org?.type || "PCN"}>
              <SelectTrigger id="org-type" data-testid="select-org-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PCN">Primary Care Network (PCN)</SelectItem>
                <SelectItem value="Practice">GP Practice</SelectItem>
                <SelectItem value="Trust">NHS Trust</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2 pt-4">
            <Button data-testid="button-save-org">
              Save Changes
            </Button>
            <Button variant="outline">
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
