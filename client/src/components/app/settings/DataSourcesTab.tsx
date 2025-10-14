import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RefreshCw, Upload, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const CONNECTORS = [
  { type: 'GPAD', name: 'GPAD (Appointments)', description: 'Track appointment data and online booking percentages' },
  { type: 'NHS_APP', name: 'NHS App', description: 'Monitor NHS App registration percentages' },
  { type: 'QOF', name: 'QOF', description: 'Quality and Outcomes Framework scores' },
  { type: 'FFT', name: 'Friends & Family Test', description: 'Patient satisfaction and recommendation rates' },
  { type: 'GPPS', name: 'GPPS', description: 'GP Patient Survey access scores' },
];

export function DataSourcesTab() {
  const { toast } = useToast();
  const [selectedSiteId, setSelectedSiteId] = useState<string>("");

  const { data: sitesResponse } = useQuery({
    queryKey: ['/api/sites'],
  });

  const sites = sitesResponse?.data || [];

  const { data: connectorsResponse, isLoading } = useQuery({
    queryKey: ['/api/sites', selectedSiteId, 'connectors'],
    enabled: !!selectedSiteId,
  });

  const connectors = connectorsResponse?.data || [];

  const updateConnectorMutation = useMutation({
    mutationFn: ({ siteId, data }: { siteId: string, data: any }) => 
      apiRequest(`/api/sites/${siteId}/connectors`, 'POST', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sites', selectedSiteId, 'connectors'] });
      toast({ title: "Connector updated successfully" });
    },
    onError: () => {
      toast({ title: "Failed to update connector", variant: "destructive" });
    }
  });

  const handleModeChange = (connectorType: string, mode: string) => {
    if (!selectedSiteId) return;

    updateConnectorMutation.mutate({
      siteId: selectedSiteId,
      data: {
        type: connectorType,
        status: mode,
        metadata: {}
      }
    });
  };

  const getConnectorStatus = (type: string) => {
    const connector = connectors.find((c: any) => c.type === type);
    return connector?.status || 'OFF';
  };

  const getConnectorRefresh = (type: string) => {
    const connector = connectors.find((c: any) => c.type === type);
    if (!connector?.lastRefreshAt) return null;
    return new Date(connector.lastRefreshAt).toLocaleString();
  };

  if (sites.length === 0) {
    return (
      <Card className="card-brand">
        <CardContent className="p-12 text-center">
          <p className="text-sm text-slate-600">
            No sites available. Please add a site in the Sites tab first.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="card-brand">
        <CardHeader>
          <CardTitle>Select Site</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={selectedSiteId} onValueChange={setSelectedSiteId}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a site to configure data sources" />
            </SelectTrigger>
            <SelectContent>
              {sites.map((site: any) => (
                <SelectItem key={site.id} value={site.id}>
                  {site.name} ({site.odsCode})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedSiteId && (
        <div className="grid gap-6 md:grid-cols-2">
          {CONNECTORS.map((connector) => {
            const status = getConnectorStatus(connector.type);
            const lastRefresh = getConnectorRefresh(connector.type);

            return (
              <Card key={connector.type} className="card-brand" data-testid={`connectors-card-${connector.type.toLowerCase()}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{connector.name}</CardTitle>
                    {status === 'CONNECTED' && (
                      <Badge className="bg-green-500">
                        <Check className="h-3 w-3 mr-1" />
                        OK
                      </Badge>
                    )}
                    {status === 'MANUAL' && (
                      <Badge className="bg-amber-500">Manual</Badge>
                    )}
                    {status === 'OFF' && (
                      <Badge variant="outline">
                        <X className="h-3 w-3 mr-1" />
                        Off
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{connector.description}</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label className="text-xs">Mode</Label>
                    <Select 
                      value={status} 
                      onValueChange={(value) => handleModeChange(connector.type, value)}
                      data-testid="connector-mode"
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CONNECTED">On (Auto)</SelectItem>
                        <SelectItem value="MANUAL">Manual</SelectItem>
                        <SelectItem value="OFF">Off</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {status === 'MANUAL' && (
                    <div>
                      <Label className="text-xs">Upload CSV</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          type="file"
                          accept=".csv"
                          className="flex-1"
                          data-testid="connector-upload"
                        />
                        <Button size="sm" variant="outline">
                          <Upload className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        CSV format: week_start, site_ods, metrics...
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="text-xs text-slate-600">
                      {lastRefresh ? (
                        <>Last refresh: {lastRefresh}</>
                      ) : (
                        <>Never refreshed</>
                      )}
                    </div>
                    {status !== 'OFF' && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        data-testid="connector-refresh"
                      >
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Refresh
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
