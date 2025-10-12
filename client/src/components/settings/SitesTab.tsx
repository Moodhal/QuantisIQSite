import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, RefreshCw, Trash2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Site } from "@shared/schema";

export function SitesTab() {
  const [newOdsCode, setNewOdsCode] = useState("");
  const [bulkOdsCodes, setBulkOdsCodes] = useState("");
  const { toast } = useToast();

  const { data: sitesResponse, isLoading } = useQuery<{ success: boolean; data: Site[] }>({
    queryKey: ["/api/sites"],
  });
  
  const sites = sitesResponse?.data || [];

  const addSiteMutation = useMutation({
    mutationFn: async (odsCode: string) => {
      const res = await apiRequest("POST", "/api/sites", { odsCode });
      const json = await res.json();
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites"] });
      setNewOdsCode("");
      toast({
        title: "Site Added",
        description: "ODS code has been looked up and added successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addBulkSitesMutation = useMutation({
    mutationFn: async (odsCodes: string[]) => {
      const res = await apiRequest("POST", "/api/sites/bulk", { odsCodes });
      const json = await res.json();
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites"] });
      setBulkOdsCodes("");
      toast({
        title: "Sites Added",
        description: "All ODS codes have been looked up and added successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const refreshOdsMutation = useMutation({
    mutationFn: async (siteId: string) => {
      const res = await apiRequest("POST", `/api/sites/${siteId}/refresh`);
      const json = await res.json();
      return json.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites"] });
      toast({
        title: "Site Refreshed",
        description: "ODS data has been updated successfully.",
      });
    },
  });

  const removeSiteMutation = useMutation({
    mutationFn: async (siteId: string) => {
      const res = await apiRequest("DELETE", `/api/sites/${siteId}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sites"] });
      toast({
        title: "Site Removed",
        description: "Site has been removed successfully.",
      });
    },
  });

  const handleAddSite = () => {
    if (newOdsCode.trim()) {
      addSiteMutation.mutate(newOdsCode.trim());
    }
  };

  const handleAddBulkSites = () => {
    const codes = bulkOdsCodes
      .split(/[\n,]/)
      .map(code => code.trim())
      .filter(Boolean);
    
    if (codes.length > 0) {
      addBulkSitesMutation.mutate(codes);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Add ODS Codes</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Add GP practice sites using their ODS codes
            </p>
          </div>

          <div className="grid gap-4 max-w-2xl">
            <div className="flex gap-2">
              <div className="flex-1 space-y-2">
                <Label htmlFor="ods-code">Single ODS Code</Label>
                <Input
                  id="ods-code"
                  value={newOdsCode}
                  onChange={(e) => setNewOdsCode(e.target.value.toUpperCase())}
                  placeholder="Y00001"
                  data-testid="input-ods-code"
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleAddSite}
                  disabled={!newOdsCode.trim() || addSiteMutation.isPending}
                  data-testid="button-add-ods"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Site
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bulk-ods">Bulk ODS Codes (comma or newline separated)</Label>
              <textarea
                id="bulk-ods"
                value={bulkOdsCodes}
                onChange={(e) => setBulkOdsCodes(e.target.value)}
                placeholder="Y00001, Y00002&#10;Y00003"
                className="w-full min-h-[100px] px-3 py-2 rounded-md border border-input bg-background"
                data-testid="textarea-bulk-ods"
              />
              <Button
                onClick={handleAddBulkSites}
                disabled={!bulkOdsCodes.trim() || addBulkSitesMutation.isPending}
                variant="outline"
                data-testid="button-add-bulk-ods"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add All Sites
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Your Sites</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your organisation's GP practice sites
            </p>
          </div>

          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading sites...</p>
          ) : sites.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No sites added yet. Add your first site using an ODS code above.
            </p>
          ) : (
            <div className="border rounded-lg overflow-hidden">
              <table className="w-full" data-testid="sites-table">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium">ODS Code</th>
                    <th className="text-left p-3 text-sm font-medium">Name</th>
                    <th className="text-left p-3 text-sm font-medium">Address</th>
                    <th className="text-left p-3 text-sm font-medium">Postcode</th>
                    <th className="text-left p-3 text-sm font-medium">IMD</th>
                    <th className="w-32"></th>
                  </tr>
                </thead>
                <tbody>
                  {sites.map((site) => (
                    <tr key={site.id} className="border-b last:border-0" data-testid={`site-row-${site.id}`}>
                      <td className="p-3">
                        <Badge variant="outline">{site.odsCode}</Badge>
                      </td>
                      <td className="p-3 text-sm font-medium">{site.name}</td>
                      <td className="p-3 text-sm text-muted-foreground">{site.address || '-'}</td>
                      <td className="p-3 text-sm">{site.postcode || '-'}</td>
                      <td className="p-3">
                        {site.imdDecile ? (
                          <Badge variant={site.imdDecile <= 3 ? "destructive" : site.imdDecile <= 7 ? "default" : "outline"}>
                            {site.imdDecile}
                          </Badge>
                        ) : '-'}
                      </td>
                      <td className="p-3">
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => refreshOdsMutation.mutate(site.id)}
                            disabled={refreshOdsMutation.isPending}
                            data-testid={`button-refresh-ods-${site.id}`}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSiteMutation.mutate(site.id)}
                            disabled={removeSiteMutation.isPending}
                            data-testid={`button-remove-site-${site.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
