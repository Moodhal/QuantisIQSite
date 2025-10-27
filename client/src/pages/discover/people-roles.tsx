import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useActiveSite } from "@/context/ActiveSiteContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Users, TrendingUp, AlertCircle, Activity } from "lucide-react";
import { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function PeopleRolesPage() {
  const [, setLocation] = useLocation();
  const { activeSite } = useActiveSite();
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>();
  
  const { data: user } = useQuery<{ user: any }>({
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
              <p className="text-muted-foreground">Workforce capacity and composition</p>
            </div>
            {/* Month Picker */}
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
          </div>
        </div>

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
                  <Tooltip />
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
      </div>
    </AppShell>
  );
}
