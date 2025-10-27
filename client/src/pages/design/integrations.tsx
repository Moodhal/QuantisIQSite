import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Database, RefreshCw, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function IntegrationsPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: user } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  // Fetch ingest manifest
  const { data: manifest, isLoading: manifestLoading } = useQuery({
    queryKey: ['/api/admin/ingest/manifest'],
    queryFn: () => fetch('/api/admin/ingest/manifest', { credentials: 'include' }).then(r => r.json()),
  });

  // Rescan mutation
  const rescanMutation = useMutation({
    mutationFn: () => apiRequest('POST', '/api/admin/ingest/rescan', {}),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/ingest/manifest'] });
      toast({ 
        title: "Dataset rescan complete",
        description: `Imported: ${data.imported}, Failed: ${data.failed}`
      });
    },
    onError: () => {
      toast({ title: "Rescan failed", variant: "destructive" });
    },
  });

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  if (!user?.user) {
    setLocation('/login');
    return null;
  }

  // Organize datasets by type
  const workforceFiles = manifest?.files?.filter((f: any) => 
    f.canonicalPath?.includes('workforce')
  ) || [];
  
  const gparFiles = manifest?.files?.filter((f: any) => 
    f.canonicalPath?.includes('gpar')
  ) || [];
  
  const odsFiles = manifest?.files?.filter((f: any) => 
    f.canonicalPath?.includes('ods')
  ) || [];

  const ocFiles = manifest?.files?.filter((f: any) => 
    f.canonicalPath?.includes('oc')
  ) || [];

  // Extract unique months
  const extractMonths = (files: any[]) => {
    const months = new Set<string>();
    files.forEach(f => {
      const match = f.canonicalPath?.match(/(\d{4}-\d{2})/);
      if (match) months.add(match[1]);
    });
    return Array.from(months).sort().reverse();
  };

  const workforceMonths = extractMonths(workforceFiles);
  const gparMonths = extractMonths(gparFiles);

  return (
    <AppShell user={user.user} onLogout={handleLogout}>
      <div className="p-6 space-y-6">
        <div>
          <Breadcrumbs 
            items={[
              { label: "Design", path: "/design/integrations" }, 
              { label: "Integrations" }
            ]} 
            data-testid="breadcrumbs-integrations"
          />
          <div className="flex items-center justify-between mt-2 mb-2">
            <div>
              <h1 className="text-2xl font-semibold">Data Integrations</h1>
              <p className="text-muted-foreground">Public NHS datasets and external connectors</p>
            </div>
            <Button
              onClick={() => rescanMutation.mutate()}
              disabled={rescanMutation.isPending}
              data-testid="button-rescan"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${rescanMutation.isPending ? 'animate-spin' : ''}`} />
              {rescanMutation.isPending ? 'Rescanning...' : 'Re-scan Datasets'}
            </Button>
          </div>
        </div>

        {/* Last Scan Alert */}
        {manifest?.lastScan && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Last scan: {new Date(manifest.lastScan).toLocaleString()} · 
              Imported: {manifest.files?.length || 0} files
            </AlertDescription>
          </Alert>
        )}

        {/* NHSE Datasets */}
        <div>
          <h2 className="text-lg font-semibold mb-4">NHS England Public Datasets</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Workforce Dataset */}
            <Card data-testid="card-dataset-workforce">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Database className="h-4 w-4 text-[#3E4DE5]" />
                  Workforce
                  {workforceFiles.length > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 ml-auto" data-testid="icon-workforce-status" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600 ml-auto" />
                  )}
                </CardTitle>
                <CardDescription>
                  Practice-level workforce data (detailed, high-level, individual)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Files Found</span>
                  <span className="font-medium" data-testid="text-workforce-files">{workforceFiles.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Months Available</span>
                  <span className="font-medium" data-testid="text-workforce-months">
                    {workforceMonths.length > 0 ? workforceMonths.join(', ') : 'None'}
                  </span>
                </div>
                {workforceMonths.length > 0 && (
                  <div className="text-xs text-muted-foreground mt-2">
                    Latest: {workforceMonths[0]}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* GPAR Dataset */}
            <Card data-testid="card-dataset-gpar">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Database className="h-4 w-4 text-[#00C6C6]" />
                  GPAR (Appointments)
                  {gparFiles.length > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 ml-auto" data-testid="icon-gpar-status" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600 ml-auto" />
                  )}
                </CardTitle>
                <CardDescription>
                  General Practice Appointment Records crosstabs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Files Found</span>
                  <span className="font-medium" data-testid="text-gpar-files">{gparFiles.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Months Available</span>
                  <span className="font-medium" data-testid="text-gpar-months">
                    {gparMonths.length > 0 ? gparMonths.join(', ') : 'None'}
                  </span>
                </div>
                {gparMonths.length > 0 && (
                  <div className="text-xs text-muted-foreground mt-2">
                    Latest: {gparMonths[0]}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* ODS Dataset */}
            <Card data-testid="card-dataset-ods">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Database className="h-4 w-4 text-[#3E4DE5]" />
                  ODS (epraccur)
                  {odsFiles.length > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 ml-auto" data-testid="icon-ods-status" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600 ml-auto" />
                  )}
                </CardTitle>
                <CardDescription>
                  Organisation Data Service practice listings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Files Found</span>
                  <span className="font-medium" data-testid="text-ods-files">{odsFiles.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Type</span>
                  <span className="font-medium">Current practices snapshot</span>
                </div>
                {odsFiles.length > 0 && (
                  <div className="text-xs text-muted-foreground mt-2">
                    Contains practice addresses, phone numbers, status codes
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Online Consultations */}
            <Card data-testid="card-dataset-oc">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Database className="h-4 w-4 text-[#00C6C6]" />
                  Online Consultations
                  {ocFiles.length > 0 ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 ml-auto" />
                  ) : (
                    <XCircle className="h-4 w-4 text-amber-600 ml-auto" />
                  )}
                </CardTitle>
                <CardDescription>
                  NHS Digital online consultation metrics
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Files Found</span>
                  <span className="font-medium">{ocFiles.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <span className="text-amber-600 text-sm">Coming soon</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Dataset Files Table */}
        {manifest?.files && manifest.files.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Imported Files</CardTitle>
              <CardDescription>
                All successfully imported dataset files
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-auto max-h-96">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-background border-b">
                    <tr>
                      <th className="text-left p-2">Source File</th>
                      <th className="text-left p-2">Dataset Type</th>
                      <th className="text-left p-2">Canonical Path</th>
                    </tr>
                  </thead>
                  <tbody>
                    {manifest.files.map((file: any, idx: number) => (
                      <tr key={idx} className="border-b hover-elevate" data-testid={`row-file-${idx}`}>
                        <td className="p-2 text-muted-foreground text-xs truncate max-w-xs">
                          {file.sourceFile}
                        </td>
                        <td className="p-2 font-medium">{file.kind}</td>
                        <td className="p-2 text-sm" data-testid={`text-path-${idx}`}>
                          {file.canonicalPath}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
