import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Plus, RefreshCw, Trash2, Building2, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SitesTabProps {
  onSetActive?: (site: any) => void;
  showSetActiveButton?: boolean;
}

export function SitesTab({ onSetActive, showSetActiveButton = false }: SitesTabProps = {}) {
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [odsCode, setOdsCode] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [odsData, setOdsData] = useState<any>(null);
  const [isManual, setIsManual] = useState(false);
  const [manualData, setManualData] = useState({
    name: "",
    address: "",
    postcode: "",
    icbCode: "",
    pcnCode: "",
    listSize: "",
    imdDecile: ""
  });

  const { data: sites = { data: [] }, isLoading } = useQuery<{ data: any[] }>({
    queryKey: ['/api/sites'],
  });

  const createSiteMutation = useMutation({
    mutationFn: (data: any) => {
      console.log('Creating site with data:', data);
      return apiRequest('POST', '/api/sites', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
      setIsAddDialogOpen(false);
      resetForm();
      toast({ title: "Site added successfully" });
    },
    onError: (error: any) => {
      console.error('Site creation error:', error);
      let message = "Failed to add site";
      
      // Extract more specific error message if available
      if (error?.message) {
        try {
          // Try to parse JSON error response
          const parts = error.message.split(': ');
          if (parts.length > 1) {
            const jsonPart = parts.slice(1).join(': ');
            const errorObj = JSON.parse(jsonPart);
            message = errorObj.message || message;
          } else {
            message = error.message;
          }
        } catch {
          message = error.message;
        }
      }
      
      toast({ title: message, variant: "destructive" });
    }
  });

  const deleteSiteMutation = useMutation({
    mutationFn: (id: string) => apiRequest('DELETE', `/api/sites/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
      toast({ title: "Site removed successfully" });
    },
    onError: () => {
      toast({ title: "Failed to remove site", variant: "destructive" });
    }
  });

  const toggleScopeMutation = useMutation({
    mutationFn: ({ siteId, inScope }: { siteId: string; inScope: boolean }) =>
      apiRequest('PATCH', `/api/site/${siteId}`, { inDeploymentScope: inScope }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sites'] });
    },
    onError: () => {
      toast({ title: "Failed to update deployment scope", variant: "destructive" });
    }
  });

  const handleODSLookup = async () => {
    if (!odsCode.trim()) {
      toast({ title: "Please enter an ODS code", variant: "destructive" });
      return;
    }

    setIsLookingUp(true);
    try {
      const response = await fetch(`/api/ods-lookup/${odsCode}`, { credentials: 'include' });
      const result = await response.json();
      
      if (result.success) {
        setOdsData(result.data);
        setIsManual(false);
      } else {
        toast({ title: result.message });
        setIsManual(true);
        setManualData({ ...manualData, name: "" });
      }
    } catch (error) {
      toast({ title: "Lookup failed. Enter details manually.", variant: "destructive" });
      setIsManual(true);
    } finally {
      setIsLookingUp(false);
    }
  };

  const handleCreateSite = () => {
    const siteData = isManual ? {
      odsCode,
      name: manualData.name,
      address: manualData.address || null,
      postcode: manualData.postcode || null,
      icbCode: manualData.icbCode || null,
      pcnCode: manualData.pcnCode || null,
      listSize: manualData.listSize ? parseInt(manualData.listSize, 10) : null,
      imdDecile: manualData.imdDecile ? parseInt(manualData.imdDecile, 10) : null,
      isManual: true
    } : {
      ...odsData,
      isManual: false
    };

    createSiteMutation.mutate(siteData);
  };

  const resetForm = () => {
    setOdsCode("");
    setOdsData(null);
    setIsManual(false);
    setManualData({
      name: "",
      address: "",
      postcode: "",
      icbCode: "",
      pcnCode: "",
      listSize: "",
      imdDecile: ""
    });
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading sites...</div>;
  }

  if (sites.data && sites.data.length === 0) {
    return (
      <Card className="card-brand">
        <CardContent className="p-12 text-center">
          <Building2 className="h-16 w-16 mx-auto mb-4 text-[#3E4DE5] opacity-50" />
          <h3 className="text-lg font-semibold mb-2">No sites yet</h3>
          <p className="text-sm text-slate-600 mb-6">
            Add your ODS code to get started
          </p>
          <Button 
            onClick={() => setIsAddDialogOpen(true)}
            className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
            data-testid="add-ods"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Site by ODS
          </Button>
        </CardContent>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Site by ODS Code</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label>ODS Code</Label>
                  <Input
                    value={odsCode}
                    onChange={(e) => setOdsCode(e.target.value.toUpperCase())}
                    placeholder="e.g. A12345"
                    data-testid="input-ods-code"
                  />
                </div>
                <Button
                  onClick={handleODSLookup}
                  disabled={isLookingUp}
                  className="mt-6"
                  data-testid="button-lookup-ods"
                >
                  {isLookingUp ? "Looking up..." : "Lookup"}
                </Button>
              </div>

              {odsData && !isManual && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-sm font-medium text-green-800 mb-2">Found!</p>
                  <p className="text-sm text-green-700">{odsData.name}</p>
                  <p className="text-sm text-green-600">{odsData.address}</p>
                  <p className="text-sm text-green-600">{odsData.postcode}</p>
                </div>
              )}

              {isManual && (
                <div className="space-y-3">
                  <p className="text-sm text-amber-600">ODS lookup failed. Please enter details manually:</p>
                  <div>
                    <Label>Practice Name</Label>
                    <Input
                      value={manualData.name}
                      onChange={(e) => setManualData({ ...manualData, name: e.target.value })}
                      placeholder="e.g. Main Street Surgery"
                    />
                  </div>
                  <div>
                    <Label>Address</Label>
                    <Input
                      value={manualData.address}
                      onChange={(e) => setManualData({ ...manualData, address: e.target.value })}
                      placeholder="e.g. 123 Main Street, London"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label>Postcode</Label>
                      <Input
                        value={manualData.postcode}
                        onChange={(e) => setManualData({ ...manualData, postcode: e.target.value })}
                        placeholder="e.g. SW1A 1AA"
                      />
                    </div>
                    <div>
                      <Label>IMD Decile</Label>
                      <Input
                        type="number"
                        value={manualData.imdDecile}
                        onChange={(e) => setManualData({ ...manualData, imdDecile: e.target.value })}
                        placeholder="1-10"
                        min="1"
                        max="10"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => {
                setIsAddDialogOpen(false);
                resetForm();
              }}>
                Cancel
              </Button>
              <Button
                onClick={handleCreateSite}
                disabled={!odsCode || (!odsData && !manualData.name)}
                className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
              >
                Add Site
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Card>
    );
  }

  return (
    <>
      <Card className="card-brand">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Sites</CardTitle>
          <Button 
            onClick={() => setIsAddDialogOpen(true)}
            size="sm"
            className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
            data-testid="add-ods"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Site
          </Button>
        </CardHeader>
        <CardContent>
          <Table data-testid="sites-table">
            <TableHeader>
              <TableRow>
                <TableHead>ODS Code</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Address</TableHead>
                <TableHead>Postcode</TableHead>
                <TableHead>In Scope</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sites.data?.map((site: any) => (
                <TableRow key={site.id}>
                  <TableCell className="font-medium">{site.odsCode}</TableCell>
                  <TableCell>{site.name}</TableCell>
                  <TableCell>{site.address || '-'}</TableCell>
                  <TableCell>{site.postcode || '-'}</TableCell>
                  <TableCell>
                    <Switch
                      checked={site.inDeploymentScope || false}
                      onCheckedChange={(checked) => toggleScopeMutation.mutate({ siteId: site.id, inScope: checked })}
                      data-testid={`switch-scope-${site.odsCode}`}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {showSetActiveButton && onSetActive && (
                        <Button 
                          size="sm" 
                          variant="default"
                          onClick={() => onSetActive(site)}
                          className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
                          data-testid={`button-set-active-${site.odsCode}`}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Set Active
                        </Button>
                      )}
                      <Button size="sm" variant="outline" data-testid="refresh-ods">
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => deleteSiteMutation.mutate(site.odsCode)}
                        data-testid={`button-delete-site-${site.odsCode}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Site by ODS Code</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label>ODS Code</Label>
                <Input
                  value={odsCode}
                  onChange={(e) => setOdsCode(e.target.value.toUpperCase())}
                  placeholder="e.g. A12345"
                  data-testid="input-ods-code"
                />
              </div>
              <Button
                onClick={handleODSLookup}
                disabled={isLookingUp}
                className="mt-6"
                data-testid="button-lookup-ods"
              >
                {isLookingUp ? "Looking up..." : "Lookup"}
              </Button>
            </div>

            {odsData && !isManual && (
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm font-medium text-green-800 mb-2">Found!</p>
                <p className="text-sm text-green-700">{odsData.name}</p>
                <p className="text-sm text-green-600">{odsData.address}</p>
                <p className="text-sm text-green-600">{odsData.postcode}</p>
              </div>
            )}

            {isManual && (
              <div className="space-y-3">
                <p className="text-sm text-amber-600">ODS lookup failed. Please enter details manually:</p>
                <div>
                  <Label>Practice Name</Label>
                  <Input
                    value={manualData.name}
                    onChange={(e) => setManualData({ ...manualData, name: e.target.value })}
                    placeholder="e.g. Main Street Surgery"
                  />
                </div>
                <div>
                  <Label>Address</Label>
                  <Input
                    value={manualData.address}
                    onChange={(e) => setManualData({ ...manualData, address: e.target.value })}
                    placeholder="e.g. 123 Main Street, London"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Postcode</Label>
                    <Input
                      value={manualData.postcode}
                      onChange={(e) => setManualData({ ...manualData, postcode: e.target.value })}
                      placeholder="e.g. SW1A 1AA"
                    />
                  </div>
                  <div>
                    <Label>IMD Decile</Label>
                    <Input
                      type="number"
                      value={manualData.imdDecile}
                      onChange={(e) => setManualData({ ...manualData, imdDecile: e.target.value })}
                      placeholder="1-10"
                      min="1"
                      max="10"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setIsAddDialogOpen(false);
              resetForm();
            }}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateSite}
              disabled={!odsCode || (!odsData && !manualData.name)}
              className="bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white"
            >
              Add Site
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
