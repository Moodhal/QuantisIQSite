import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";

export function BrandingTab() {
  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold">Branding & Appearance</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Customize the look and feel of your platform
          </p>
        </div>

        <div className="grid gap-6 max-w-2xl">
          <div className="space-y-2">
            <Label htmlFor="logo-upload">Organisation Logo</Label>
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 rounded-lg border border-dashed flex items-center justify-center bg-muted">
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="space-y-2">
                <Button variant="outline" size="sm" data-testid="button-upload-logo">
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Logo
                </Button>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG up to 2MB. Recommended: 400x400px
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="primary-color">Primary Color</Label>
            <div className="flex gap-2">
              <Input
                id="primary-color"
                type="color"
                defaultValue="#3E4DE5"
                className="w-20 h-10"
                data-testid="input-primary-color"
              />
              <Input
                type="text"
                defaultValue="#3E4DE5"
                placeholder="#3E4DE5"
                className="flex-1"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="secondary-color">Secondary Color</Label>
            <div className="flex gap-2">
              <Input
                id="secondary-color"
                type="color"
                defaultValue="#00C6C6"
                className="w-20 h-10"
                data-testid="input-secondary-color"
              />
              <Input
                type="text"
                defaultValue="#00C6C6"
                placeholder="#00C6C6"
                className="flex-1"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button data-testid="button-save-branding">
              Save Branding
            </Button>
            <Button variant="outline">
              Reset to Default
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
