import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppShell } from "@/components/app/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, Heart, Shield, Languages, Accessibility, Home, Globe, FileUp, Brain, Building2 } from "lucide-react";
import { Link } from "wouter";
import { useActiveSite } from "@/context/ActiveSiteContext";

interface CohortTile {
  id: string;
  name: string;
  icon: any;
  description: string;
  color: string;
}

const cohortTiles: CohortTile[] = [
  { id: "housebound", name: "Housebound/EoL/Care Home", icon: Home, description: "Patients requiring home visits or in care settings", color: "from-purple-500 to-purple-600" },
  { id: "carers", name: "Carers", icon: Heart, description: "Registered carers and young carers", color: "from-pink-500 to-pink-600" },
  { id: "veterans", name: "Veterans", icon: Shield, description: "Armed forces veterans and families", color: "from-green-500 to-green-600" },
  { id: "ais", name: "Accessible Information", icon: Languages, description: "Language, communication, and format needs", color: "from-blue-500 to-blue-600" },
  { id: "radf", name: "Reasonable Adjustments", icon: Accessibility, description: "Disability and adjustment requirements", color: "from-indigo-500 to-indigo-600" },
  { id: "homelessness", name: "Homelessness", icon: Users, description: "Homeless or unstably housed patients", color: "from-orange-500 to-orange-600" },
  { id: "asylumrefugee", name: "Asylum/Refugee", icon: Globe, description: "Asylum seekers and refugees", color: "from-cyan-500 to-cyan-600" },
  { id: "ldAhc", name: "LD Annual Health Check", icon: Brain, description: "Learning disability annual health checks", color: "from-violet-500 to-violet-600" },
  { id: "careHomeQa", name: "Care Home QA", icon: Building2, description: "Care home quality assurance metrics", color: "from-amber-500 to-amber-600" },
];

export default function PopulationNeedsPage() {
  const [, setLocation] = useLocation();
  const { activeSite } = useActiveSite();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedCohort, setSelectedCohort] = useState<string | null>(null);

  const { data: user } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  useEffect(() => {
    if (user === undefined) return;
    if (!user?.user) {
      setLocation('/login');
    }
  }, [user, setLocation]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  // Fetch cohort data for active site
  const { data: cohortData, isLoading, error } = useQuery({
    queryKey: ['/api/population-needs', activeSite?.odsCode, selectedMonth],
    queryFn: async () => {
      if (!activeSite?.odsCode) {
        throw new Error('No active site selected');
      }
      const response = await fetch(`/api/population-needs/${activeSite.odsCode}?uploadMonth=${selectedMonth}`);
      if (!response.ok) {
        throw new Error('Failed to fetch cohort data');
      }
      return response.json();
    },
    enabled: !!activeSite?.odsCode,
  });

  if (!user?.user) {
    return null;
  }

  return (
    <AppShell user={user.user} onLogout={handleLogout}>
      <div className="p-6 space-y-6">
        {/* Breadcrumbs - always shown */}
        <Breadcrumbs items={[
          { label: "Discover", path: "/discover/overview" },
          { label: "Population & Needs" }
        ]} />

        {/* Check if active site is selected */}
        {!activeSite ? (
          <Card className="card-brand">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Population & Needs</CardTitle>
              <CardDescription>
                Select a practice site to view population health data
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg text-muted-foreground mb-4">
                  No active site selected
                </p>
                <Link href="/discover/practice-profile">
                  <Button data-testid="button-select-site">
                    Select Practice Site
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Header */}
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Population & Needs</h1>
              <p className="text-muted-foreground">
                View cohort prevalence, inequalities, and access patterns for {activeSite.name}
              </p>
            </div>

            {/* Month Picker */}
            <div className="mb-6">
              <Card className="card-brand">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4">
                    <label htmlFor="month-picker" className="text-sm font-medium">
                      Data Month:
                    </label>
                    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                      <SelectTrigger id="month-picker" className="w-48" data-testid="select-month">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 12 }, (_, i) => {
                          const date = new Date();
                          date.setMonth(date.getMonth() - i);
                          const value = date.toISOString().slice(0, 7);
                          const label = date.toLocaleDateString('en-GB', { year: 'numeric', month: 'long' });
                          return (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Error State */}
            {error && (
              <Card className="card-brand mb-6 border-destructive/50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3 text-destructive">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium">Failed to load cohort data. Please try again.</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Cohort Tiles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-6">
              {cohortTiles.map((cohort) => (
                <Card
                  key={cohort.id}
                  className="card-brand cursor-pointer hover-elevate active-elevate-2 transition-all"
                  onClick={() => setSelectedCohort(cohort.id)}
                  data-testid={`tile-${cohort.id}`}
                >
                  <CardHeader className="pb-3">
                    <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${cohort.color} flex items-center justify-center mb-3`}>
                      <cohort.icon className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-lg">{cohort.name}</CardTitle>
                    <CardDescription className="text-sm">
                      {cohort.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="text-sm text-muted-foreground">Loading...</div>
                    ) : cohortData?.cohorts?.[cohort.id] ? (
                      <div className="space-y-1">
                        <div className="text-2xl font-bold text-foreground">
                          {cohortData.cohorts[cohort.id].count}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {cohortData.cohorts[cohort.id].per1k.toFixed(1)} per 1,000
                        </div>
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">
                        No data - upload CSV to view
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Upload Section */}
            <Card className="card-brand">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileUp className="w-5 h-5" />
                  Upload Cohort Data
                </CardTitle>
                <CardDescription>
                  Upload Ardens-derived CSV files to analyze population health needs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cohortTiles.map((cohort) => (
                    <Card key={`upload-${cohort.id}`} className="border border-border/50">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-base font-semibold">{cohort.name}</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <input
                          type="file"
                          accept=".csv"
                          className="text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                          data-testid={`input-upload-${cohort.id}`}
                        />
                        <div className="flex items-center justify-between">
                          <a
                            href={`/templates/${cohort.id}.csv`}
                            download
                            className="text-xs text-primary hover:underline"
                            data-testid={`link-template-${cohort.id}`}
                          >
                            Download CSV template
                          </a>
                          <Button size="sm" variant="outline" data-testid={`button-upload-${cohort.id}`}>
                            Upload
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Export from Ardens using the {cohort.name} query
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Drill-down Panel (shown when cohort selected) */}
            {selectedCohort && (
              <Card className="card-brand mt-6">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>
                      {cohortTiles.find(c => c.id === selectedCohort)?.name} Details
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedCohort(null)}
                      data-testid="button-close-drilldown"
                    >
                      Close
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <p>Cohort analytics will appear here</p>
                    <p className="text-sm mt-2">Upload data to view prevalence, IMD splits, and access patterns</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}