import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw, Upload, Database, Activity, Smartphone, Star, ThumbsUp, Users, MapPin } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Connector } from "@shared/schema";

const CONNECTOR_INFO = {
  GPAD: {
    name: "GPAD",
    description: "GP Access Data - appointments and online activity",
    icon: Activity,
    csvSpec: "week_start, site_ods, total_appts, online_appts",
  },
  NHS_APP: {
    name: "NHS App",
    description: "NHS App uptake percentage",
    icon: Smartphone,
    csvSpec: "week_start, site_ods, registered_pct",
  },
  QOF: {
    name: "QOF",
    description: "Quality & Outcomes Framework score",
    icon: Star,
    csvSpec: "week_start, site_ods, qof_score",
  },
  FFT: {
    name: "Friends & Family",
    description: "Friends & Family Test (% recommend)",
    icon: ThumbsUp,
    csvSpec: "week_start, site_ods, recommend_pct",
  },
  GPPS: {
    name: "GPPS",
    description: "GP Patient Survey access score",
    icon: Users,
    csvSpec: "week_start, site_ods, access_score",
  },
  IMD: {
    name: "IMD",
    description: "Index of Multiple Deprivation (static)",
    icon: MapPin,
    csvSpec: "N/A - calculated from postcode",
  },
};

interface ConnectorCardProps {
  connector?: Connector;
  type: keyof typeof CONNECTOR_INFO;
  siteId: string;
}

function ConnectorCard({ connector, type, siteId }: ConnectorCardProps) {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<any[] | null>(null);
  const { toast } = useToast();
  
  const info = CONNECTOR_INFO[type];
  const Icon = info.icon;

  const updateModeMutation = useMutation({
    mutationFn: async (mode: 'ON' | 'MANUAL' | 'OFF') => {
      if (connector) {
        const res = await apiRequest("PATCH", `/api/connectors/${connector.id}`, { mode });
        return res.json();
      } else {
        const res = await apiRequest("POST", "/api/connectors", { siteId, type, mode });
        return res.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/connectors"] });
      toast({
        title: "Mode Updated",
        description: `${info.name} connector mode has been updated.`,
      });
    },
  });

  const refreshMutation = useMutation({
    mutationFn: async () => {
      if (!connector) return;
      const res = await apiRequest("POST", `/api/connectors/${connector.id}/refresh`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/connectors"] });
      toast({
        title: "Refreshed",
        description: `${info.name} data has been updated.`,
      });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      if (!connector) return;
      const formData = new FormData();
      formData.append('file', file);
      
      // Use fetch directly for FormData uploads
      const res = await fetch(`/api/connectors/${connector.id}/upload`, {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || res.statusText);
      }
      
      return res.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/connectors"] });
      setCsvPreview(data.preview);
      toast({
        title: "CSV Uploaded",
        description: `${info.name} data has been imported successfully.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
    }
  };

  const handleUpload = () => {
    if (csvFile) {
      uploadMutation.mutate(csvFile);
    }
  };

  const getStatusBadge = () => {
    if (!connector || connector.mode === 'OFF') {
      return <Badge variant="outline">Off</Badge>;
    }
    if (connector.mode === 'MANUAL') {
      return <Badge variant="secondary">Manual</Badge>;
    }
    if (connector.status === 'CONNECTED') {
      return <Badge variant="default" className="bg-green-500">OK</Badge>;
    }
    return <Badge variant="destructive">Error</Badge>;
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleDateString('en-GB', { 
      day: '2-digit', 
      month: 'short', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <Card className="p-6" data-testid={`connector-card-${type.toLowerCase()}`}>
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold">{info.name}</h4>
              <p className="text-sm text-muted-foreground">{info.description}</p>
            </div>
          </div>
          {getStatusBadge()}
        </div>

        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor={`mode-${type}`}>Mode</Label>
            <Select
              value={connector?.mode || 'OFF'}
              onValueChange={(value) => updateModeMutation.mutate(value as any)}
              data-testid={`connector-mode-${type.toLowerCase()}`}
            >
              <SelectTrigger id={`mode-${type}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ON">On (Automatic)</SelectItem>
                <SelectItem value="MANUAL">Manual (CSV Upload)</SelectItem>
                <SelectItem value="OFF">Off</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {connector?.mode === 'ON' && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last refresh:</span>
                <span>{formatDate(connector.lastRefreshAt)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Next refresh:</span>
                <span>{formatDate(connector.nextRefreshAt)}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => refreshMutation.mutate()}
                disabled={refreshMutation.isPending}
                data-testid={`connector-refresh-${type.toLowerCase()}`}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Now
              </Button>
            </div>
          )}

          {connector?.mode === 'MANUAL' && (
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor={`upload-${type}`}>Upload CSV</Label>
                <p className="text-xs text-muted-foreground">
                  Format: {info.csvSpec}
                </p>
                <input
                  id={`upload-${type}`}
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                  data-testid={`connector-upload-${type.toLowerCase()}`}
                />
              </div>
              {csvFile && (
                <Button
                  size="sm"
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending}
                  className="w-full"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload & Parse
                </Button>
              )}
              {csvPreview && csvPreview.length > 0 && (
                <div className="border rounded-lg p-3 bg-muted/50">
                  <p className="text-xs font-medium mb-2">Preview (first 5 rows):</p>
                  <div className="text-xs space-y-1">
                    {csvPreview.map((row, i) => (
                      <div key={i} className="font-mono">
                        {JSON.stringify(row)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export function DataSourcesTab() {
  const { data: sitesResponse } = useQuery<{ success: boolean; data: any[] }>({ queryKey: ["/api/sites"] });
  const sites = sitesResponse?.data || [];
  
  const { data: connectorsResponse } = useQuery<{ success: boolean; data: Connector[] }>({ queryKey: ["/api/connectors"] });
  const connectors = connectorsResponse?.data || [];

  const [selectedSiteId, setSelectedSiteId] = useState<string>("");

  const selectedSite = sites.find(s => s.id === selectedSiteId) || sites[0];
  const siteConnectors = connectors.filter(c => c.siteId === (selectedSite?.id || ''));

  const getConnector = (type: keyof typeof CONNECTOR_INFO) => {
    return siteConnectors.find(c => c.type === type);
  };

  if (sites.length === 0) {
    return (
      <Card className="p-8 text-center">
        <Database className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-lg font-semibold mb-2">No Sites Added</h3>
        <p className="text-sm text-muted-foreground">
          Add your first site in the Sites tab to configure data sources.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {sites.length > 1 && (
        <Card className="p-4">
          <div className="flex items-center gap-4">
            <Label htmlFor="site-select" className="text-sm font-medium whitespace-nowrap">
              Configure for:
            </Label>
            <Select value={selectedSite?.id} onValueChange={setSelectedSiteId}>
              <SelectTrigger id="site-select" className="max-w-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sites.map((site) => (
                  <SelectItem key={site.id} value={site.id}>
                    {site.name} ({site.odsCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {(Object.keys(CONNECTOR_INFO) as Array<keyof typeof CONNECTOR_INFO>).map((type) => (
          <ConnectorCard
            key={type}
            type={type}
            connector={getConnector(type)}
            siteId={selectedSite?.id || ''}
          />
        ))}
      </div>
    </div>
  );
}
