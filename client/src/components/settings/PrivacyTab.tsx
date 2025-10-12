import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Trash2, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function PrivacyTab() {
  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Data Export</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Download all your organisation data
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" data-testid="button-export-json">
              <Download className="h-4 w-4 mr-2" />
              Export as JSON
            </Button>
            <Button variant="outline" data-testid="button-export-csv">
              <Download className="h-4 w-4 mr-2" />
              Export as CSV
            </Button>
          </div>
        </div>
      </Card>

      <Card className="p-6 border-destructive">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-destructive">Danger Zone</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Irreversible actions - proceed with caution
            </p>
          </div>

          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Deleting your organisation will permanently remove all data including sites, 
              users, governance records, and programme data. This action cannot be undone.
            </AlertDescription>
          </Alert>

          <Button variant="destructive" data-testid="button-delete-org">
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Organisation
          </Button>
        </div>
      </Card>
    </div>
  );
}
