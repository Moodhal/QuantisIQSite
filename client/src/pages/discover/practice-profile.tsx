import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useActiveSite } from "@/context/ActiveSiteContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Building2, MapPin, AlertCircle } from "lucide-react";
import { SitesTab } from "@/components/app/settings/SitesTab";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function PracticeProfilePage() {
  const [, setLocation] = useLocation();
  const { activeSite, setActiveSite } = useActiveSite();
  const { toast } = useToast();
  
  const [editingPCN, setEditingPCN] = useState(false);
  const [pcnCode, setPcnCode] = useState("");
  const [pcnName, setPcnName] = useState("");
  const [icbCode, setIcbCode] = useState("");
  const [icbName, setIcbName] = useState("");
  
  const { data: user, isLoading: userLoading } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  const { data: sites } = useQuery<{ data: any[] }>({
    queryKey: ['/api/sites'],
  });

  const updateSiteMutation = useMutation({
    mutationFn: (data: { odsCode: string; pcnCode?: string; pcnName?: string; icbCode?: string; icbName?: string }) => 
      apiRequest('PUT', `/api/sites/${data.odsCode}`, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
      
      // Update active site context with new PCN/ICB values
      if (activeSite && activeSite.odsCode === variables.odsCode) {
        setActiveSite({
          ...activeSite,
          pcnCode: variables.pcnCode,
          pcnName: variables.pcnName,
          icbCode: variables.icbCode,
          icbName: variables.icbName,
        });
      }
      
      toast({ title: "Site updated successfully" });
      setEditingPCN(false);
    },
    onError: () => {
      toast({ title: "Failed to update site", variant: "destructive" });
    },
  });

  const handleSetActive = (site: any) => {
    setActiveSite({
      odsCode: site.odsCode,
      name: site.name,
      pcnCode: site.pcnCode,
      pcnName: site.pcnName,
      icbCode: site.icbCode,
      icbName: site.icbName,
    });
    toast({ title: `Active site set to ${site.name}` });
  };

  const handleSavePCNICB = () => {
    if (!activeSite) return;
    
    updateSiteMutation.mutate({
      odsCode: activeSite.odsCode,
      pcnCode: pcnCode || undefined,
      pcnName: pcnName || undefined,
      icbCode: icbCode || undefined,
      icbName: icbName || undefined,
    });
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  // Wait for auth query to settle before redirecting
  if (userLoading) {
    return null;
  }

  if (!user?.user) {
    setLocation('/login');
    return null;
  }

  return (
    <AppShell user={user.user} onLogout={handleLogout}>
      <div className="p-6 space-y-6">
        <div>
          <Breadcrumbs items={[{ label: "Discover", path: "/discover/overview" }, { label: "Practice Profile" }]} />
          <h1 className="text-2xl font-semibold mt-2 mb-2">Practice Profile</h1>
          <p className="text-muted-foreground">Manage your practice sites and set your active working context</p>
        </div>

        {/* Active Site Banner */}
        {activeSite ? (
          <Alert className="bg-gradient-to-r from-[#3E4DE5]/10 to-[#00C6C6]/10 border-[#3E4DE5]/20">
            <Building2 className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <div className="flex-1">
                <div className="font-semibold">Active Site: {activeSite.name} ({activeSite.odsCode})</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {activeSite.pcnName || activeSite.pcnCode ? (
                    <span>PCN: {activeSite.pcnName || activeSite.pcnCode}</span>
                  ) : (
                    <span className="text-amber-600">⚠ PCN not set</span>
                  )}
                  {" · "}
                  {activeSite.icbName || activeSite.icbCode ? (
                    <span>ICB: {activeSite.icbName || activeSite.icbCode}</span>
                  ) : (
                    <span className="text-amber-600">⚠ ICB not set</span>
                  )}
                </div>
              </div>
              {(!activeSite.pcnCode || !activeSite.icbCode) && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditingPCN(true);
                    setPcnCode(activeSite.pcnCode || "");
                    setPcnName(activeSite.pcnName || "");
                    setIcbCode(activeSite.icbCode || "");
                    setIcbName(activeSite.icbName || "");
                  }}
                >
                  Set PCN/ICB
                </Button>
              )}
            </AlertDescription>
          </Alert>
        ) : (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No active site selected. Please set an active site below to begin working.
            </AlertDescription>
          </Alert>
        )}

        {/* PCN/ICB Override Form */}
        {editingPCN && activeSite && (
          <Card>
            <CardHeader>
              <CardTitle>Set PCN/ICB Details</CardTitle>
              <CardDescription>
                If ODS lookup didn't populate these, enter them manually for {activeSite.name}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>PCN Code</Label>
                  <Input
                    value={pcnCode}
                    onChange={(e) => setPcnCode(e.target.value)}
                    placeholder="e.g. U12345"
                  />
                </div>
                <div>
                  <Label>PCN Name</Label>
                  <Input
                    value={pcnName}
                    onChange={(e) => setPcnName(e.target.value)}
                    placeholder="e.g. North West London PCN"
                  />
                </div>
                <div>
                  <Label>ICB Code</Label>
                  <Input
                    value={icbCode}
                    onChange={(e) => setIcbCode(e.target.value)}
                    placeholder="e.g. QRV"
                  />
                </div>
                <div>
                  <Label>ICB Name</Label>
                  <Input
                    value={icbName}
                    onChange={(e) => setIcbName(e.target.value)}
                    placeholder="e.g. North West London ICB"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSavePCNICB}
                  disabled={updateSiteMutation.isPending}
                >
                  {updateSiteMutation.isPending ? "Saving..." : "Save"}
                </Button>
                <Button variant="outline" onClick={() => setEditingPCN(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Organization Details */}
        {user.user.org && (
          <Card>
            <CardHeader>
              <CardTitle>Organization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{user.user.org.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {sites?.data?.length || 0} site(s) configured
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Sites Management */}
        <SitesTab 
          onSetActive={handleSetActive}
          showSetActiveButton={true}
        />
      </div>
    </AppShell>
  );
}
