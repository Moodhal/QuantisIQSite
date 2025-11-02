import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useActiveSite } from "@/context/ActiveSiteContext";
import { useDeploymentContext } from "@/context/DeploymentContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Users, TrendingUp, AlertCircle, Activity, Plus, Edit2, Trash2, Shield, MapPin } from "lucide-react";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ROLES, HATS, LEVELS, SPECIAL_STATUS, HAT_BY_ID, ROLE_BY_ID, type RoleId } from "@shared/catalogues";
import { CapabilitySelectionDialog, type SelectedCapability } from "@/components/CapabilitySelectionDialog";

// Form schemas
const personFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Valid email required").optional().or(z.literal("")),
  role: z.string().min(1, "Role is required"),
  worksRemoteOnly: z.boolean().default(false),
});

type PersonFormValues = z.infer<typeof personFormSchema>;

export default function PeopleRolesPage() {
  const [, setLocation] = useLocation();
  const { activeSite } = useActiveSite();
  const { selectedSiteIds } = useDeploymentContext();
  const [selectedMonth, setSelectedMonth] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState("analytics");
  const [matrixTab, setMatrixTab] = useState<'people' | 'capabilities' | 'dispositions'>('people');
  const [isAddPersonOpen, setIsAddPersonOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<any>(null);
  const [isAddCapabilityOpen, setIsAddCapabilityOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const [isManageSitesOpen, setIsManageSitesOpen] = useState(false);
  const [personForSites, setPersonForSites] = useState<any>(null);
  const [selectedSiteIdsForPerson, setSelectedSiteIdsForPerson] = useState<string[]>([]);
  const { toast } = useToast();

  const { data: user, isLoading: userLoading } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  // Fetch people
  const { data: peopleData, isLoading: peopleLoading } = useQuery({
    queryKey: ['/api/people'],
    enabled: activeTab === 'matrix',
  });

  const people = (peopleData || []) as any[];

  // Fetch capabilities for all people when viewing capabilities matrix OR when dialog is open
  const { data: allCapabilities, isLoading: capabilitiesLoading } = useQuery({
    queryKey: ['/api/people/capabilities', people.map((p: any) => p.personId)],
    queryFn: async () => {
      const results = await Promise.all(
        people.map(async (person: any) => {
          const response = await fetch(`/api/person/${person.personId}/capabilities`, {
            credentials: 'include',
          });
          if (!response.ok) return [];
          const caps = await response.json();
          return { personId: person.personId, capabilities: caps };
        })
      );
      return results;
    },
    enabled: (activeTab === 'matrix' && matrixTab === 'capabilities' && people.length > 0) || isAddCapabilityOpen,
  });

  // Fetch person sites for coverage analysis and people table
  const { data: allPersonSites, isLoading: sitesLoading } = useQuery({
    queryKey: ['/api/people/sites', people.map((p: any) => p.personId)],
    queryFn: async () => {
      const results = await Promise.all(
        people.map(async (person: any) => {
          const response = await fetch(`/api/person/${person.personId}/sites`, {
            credentials: 'include',
          });
          if (!response.ok) return [];
          const sites = await response.json();
          return { personId: person.personId, sites };
        })
      );
      return results;
    },
    enabled: activeTab === 'matrix' && people.length > 0,
  });

  // Fetch sites from deployment context
  const { data: sitesData } = useQuery({
    queryKey: ['/api/org', user?.user?.orgId, 'sites'],
    enabled: !!user?.user?.orgId && ((activeTab === 'matrix' && matrixTab === 'dispositions') || isManageSitesOpen),
  });

  const sites = (sitesData?.data || []) as any[];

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
    enabled: !!activeSite?.odsCode && activeTab === 'analytics',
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
    enabled: !!activeSite?.odsCode && activeTab === 'analytics',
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
    enabled: !!activeSite?.odsCode && activeTab === 'analytics',
    retry: 1,
  });

  // Person form
  const personForm = useForm<PersonFormValues>({
    resolver: zodResolver(personFormSchema),
    defaultValues: {
      name: "",
      email: "",
      role: "",
      worksRemoteOnly: false,
    },
  });

  // Create/Update person mutation
  const savePersonMutation = useMutation({
    mutationFn: async (data: PersonFormValues) => {
      if (editingPerson) {
        return apiRequest('PATCH', `/api/person/${editingPerson.personId}`, data);
      } else {
        return apiRequest('POST', '/api/people', data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/people'] });
      setIsAddPersonOpen(false);
      setEditingPerson(null);
      personForm.reset();
      toast({ title: editingPerson ? "Person updated" : "Person added" });
    },
    onError: (error: any) => {
      toast({ 
        title: editingPerson ? "Failed to update person" : "Failed to add person", 
        description: error.message,
        variant: "destructive" 
      });
    },
  });

  // Delete person mutation
  const deletePersonMutation = useMutation({
    mutationFn: async (personId: string) => {
      return apiRequest('DELETE', `/api/person/${personId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/people'] });
      toast({ title: "Person deleted" });
    },
    onError: () => {
      toast({ title: "Failed to delete person", variant: "destructive" });
    },
  });

  // Manage sites mutation
  const manageSitesMutation = useMutation({
    mutationFn: async ({ personId, siteIds }: { personId: string; siteIds: string[] }) => {
      return apiRequest('POST', `/api/person/${personId}/sites`, {
        sites: siteIds.map(siteId => ({
          siteId,
          f2fAllowed: true, // Default to true, user can modify later if needed
        })),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/people/sites'] });
      setIsManageSitesOpen(false);
      setPersonForSites(null);
      toast({ title: "Site assignments updated" });
    },
    onError: () => {
      toast({ title: "Failed to update site assignments", variant: "destructive" });
    },
  });

  // Sync capabilities mutation (handles add, update, delete)
  const syncCapabilitiesMutation = useMutation({
    mutationFn: async ({ personId, capabilities, existingCaps }: { personId: string; capabilities: SelectedCapability[]; existingCaps: SelectedCapability[] }) => {
      // Build maps for efficient lookup
      const existingMap = new Map(existingCaps.map(c => [c.hatId, c]));
      const newMap = new Map(capabilities.map(c => [c.hatId, c]));
      
      // Find capabilities to add (in new, not in existing)
      const toAdd = capabilities.filter(cap => !existingMap.has(cap.hatId));
      
      // Find capabilities to update (in both, but level changed)
      const toUpdate = capabilities.filter(cap => {
        const existing = existingMap.get(cap.hatId);
        return existing && existing.level !== cap.level;
      });
      
      // Find capabilities to remove (in existing, not in new)
      const toRemove = existingCaps.filter(cap => !newMap.has(cap.hatId));
      
      // Fetch full capability details for updates and deletes (need capId)
      let existingCapDetails: any[] = [];
      if (toUpdate.length > 0 || toRemove.length > 0) {
        const response = await fetch(`/api/person/${personId}/capabilities`, {
          credentials: 'include',
        });
        if (response.ok) {
          existingCapDetails = await response.json();
        }
      }
      
      // Execute operations in parallel
      const operations = [
        // Add new capabilities
        ...toAdd.map(cap =>
          apiRequest('POST', `/api/person/${personId}/capabilities`, {
            hat: cap.hatId,
            level: cap.level,
            specialStatus: 'None',
            supervisor: null,
            notes: null,
          })
        ),
        // Update existing capabilities (PATCH to update level)
        ...toUpdate.map(cap => {
          const detail = existingCapDetails.find((d: any) => d.hat === cap.hatId);
          if (!detail) return Promise.resolve();
          return apiRequest('PATCH', `/api/capability/${detail.capId}`, {
            level: cap.level,
            specialStatus: detail.specialStatus,
            supervisor: detail.supervisor,
            notes: detail.notes,
          });
        }),
        // Remove deselected capabilities
        ...toRemove.map(cap => {
          const detail = existingCapDetails.find((d: any) => d.hat === cap.hatId);
          if (!detail) return Promise.resolve();
          return apiRequest('DELETE', `/api/capability/${detail.capId}`, {});
        }),
      ];
      
      await Promise.all(operations);
      
      return {
        added: toAdd.length,
        updated: toUpdate.length,
        removed: toRemove.length,
        total: capabilities.length,
      };
    },
    onSuccess: (result, _) => {
      queryClient.invalidateQueries({ queryKey: ['/api/people'] });
      queryClient.invalidateQueries({ queryKey: ['/api/people/capabilities'] });
      setIsAddCapabilityOpen(false);
      setSelectedPerson(null);
      
      const messages = [];
      if (result.added > 0) messages.push(`${result.added} added`);
      if (result.updated > 0) messages.push(`${result.updated} updated`);
      if (result.removed > 0) messages.push(`${result.removed} removed`);
      
      toast({ 
        title: messages.length > 0 
          ? `Capabilities: ${messages.join(', ')} (${result.total} total)` 
          : "No changes made"
      });
    },
    onError: () => {
      toast({ title: "Failed to sync capabilities", variant: "destructive" });
    },
  });

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  const handleAddPerson = () => {
    setEditingPerson(null);
    personForm.reset({
      name: "",
      email: "",
      role: "",
      worksRemoteOnly: false,
    });
    setIsAddPersonOpen(true);
  };

  const handleEditPerson = (person: any) => {
    setEditingPerson(person);
    personForm.reset({
      name: person.name,
      email: person.email || "",
      role: person.role,
      worksRemoteOnly: person.worksRemoteOnly || false,
    });
    setIsAddPersonOpen(true);
  };

  const handleDeletePerson = (personId: string) => {
    if (confirm("Are you sure you want to delete this person?")) {
      deletePersonMutation.mutate(personId);
    }
  };

  const handleManageSites = (person: any) => {
    setPersonForSites(person);
    
    // Load current site assignments
    const personSites = (allPersonSites || []).find((ps: any) => ps.personId === person.personId);
    const currentSiteIds = (personSites?.sites || []).map((s: any) => s.siteId);
    setSelectedSiteIdsForPerson(currentSiteIds);
    
    setIsManageSitesOpen(true);
  };

  const handleAddCapability = (person: any) => {
    setSelectedPerson(person);
    setIsAddCapabilityOpen(true);
  };

  const onSubmitPerson = (data: PersonFormValues) => {
    savePersonMutation.mutate(data);
  };

  const handleSaveCapabilities = (capabilities: SelectedCapability[]) => {
    if (selectedPerson) {
      const existingCaps = getExistingCapabilities();
      syncCapabilitiesMutation.mutate({
        personId: selectedPerson.personId,
        capabilities,
        existingCaps,
      });
    }
  };

  // Get existing capabilities for selected person
  const getExistingCapabilities = (): SelectedCapability[] => {
    if (!selectedPerson || !allCapabilities) return [];
    
    const capabilities = allCapabilities as Array<{ personId: string; capabilities: any[] }>;
    const personCaps = capabilities.find((pc: any) => pc.personId === selectedPerson.personId);
    if (!personCaps?.capabilities || !Array.isArray(personCaps.capabilities)) return [];
    
    return personCaps.capabilities.map((cap: any) => ({
      hatId: cap.hat,
      level: cap.level,
    }));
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

  // Group hats by category for matrix display
  const hatsByCategory = HATS.reduce((acc, hat) => {
    if (!acc[hat.category]) {
      acc[hat.category] = [];
    }
    acc[hat.category].push(hat);
    return acc;
  }, {} as Record<string, Array<typeof HATS[number]>>);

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
              Matrix & Coverage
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

          {/* Matrix & Coverage Tab */}
          <TabsContent value="matrix" className="space-y-6">
            <div className="flex items-center justify-between">
              <Tabs value={matrixTab} onValueChange={(v) => setMatrixTab(v as any)} className="w-full">
                <TabsList>
                  <TabsTrigger value="people" data-testid="tab-people">
                    <Users className="h-4 w-4 mr-2" />
                    People
                  </TabsTrigger>
                  <TabsTrigger value="capabilities" data-testid="tab-capabilities">
                    Capabilities Matrix
                  </TabsTrigger>
                  <TabsTrigger value="dispositions" data-testid="tab-dispositions">
                    Dispositions Coverage
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              {matrixTab === 'people' && (
                <Button onClick={handleAddPerson} size="sm" data-testid="button-add-person">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Person
                </Button>
              )}
            </div>

            {/* People Table */}
            {matrixTab === 'people' && (
              <Card data-testid="card-people-table">
                <CardHeader>
                  <CardTitle>People</CardTitle>
                  <CardDescription>
                    {people.length} people in your organization
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {peopleLoading ? (
                    <div className="p-8 text-center text-muted-foreground">
                      Loading people...
                    </div>
                  ) : people.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      No people yet. Add a person to begin.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Remote Only</TableHead>
                          <TableHead>Sites</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {people.map((person: any) => {
                          const personSites = (allPersonSites || []).find((ps: any) => ps.personId === person.personId);
                          const siteCount = personSites?.sites?.length || 0;
                          
                          return (
                            <TableRow key={person.personId} data-testid={`row-person-${person.personId}`}>
                              <TableCell className="font-medium">{person.name}</TableCell>
                              <TableCell>
                                <Badge variant="secondary">
                                  {ROLE_BY_ID[person.role as keyof typeof ROLE_BY_ID]?.label || person.role}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-muted-foreground">{person.email || '-'}</TableCell>
                              <TableCell>
                                {person.worksRemoteOnly ? (
                                  <Badge variant="outline">Remote</Badge>
                                ) : (
                                  <span className="text-muted-foreground">-</span>
                                )}
                              </TableCell>
                              <TableCell>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleManageSites(person)}
                                  data-testid={`button-manage-sites-${person.personId}`}
                                >
                                  <MapPin className="h-4 w-4 mr-1" />
                                  {siteCount > 0 ? `${siteCount} site${siteCount !== 1 ? 's' : ''}` : 'Assign sites'}
                                </Button>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleAddCapability(person)}
                                    data-testid={`button-add-capability-${person.personId}`}
                                  >
                                    <Plus className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleEditPerson(person)}
                                    data-testid={`button-edit-${person.personId}`}
                                  >
                                    <Edit2 className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDeletePerson(person.personId)}
                                    data-testid={`button-delete-${person.personId}`}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Capabilities Matrix */}
            {matrixTab === 'capabilities' && (
              <Card data-testid="card-capabilities-matrix">
                <CardHeader>
                  <CardTitle>Capabilities Matrix</CardTitle>
                  <CardDescription>
                    Capabilities by person grouped by category · Level colors: L0 (grey), L1 (amber), L2 (green)
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {peopleLoading || capabilitiesLoading ? (
                    <div className="p-8 text-center text-muted-foreground">
                      Loading capabilities matrix...
                    </div>
                  ) : people.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      No people yet. Add people to begin tracking capabilities.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {Object.entries(hatsByCategory).map(([category, categoryHats]) => {
                        // Get all capabilities for this category
                        const capabilities = (allCapabilities || []) as Array<{ personId: string; capabilities: any[] }>;
                        const peopleWithCaps = people.map((person: any) => {
                          const personCaps = capabilities.find((c: any) => c.personId === person.personId);
                          const caps = (personCaps?.capabilities || []).filter((cap: any) =>
                            categoryHats.some((hat) => hat.id === cap.hat)
                          );
                          return { person, capabilities: caps };
                        }).filter(({ capabilities: caps }) => caps.length > 0);

                        // Only show category if someone has a capability in it
                        if (peopleWithCaps.length === 0) return null;

                        return (
                          <div key={category}>
                            <h3 className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wide">
                              {category}
                            </h3>
                            <div className="border rounded-lg overflow-hidden">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="w-48">Person</TableHead>
                                    <TableHead>Capability</TableHead>
                                    <TableHead className="w-24">Level</TableHead>
                                    <TableHead className="w-32">Status</TableHead>
                                    <TableHead className="w-32">Supervisor</TableHead>
                                    <TableHead>Notes</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {peopleWithCaps.map(({ person, capabilities: caps }) =>
                                    caps.map((cap: any) => (
                                      <TableRow key={cap.capId} data-testid={`capability-${cap.capId}`}>
                                        <TableCell className="font-medium">{person.name}</TableCell>
                                        <TableCell>
                                          {HAT_BY_ID[cap.hat as keyof typeof HAT_BY_ID]?.label || cap.hat}
                                        </TableCell>
                                        <TableCell>
                                          <Badge
                                            variant={cap.level === 'L2' ? 'default' : cap.level === 'L1' ? 'secondary' : 'outline'}
                                            className={
                                              cap.level === 'L2'
                                                ? 'bg-green-600 hover:bg-green-700'
                                                : cap.level === 'L1'
                                                ? 'bg-amber-600 hover:bg-amber-700 text-white'
                                                : 'bg-gray-500 hover:bg-gray-600 text-white'
                                            }
                                          >
                                            {cap.level}
                                          </Badge>
                                        </TableCell>
                                        <TableCell>
                                          {cap.specialStatus !== 'None' ? (
                                            <Badge variant="outline">{cap.specialStatus}</Badge>
                                          ) : (
                                            <span className="text-muted-foreground">-</span>
                                          )}
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                          {cap.supervisor || '-'}
                                        </TableCell>
                                        <TableCell className="text-sm text-muted-foreground">
                                          {cap.notes || '-'}
                                        </TableCell>
                                      </TableRow>
                                    ))
                                  )}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        );
                      })}
                      {(!allCapabilities || allCapabilities.every((c: any) => c.capabilities.length === 0)) && (
                        <div className="p-8 text-center text-muted-foreground">
                          No capabilities recorded yet. Add capabilities to people from the People tab.
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Dispositions Coverage */}
            {matrixTab === 'dispositions' && (
              <Card data-testid="card-dispositions-coverage">
                <CardHeader>
                  <CardTitle>Site Coverage Analysis</CardTitle>
                  <CardDescription>
                    Personnel and capability coverage across sites in deployment scope
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {peopleLoading || sitesLoading ? (
                    <div className="p-8 text-center text-muted-foreground">
                      Loading coverage analysis...
                    </div>
                  ) : people.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      No people yet. Add people to begin coverage analysis.
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {sites
                        .filter((site: any) => 
                          selectedSiteIds?.includes(site.siteId) || site.inDeploymentScope
                        )
                        .map((site: any) => {
                          // Get people assigned to this site
                          const sitePersonnel = (allPersonSites || [])
                            .filter((ps: any) =>
                              ps.sites.some((s: any) => s.siteId === site.siteId)
                            )
                            .map((ps: any) => {
                              const person = people.find((p: any) => p.personId === ps.personId);
                              const capabilitiesData = (allCapabilities || []) as Array<{ personId: string; capabilities: any[] }>;
                              const personCaps = capabilitiesData.find(
                                (c: any) => c.personId === ps.personId
                              );
                              return {
                                person,
                                capabilities: personCaps?.capabilities || [],
                                siteAssignment: ps.sites.find((s: any) => s.siteId === site.siteId),
                              };
                            })
                            .filter(({ person }) => person);

                          // Get unique capabilities available at this site
                          const availableCapabilities = new Set(
                            sitePersonnel.flatMap(({ capabilities }) =>
                              capabilities.map((cap: any) => cap.hat)
                            )
                          );

                          return (
                            <div key={site.siteId}>
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-[#3E4DE5]" />
                                  <h3 className="text-sm font-semibold">
                                    {site.name} ({site.odsCode})
                                  </h3>
                                </div>
                                <Badge variant="secondary">
                                  {sitePersonnel.length} {sitePersonnel.length === 1 ? 'person' : 'people'}
                                </Badge>
                              </div>

                              {sitePersonnel.length === 0 ? (
                                <Alert>
                                  <AlertCircle className="h-4 w-4" />
                                  <AlertDescription>
                                    No personnel assigned to this site
                                  </AlertDescription>
                                </Alert>
                              ) : (
                                <div className="border rounded-lg overflow-hidden">
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Person</TableHead>
                                        <TableHead>Role</TableHead>
                                        <TableHead>F2F Allowed</TableHead>
                                        <TableHead>Capabilities</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {sitePersonnel.map(({ person, capabilities, siteAssignment }) => (
                                        <TableRow key={person.personId}>
                                          <TableCell className="font-medium">{person.name}</TableCell>
                                          <TableCell>
                                            <Badge variant="secondary">
                                              {ROLE_BY_ID[person.role as keyof typeof ROLE_BY_ID]?.label || person.role}
                                            </Badge>
                                          </TableCell>
                                          <TableCell>
                                            {siteAssignment?.f2fAllowed ? (
                                              <Badge variant="default" className="bg-green-600">Yes</Badge>
                                            ) : (
                                              <Badge variant="outline">No</Badge>
                                            )}
                                          </TableCell>
                                          <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                              {capabilities.length === 0 ? (
                                                <span className="text-sm text-muted-foreground">None</span>
                                              ) : (
                                                capabilities.slice(0, 3).map((cap: any) => (
                                                  <Badge
                                                    key={cap.capId}
                                                    variant="outline"
                                                    className="text-xs"
                                                  >
                                                    {HAT_BY_ID[cap.hat as keyof typeof HAT_BY_ID]?.label || cap.hat}
                                                  </Badge>
                                                ))
                                              )}
                                              {capabilities.length > 3 && (
                                                <Badge variant="outline" className="text-xs">
                                                  +{capabilities.length - 3} more
                                                </Badge>
                                              )}
                                            </div>
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>
                                </div>
                              )}

                              {availableCapabilities.size > 0 && (
                                <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                                  <div className="text-sm font-medium mb-2">
                                    Available Capabilities ({availableCapabilities.size})
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {Array.from(availableCapabilities).map((hatId) => (
                                      <Badge key={hatId} variant="secondary" className="text-xs">
                                        {HAT_BY_ID[hatId as keyof typeof HAT_BY_ID]?.label || hatId}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}

                      {sites.filter((s: any) => 
                        selectedSiteIds?.includes(s.siteId) || s.inDeploymentScope
                      ).length === 0 && (
                        <Alert>
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription>
                            No sites in deployment scope. Add sites to Practice Profile and toggle "In Scope".
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Add/Edit Person Dialog */}
      <Dialog open={isAddPersonOpen} onOpenChange={setIsAddPersonOpen}>
        <DialogContent data-testid="dialog-person-form">
          <DialogHeader>
            <DialogTitle>{editingPerson ? 'Edit Person' : 'Add Person'}</DialogTitle>
            <DialogDescription>
              {editingPerson ? 'Update person details' : 'Add a new person to your organization'}
            </DialogDescription>
          </DialogHeader>
          <Form {...personForm}>
            <form onSubmit={personForm.handleSubmit(onSubmitPerson)} className="space-y-4">
              <FormField
                control={personForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="John Smith" {...field} data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={personForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="john.smith@example.com" {...field} data-testid="input-email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={personForm.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-role">
                          <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ROLES.map((role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={personForm.control}
                name="worksRemoteOnly"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-3">
                    <div className="space-y-0.5">
                      <FormLabel>Works Remote Only</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        This person only works remotely
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={(checked) => field.onChange(checked)}
                        data-testid="switch-remote-only"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsAddPersonOpen(false)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={savePersonMutation.isPending}
                  data-testid="button-save-person"
                >
                  {savePersonMutation.isPending ? 'Saving...' : (editingPerson ? 'Update' : 'Add')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Add Capability Dialog */}
      {selectedPerson && (
        <CapabilitySelectionDialog
          open={isAddCapabilityOpen}
          onOpenChange={setIsAddCapabilityOpen}
          personName={selectedPerson.name}
          personRole={selectedPerson.role as RoleId}
          selectedCapabilities={getExistingCapabilities()}
          onSave={handleSaveCapabilities}
        />
      )}

      {/* Manage Sites Dialog */}
      <Dialog open={isManageSitesOpen} onOpenChange={setIsManageSitesOpen}>
        <DialogContent data-testid="dialog-manage-sites">
          <DialogHeader>
            <DialogTitle>Assign Sites - {personForSites?.name}</DialogTitle>
            <DialogDescription>
              Select which sites this person is assigned to work at
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {sites.length === 0 ? (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  No sites available. Add sites in Practice Profile first.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-2">
                {sites.map((site: any) => (
                  <div key={site.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium">{site.name}</div>
                      <div className="text-sm text-muted-foreground">{site.odsCode}</div>
                    </div>
                    <Switch
                      checked={selectedSiteIdsForPerson.includes(site.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedSiteIdsForPerson([...selectedSiteIdsForPerson, site.id]);
                        } else {
                          setSelectedSiteIdsForPerson(selectedSiteIdsForPerson.filter(id => id !== site.id));
                        }
                      }}
                      data-testid={`switch-site-${site.id}`}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsManageSitesOpen(false)}
              data-testid="button-cancel-sites"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (personForSites) {
                  manageSitesMutation.mutate({
                    personId: personForSites.personId,
                    siteIds: selectedSiteIdsForPerson,
                  });
                }
              }}
              disabled={manageSitesMutation.isPending}
              data-testid="button-save-sites"
            >
              {manageSitesMutation.isPending ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
