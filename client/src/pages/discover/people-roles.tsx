import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useActiveSite } from "@/context/ActiveSiteContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, TrendingUp, AlertCircle, Activity, Plus, CheckCircle, XCircle, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function PeopleRolesPage() {
  const [, setLocation] = useLocation();
  const { activeSite } = useActiveSite();
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState("analytics");
  const [matrixTab, setMatrixTab] = useState<'capabilities' | 'dispositions'>('capabilities');
  const [isAddStaffOpen, setIsAddStaffOpen] = useState(false);
  const { toast } = useToast();

  const { data: user, isLoading: userLoading } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  // Fetch ingest manifest to get available months
  const { data: manifest } = useQuery({
    queryKey: ['/api/admin/ingest/manifest'],
    queryFn: () => fetch('/api/admin/ingest/manifest', { credentials: 'include' }).then(r => r.json()),
  });

  const availableMonths = manifest?.files
    ?.filter((f: any) => f.canonicalPath?.includes('workforce'))
    ?.map((f: any) => f.canonicalPath?.match(/(\d{4}-\d{2})/)?.[1])
    ?.filter((m: string | undefined): m is string => !!m)
    ?.filter((m: string, i: number, arr: string[]) => arr.indexOf(m) === i)
    ?.sort()
    ?.reverse() || [];

  useEffect(() => {
    if (!selectedMonth && availableMonths.length > 0) {
      // Keep undefined to use "latest"
    }
  }, [selectedMonth, availableMonths.length]);

  // Workforce data queries
  const { data: workforceDetailed, isError: detailedError } = useQuery({
    queryKey: ['/api/workforce', activeSite?.odsCode, 'detailed', selectedMonth],
    queryFn: async () => {
      const url = selectedMonth 
        ? `/api/workforce/${activeSite?.odsCode}/detailed?month=${selectedMonth}`
        : `/api/workforce/${activeSite?.odsCode}/detailed`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) throw new Error('Workforce detailed data not found');
      return response.json();
    },
    enabled: !!activeSite?.odsCode,
    retry: 1,
  });

  const { data: workforceHigh, isLoading: highLoading, isError: highError } = useQuery({
    queryKey: ['/api/workforce', activeSite?.odsCode, 'high', selectedMonth],
    queryFn: async () => {
      const url = selectedMonth 
        ? `/api/workforce/${activeSite?.odsCode}/high?month=${selectedMonth}`
        : `/api/workforce/${activeSite?.odsCode}/high`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) throw new Error('Workforce data not found');
      return response.json();
    },
    enabled: !!activeSite?.odsCode,
    retry: 1,
  });

  const { data: workforceIndividual, isError: individualError } = useQuery({
    queryKey: ['/api/workforce', activeSite?.odsCode, 'individual', selectedMonth],
    queryFn: async () => {
      const url = selectedMonth 
        ? `/api/workforce/${activeSite?.odsCode}/individual?month=${selectedMonth}`
        : `/api/workforce/${activeSite?.odsCode}/individual`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) throw new Error('Workforce individual data not found');
      return response.json();
    },
    enabled: !!activeSite?.odsCode,
    retry: 1,
  });

  // New catalog queries
  const { data: staffData } = useQuery({
    queryKey: ['/api/staff'],
    enabled: activeTab === 'matrix',
  });

  const { data: capabilitiesData } = useQuery({
    queryKey: ['/api/catalog/capabilities'],
    enabled: activeTab === 'matrix',
  });

  const { data: dispositionsData } = useQuery({
    queryKey: ['/api/catalog/dispositions'],
    enabled: activeTab === 'matrix' && matrixTab === 'dispositions',
  });

  const { data: coverageData } = useQuery({
    queryKey: ['/api/coverage/dispositions'],
    enabled: activeTab === 'matrix' && matrixTab === 'dispositions',
  });

  const setCapabilityMutation = useMutation({
    mutationFn: async ({ staffId, capabilityId, level, authorised }: any) => {
      return apiRequest('POST', `/api/staff/${staffId}/capabilities`, {
        capabilityId,
        level,
        authorised,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/staff'] });
      toast({ title: "Capability updated" });
    },
    onError: () => {
      toast({ title: "Failed to update capability", variant: "destructive" });
    },
  });

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  if (userLoading) return null;
  if (!user?.user) {
    setLocation('/login');
    return null;
  }

  if (!activeSite) {
    return (
      <AppShell user={user.user} onLogout={handleLogout}>
        <div className="p-6">
          <Breadcrumbs items={[{ label: "Discover", path: "/discover/overview" }, { label: "People & Roles" }]} />
          <Alert variant="destructive" className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              No active site selected. Please select a site from the Practice Profile page.
            </AlertDescription>
          </Alert>
        </div>
      </AppShell>
    );
  }

  const listSize = workforceDetailed?.listSize || 0;
  const byGroup = workforceHigh?.byGroup || [];
  const byRole = workforceHigh?.byRole || [];
  const demographics = workforceIndividual?.demographics || {};

  const calculatePer1000 = (fte: number) => {
    return listSize > 0 ? ((fte / listSize) * 1000).toFixed(2) : '0.00';
  };

  const getGroupFTE = (groupName: string) => {
    const group = byGroup.find((g: any) => g.group?.toLowerCase().includes(groupName.toLowerCase()));
    return group?.fte || 0;
  };

  const gpFTE = getGroupFTE('gp');
  const nurseFTE = getGroupFTE('nurse');
  const dpcFTE = getGroupFTE('direct patient care');
  const adminFTE = getGroupFTE('admin');

  const chartData = byGroup
    .filter((g: any) => g.fte > 0)
    .map((g: any) => ({
      group: g.group,
      fte: g.fte,
      per1000: parseFloat(calculatePer1000(g.fte))
    }))
    .sort((a: any, b: any) => b.fte - a.fte)
    .slice(0, 8);

  const staff = (staffData || []) as any[];
  const capabilities = (capabilitiesData || []) as any[];
  const dispositions = (dispositionsData || []) as any[];
  const coverage = (coverageData || []) as any[];

  return (
    <AppShell user={user.user} onLogout={handleLogout}>
      <div className="p-6 space-y-6">
        <div>
          <Breadcrumbs 
            items={[
              { label: "Discover", path: "/discover/overview" }, 
              { label: "People & Roles" }
            ]} 
            data-testid="breadcrumbs-people-roles"
          />
          <div className="flex items-center justify-between mt-2 mb-2">
            <div>
              <h1 className="text-2xl font-semibold">People & Roles</h1>
              <p className="text-muted-foreground">Workforce capacity, composition, and capabilities matrix</p>
            </div>
            {activeTab === "analytics" && (
              <Select 
                value={selectedMonth || 'latest'} 
                onValueChange={(v) => setSelectedMonth(v === 'latest' ? undefined : v)}
                disabled={availableMonths.length === 0}
              >
                <SelectTrigger className="w-48" data-testid="select-month">
                  <SelectValue placeholder="Select month" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="latest">
                    Latest {availableMonths[0] ? `(${availableMonths[0]})` : ''}
                  </SelectItem>
                  {availableMonths.map((month: string) => (
                    <SelectItem key={month} value={month}>
                      {new Date(`${month}-01`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList data-testid="tabs-people-roles">
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <TrendingUp className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="matrix" data-testid="tab-matrix">
              <Shield className="h-4 w-4 mr-2" />
              Capabilities Matrix
            </TabsTrigger>
          </TabsList>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            {(detailedError || highError || individualError) ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="font-semibold">Workforce data not available</div>
                  <div className="text-sm mt-1">
                    No workforce data found for {activeSite.name} ({activeSite.odsCode}) in {selectedMonth || 'the latest dataset'}.
                  </div>
                </AlertDescription>
              </Alert>
            ) : (
              <Alert className="bg-gradient-to-r from-[#3E4DE5]/10 to-[#00C6C6]/10 border-[#3E4DE5]/20">
                <Activity className="h-4 w-4" />
                <AlertDescription>
                  <div className="font-semibold">{activeSite.name} ({activeSite.odsCode})</div>
                  <div className="text-sm text-muted-foreground">
                    List Size: {listSize.toLocaleString()} · Dataset: {workforceHigh?.month || 'Latest'}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card data-testid="card-fte-gp">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">GPs</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-gp-per1000">
                    {calculatePer1000(gpFTE)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    per 1,000 patients ({gpFTE.toFixed(2)} FTE)
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-fte-nurse">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Nurses</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-nurse-per1000">
                    {calculatePer1000(nurseFTE)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    per 1,000 patients ({nurseFTE.toFixed(2)} FTE)
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-fte-dpc">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Direct Patient Care</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-dpc-per1000">
                    {calculatePer1000(dpcFTE)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    per 1,000 patients ({dpcFTE.toFixed(2)} FTE)
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-fte-admin">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Admin/Non-Clinical</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-admin-per1000">
                    {calculatePer1000(adminFTE)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    per 1,000 patients ({adminFTE.toFixed(2)} FTE)
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-[#3E4DE5]" />
                  Workforce by Staff Group
                </CardTitle>
                <CardDescription>
                  Full-Time Equivalent (FTE) distribution across staff groups
                </CardDescription>
              </CardHeader>
              <CardContent>
                {highLoading ? (
                  <div className="h-80 flex items-center justify-center text-muted-foreground">
                    Loading chart data...
                  </div>
                ) : highError ? (
                  <div className="h-80 flex flex-col items-center justify-center text-muted-foreground">
                    <AlertCircle className="h-12 w-12 mb-4 text-amber-600" />
                    <p>No workforce data available</p>
                  </div>
                ) : chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="group" 
                        angle={-45} 
                        textAnchor="end" 
                        height={120}
                        tick={{ fontSize: 12 }}
                      />
                      <YAxis />
                      <RechartsTooltip />
                      <Legend />
                      <Bar dataKey="fte" fill="#3E4DE5" name="FTE" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-80 flex items-center justify-center text-muted-foreground">
                    No workforce data available
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-[#00C6C6]" />
                  Detailed Workforce by Role
                </CardTitle>
                <CardDescription>
                  Breakdown of all roles within staff groups
                </CardDescription>
              </CardHeader>
              <CardContent>
                {byRole.length > 0 ? (
                  <div className="overflow-auto max-h-96">
                    <table className="w-full text-sm">
                      <thead className="sticky top-0 bg-background border-b">
                        <tr>
                          <th className="text-left p-2">Staff Group</th>
                          <th className="text-left p-2">Role</th>
                          <th className="text-right p-2">FTE</th>
                          <th className="text-right p-2">Per 1,000</th>
                        </tr>
                      </thead>
                      <tbody>
                        {byRole
                          .sort((a: any, b: any) => b.fte - a.fte)
                          .map((r: any, idx: number) => (
                            <tr key={idx} className="border-b hover-elevate" data-testid={`row-role-${idx}`}>
                              <td className="p-2 text-muted-foreground">{r.staffGroup}</td>
                              <td className="p-2 font-medium">{r.role}</td>
                              <td className="p-2 text-right" data-testid={`text-fte-${idx}`}>
                                {r.fte.toFixed(2)}
                              </td>
                              <td className="p-2 text-right text-muted-foreground">
                                {calculatePer1000(r.fte)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    No role data available
                  </div>
                )}
              </CardContent>
            </Card>

            {Object.keys(demographics).length > 0 && (
              <div>
                <h2 className="text-lg font-semibold mb-4">National Workforce Demographics</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Object.entries(demographics).slice(0, 6).map(([group, stats]: [string, any]) => (
                    <Card key={group} data-testid={`card-demographics-${group.replace(/\s+/g, '-').toLowerCase()}`}>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">{group}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Female</span>
                          <span className="text-sm font-medium">{stats.femalePct}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm text-muted-foreground">Age 60+</span>
                          <span className="text-sm font-medium">{stats.fte60plusPct}%</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Note: Demographics are national-level averages, not practice-specific
                </p>
              </div>
            )}
          </TabsContent>

          {/* Capabilities Matrix Tab */}
          <TabsContent value="matrix" className="space-y-6">
            <div className="flex items-center justify-between">
              <Tabs value={matrixTab} onValueChange={(v) => setMatrixTab(v as any)} className="w-full">
                <TabsList>
                  <TabsTrigger value="capabilities" data-testid="tab-capabilities">
                    Capabilities Matrix
                  </TabsTrigger>
                  <TabsTrigger value="dispositions" data-testid="tab-dispositions">
                    Dispositions Coverage
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <Button onClick={() => setIsAddStaffOpen(true)} size="sm" data-testid="button-add-staff">
                <Plus className="h-4 w-4 mr-2" />
                Add Staff
              </Button>
            </div>

            {matrixTab === 'capabilities' ? (
              <Card data-testid="card-capabilities-matrix">
                <CardHeader>
                  <CardTitle>Capabilities Matrix</CardTitle>
                  <CardDescription>
                    {staff.length} staff members · {capabilities.length} capabilities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {staff.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      No staff members yet. Add staff to begin tracking capabilities.
                    </div>
                  ) : (
                    <div className="text-sm">
                      <p className="mb-4 text-muted-foreground">
                        Capabilities matrix displays staff competency levels (0=None, 1=Training, 2=Competent) and authorization status.
                        Full interactive matrix view coming soon.
                      </p>
                      <div className="border rounded-md p-4">
                        <div className="space-y-2">
                          {staff.map((s: any) => (
                            <div key={s.id} className="flex items-center gap-2 border-b pb-2" data-testid={`staff-${s.id}`}>
                              <Badge>{s.roleCode}</Badge>
                              <span className="font-medium">{s.fullName}</span>
                              <span className="text-xs text-muted-foreground ml-auto">
                                {s.active ? 'Active' : 'Inactive'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card data-testid="card-dispositions-coverage">
                <CardHeader>
                  <CardTitle>Dispositions Coverage</CardTitle>
                  <CardDescription>
                    {dispositions.length} dispositions · Coverage by active staff
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {coverage.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      No coverage data available
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {coverage.map((disp: any) => (
                        <div 
                          key={disp.code} 
                          className="flex items-center gap-3 border rounded-md p-3 hover-elevate"
                          data-testid={`disposition-${disp.code}`}
                        >
                          {disp.covered ? (
                            <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" data-testid={`icon-covered-${disp.code}`} />
                          ) : (
                            <XCircle className="h-5 w-5 text-amber-600 flex-shrink-0" data-testid={`icon-uncovered-${disp.code}`} />
                          )}
                          <div className="flex-1">
                            <div className="font-medium">{disp.label}</div>
                            <div className="text-xs text-muted-foreground">
                              {disp.covered ? (
                                <span data-testid={`text-coverage-${disp.code}`}>
                                  Covered by {disp.coveringStaff.length} staff member{disp.coveringStaff.length !== 1 ? 's' : ''}
                                </span>
                              ) : (
                                <span data-testid={`text-missing-${disp.code}`} className="text-amber-600">
                                  Missing: {disp.missingCapabilities.join(', ')}
                                </span>
                              )}
                            </div>
                          </div>
                          <Badge variant={disp.covered ? "default" : "destructive"} className="text-xs">
                            {disp.code}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <AddStaffDialog 
        open={isAddStaffOpen} 
        onOpenChange={setIsAddStaffOpen}
      />
    </AppShell>
  );
}

// Simple Add Staff Dialog for new catalog system
function AddStaffDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { toast } = useToast();
  const [fullName, setFullName] = useState("");
  const [roleCode, setRoleCode] = useState("");

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest('POST', '/api/staff', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/staff'] });
      toast({ title: "Staff member added" });
      setFullName("");
      setRoleCode("");
      onOpenChange(false);
    },
    onError: () => {
      toast({ title: "Failed to add staff member", variant: "destructive" });
    },
  });

  const handleSave = () => {
    if (!fullName.trim() || !roleCode.trim()) {
      toast({ title: "Name and role code are required", variant: "destructive" });
      return;
    }
    createMutation.mutate({ fullName, roleCode, tags: [], active: true });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-add-staff">
        <DialogHeader>
          <DialogTitle>Add Staff Member</DialogTitle>
          <DialogDescription>
            Add a new staff member to track their capabilities
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Dr. Sarah Johnson"
              data-testid="input-fullname"
            />
          </div>
          <div>
            <Label htmlFor="roleCode">Role Code</Label>
            <Select value={roleCode} onValueChange={setRoleCode}>
              <SelectTrigger id="roleCode" data-testid="select-role-code">
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GP">GP</SelectItem>
                <SelectItem value="PN">Practice Nurse</SelectItem>
                <SelectItem value="HCA">Healthcare Assistant</SelectItem>
                <SelectItem value="PM">Practice Manager</SelectItem>
                <SelectItem value="ADMIN">Administrator</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} data-testid="button-cancel">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={createMutation.isPending} data-testid="button-save">
            {createMutation.isPending ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
