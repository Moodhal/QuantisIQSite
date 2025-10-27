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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users, TrendingUp, AlertCircle, Activity, Plus, Upload, Download, Grid3x3, TableIcon, UserCircle, Briefcase, Award, XCircle, CheckCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { AddStaffDialog } from "@/components/app/AddStaffDialog";

export default function PeopleRolesPage() {
  const [, setLocation] = useLocation();
  const { activeSite } = useActiveSite();
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState("analytics");
  const [viewMode, setViewMode] = useState<'table' | 'matrix'>('table');
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const { data: user, isLoading: userLoading } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  // Fetch ingest manifest to get available months
  const { data: manifest } = useQuery({
    queryKey: ['/api/admin/ingest/manifest'],
    queryFn: () => fetch('/api/admin/ingest/manifest', { credentials: 'include' }).then(r => r.json()),
  });

  // Extract available workforce months from manifest
  const availableMonths = manifest?.files
    ?.filter((f: any) => f.canonicalPath?.includes('workforce'))
    ?.map((f: any) => f.canonicalPath?.match(/(\d{4}-\d{2})/)?.[1])
    ?.filter((m: string | undefined): m is string => !!m)
    ?.filter((m: string, i: number, arr: string[]) => arr.indexOf(m) === i) // unique
    ?.sort()
    ?.reverse() || [];

  // Staff Matrix queries
  const { data: staffMembers, isLoading: staffLoading } = useQuery({
    queryKey: ['/api/staff/members', activeSite?.odsCode],
    queryFn: async () => {
      const url = activeSite?.odsCode 
        ? `/api/staff/members?ods=${activeSite.odsCode}`
        : '/api/staff/members';
      return fetch(url, { credentials: 'include' }).then(r => r.json());
    },
    enabled: !!activeSite && activeTab === 'staff',
  });

  const { data: catalog } = useQuery({
    queryKey: ['/api/staff/catalog'],
    queryFn: () => fetch('/api/staff/catalog', { credentials: 'include' }).then(r => r.json()),
    enabled: activeTab === 'staff',
  });

  const { data: matrix } = useQuery({
    queryKey: ['/api/staff/matrix', activeSite?.odsCode],
    queryFn: async () => {
      const url = activeSite?.odsCode
        ? `/api/staff/matrix?ods=${activeSite.odsCode}`
        : '/api/staff/matrix';
      return fetch(url, { credentials: 'include' }).then(r => r.json());
    },
    enabled: !!activeSite && activeTab === 'staff' && viewMode === 'matrix',
  });

  // Auto-select latest month if not already selected (in useEffect to avoid render-time setState)
  useEffect(() => {
    if (!selectedMonth && availableMonths.length > 0) {
      // Keep selectedMonth as undefined to use "latest"
    }
  }, [selectedMonth, availableMonths.length]);

  // Fetch workforce detailed data (for list size)
  const { data: workforceDetailed, isError: detailedError } = useQuery({
    queryKey: ['/api/workforce', activeSite?.odsCode, 'detailed', selectedMonth],
    queryFn: async () => {
      const url = selectedMonth 
        ? `/api/workforce/${activeSite?.odsCode}/detailed?month=${selectedMonth}`
        : `/api/workforce/${activeSite?.odsCode}/detailed`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) {
        throw new Error('Workforce detailed data not found');
      }
      return response.json();
    },
    enabled: !!activeSite?.odsCode,
    retry: 1,
  });

  // Fetch workforce high-level data (for FTE by group and role)
  const { data: workforceHigh, isLoading: highLoading, isError: highError } = useQuery({
    queryKey: ['/api/workforce', activeSite?.odsCode, 'high', selectedMonth],
    queryFn: async () => {
      const url = selectedMonth 
        ? `/api/workforce/${activeSite?.odsCode}/high?month=${selectedMonth}`
        : `/api/workforce/${activeSite?.odsCode}/high`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) {
        throw new Error('Workforce data not found');
      }
      return response.json();
    },
    enabled: !!activeSite?.odsCode,
    retry: 1,
  });

  // Fetch workforce individual data (for demographics)
  const { data: workforceIndividual, isError: individualError } = useQuery({
    queryKey: ['/api/workforce', activeSite?.odsCode, 'individual', selectedMonth],
    queryFn: async () => {
      const url = selectedMonth 
        ? `/api/workforce/${activeSite?.odsCode}/individual?month=${selectedMonth}`
        : `/api/workforce/${activeSite?.odsCode}/individual`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) {
        throw new Error('Workforce individual data not found');
      }
      return response.json();
    },
    enabled: !!activeSite?.odsCode,
    retry: 1,
  });

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  if (userLoading) {
    return null;
  }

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

  // Calculate per-1000 metrics for key staff groups
  const calculatePer1000 = (fte: number) => {
    return listSize > 0 ? ((fte / listSize) * 1000).toFixed(2) : '0.00';
  };

  // Find FTE for key groups
  const getGroupFTE = (groupName: string) => {
    const group = byGroup.find((g: any) => g.group?.toLowerCase().includes(groupName.toLowerCase()));
    return group?.fte || 0;
  };

  const gpFTE = getGroupFTE('gp');
  const nurseFTE = getGroupFTE('nurse');
  const dpcFTE = getGroupFTE('direct patient care');
  const adminFTE = getGroupFTE('admin');

  // Prepare chart data
  const chartData = byGroup
    .filter((g: any) => g.fte > 0)
    .map((g: any) => ({
      group: g.group,
      fte: g.fte,
      per1000: parseFloat(calculatePer1000(g.fte))
    }))
    .sort((a: any, b: any) => b.fte - a.fte)
    .slice(0, 8); // Top 8 groups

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
              <p className="text-muted-foreground">Workforce capacity, composition, and staff matrix</p>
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
            <TabsTrigger value="staff" data-testid="tab-staff-matrix">
              <Users className="h-4 w-4 mr-2" />
              Staff Matrix
            </TabsTrigger>
          </TabsList>

          <TabsContent value="analytics" className="space-y-6">
            {/* Active Site Banner or Error State */}
            {(detailedError || highError || individualError) ? (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="font-semibold">Workforce data not available</div>
                  <div className="text-sm mt-1">
                    No workforce data found for {activeSite.name} ({activeSite.odsCode}) in {selectedMonth || 'the latest dataset'}.
                    Try selecting a different month or re-scan datasets from the Integrations page.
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

            {/* Per-1000 FTE Tiles */}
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

        {/* FTE by Staff Group - Bar Chart */}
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
                <p>No workforce data available for {selectedMonth || 'the selected month'}</p>
                <p className="text-sm mt-2">Try selecting a different month or re-scan datasets</p>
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
                No workforce data available for this period
              </div>
            )}
          </CardContent>
        </Card>

        {/* FTE by Role - Table */}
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

        {/* Demographics Cards */}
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

          <TabsContent value="staff" className="space-y-6">
            {/* Action Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button 
                  variant={viewMode === 'table' ? 'default' : 'outline'} 
                  size="sm"
                  onClick={() => setViewMode('table')}
                  data-testid="button-view-table"
                >
                  <TableIcon className="h-4 w-4 mr-2" />
                  List
                </Button>
                <Button 
                  variant={viewMode === 'matrix' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('matrix')}
                  data-testid="button-view-matrix"
                >
                  <Grid3x3 className="h-4 w-4 mr-2" />
                  Matrix
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" data-testid="button-add-staff" onClick={() => setIsAddOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Staff
                </Button>
                <Button variant="outline" size="sm" data-testid="button-import-csv">
                  <Upload className="h-4 w-4 mr-2" />
                  Import CSV
                </Button>
                <Button variant="outline" size="sm" data-testid="button-export-csv">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </div>

            {viewMode === 'table' ? (
              /* List View */
              staffLoading ? (
                <Card data-testid="card-staff-loading">
                  <CardContent className="p-8 text-center text-muted-foreground">
                    Loading staff members...
                  </CardContent>
                </Card>
              ) : !staffMembers || staffMembers.length === 0 ? (
                <Card data-testid="card-staff-empty">
                  <CardContent className="p-8 text-center">
                    <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="font-semibold mb-2">No staff members yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Add staff members to track skills, responsibilities, and coverage
                    </p>
                    <Button onClick={() => setIsAddOpen(true)} data-testid="button-add-first-staff">
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Staff Member
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card data-testid="card-staff-list">
                  <CardHeader>
                    <CardTitle>Staff Members</CardTitle>
                    <CardDescription>
                      {staffMembers.length} staff members · {activeSite?.name}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table data-testid="table-staff-members">
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Role Group</TableHead>
                          <TableHead>Job Title</TableHead>
                          <TableHead className="text-right">FTE</TableHead>
                          <TableHead className="text-right">Skills</TableHead>
                          <TableHead className="text-right">Responsibilities</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {staffMembers.map((member: any) => (
                          <TableRow key={member.id} data-testid={`row-staff-${member.id}`}>
                            <TableCell className="font-medium">{member.fullName}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{member.roleGroup}</Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">{member.jobTitle || '—'}</TableCell>
                            <TableCell className="text-right">{member.fte || '—'}</TableCell>
                            <TableCell className="text-right text-muted-foreground">—</TableCell>
                            <TableCell className="text-right text-muted-foreground">—</TableCell>
                            <TableCell className="text-right">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => setSelectedMember(member)}
                                data-testid={`button-view-${member.id}`}
                              >
                                View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )
            ) : (
              /* Matrix View */
              <Card data-testid="card-matrix-view">
                <CardHeader>
                  <CardTitle>Skills & Responsibilities Matrix</CardTitle>
                  <CardDescription>
                    Comprehensive view of staff capabilities and role ownership
                  </CardDescription>
                </CardHeader>
                <CardContent data-testid="matrix-content">
                  {!matrix ? (
                    <div className="p-8 text-center text-muted-foreground">
                      Loading matrix...
                    </div>
                  ) : matrix.rows?.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      No staff data available for matrix view
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <div className="text-xs text-muted-foreground mb-4">
                        Matrix view shows skills proficiency and responsibility ownership across all staff
                      </div>
                      <div className="border rounded-md p-4 bg-muted/30">
                        <p className="text-sm">Matrix grid visualization coming soon</p>
                        <p className="text-xs text-muted-foreground mt-2">
                          {matrix.rows?.length} staff members · {matrix.columns?.skills?.length} skills · {matrix.columns?.responsibilities?.length} responsibilities
                        </p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Coverage & Gaps */}
            {matrix && viewMode === 'matrix' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card data-testid="card-coverage-summary">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      Coverage Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Skills Covered</span>
                        <span className="font-medium" data-testid="text-skills-covered">
                          {(matrix.columns?.skills?.length || 0) - (matrix.gaps?.skillsMissing?.length || 0)} / {matrix.columns?.skills?.length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Responsibilities Owned</span>
                        <span className="font-medium" data-testid="text-responsibilities-owned">
                          {(matrix.columns?.responsibilities?.length || 0) - (matrix.gaps?.responsibilitiesUnowned?.length || 0)} / {matrix.columns?.responsibilities?.length || 0}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card data-testid="card-gaps-detected">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <XCircle className="h-4 w-4 text-amber-600" />
                      Gaps Detected
                    </CardTitle>
                  </CardHeader>
                  <CardContent data-testid="gaps-content">
                    <div className="space-y-3 text-sm">
                      {matrix.gaps?.skillsMissing?.length > 0 && (
                        <div>
                          <div className="font-medium mb-1">Missing Skills ({matrix.gaps.skillsMissing.length})</div>
                          <div className="flex flex-wrap gap-1">
                            {matrix.gaps.skillsMissing.slice(0, 5).map((skill: string) => (
                              <Badge key={skill} variant="destructive" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {matrix.gaps.skillsMissing.length > 5 && (
                              <Badge variant="outline" className="text-xs">
                                +{matrix.gaps.skillsMissing.length - 5} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      {matrix.gaps?.responsibilitiesUnowned?.length > 0 && (
                        <div>
                          <div className="font-medium mb-1">Unowned Responsibilities ({matrix.gaps.responsibilitiesUnowned.length})</div>
                          <div className="flex flex-wrap gap-1">
                            {matrix.gaps.responsibilitiesUnowned.slice(0, 3).map((resp: string) => (
                              <Badge key={resp} variant="destructive" className="text-xs">
                                {resp}
                              </Badge>
                            ))}
                            {matrix.gaps.responsibilitiesUnowned.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{matrix.gaps.responsibilitiesUnowned.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                      {!matrix.gaps?.skillsMissing?.length && !matrix.gaps?.responsibilitiesUnowned?.length && (
                        <p className="text-muted-foreground">No gaps detected</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
      <AddStaffDialog 
        isOpen={isAddOpen} 
        onClose={() => setIsAddOpen(false)} 
        site={activeSite}
        queryClient={queryClient}
        catalog={catalog}
      />
    </AppShell>
  );
}