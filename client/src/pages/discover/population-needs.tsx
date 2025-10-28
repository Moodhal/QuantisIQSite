import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { AppShell } from "@/components/app/AppShell";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Users, Heart, Shield, Languages, Accessibility, Home, 
  Globe, Brain, Building2, TrendingUp 
} from "lucide-react";
import { Link } from "wouter";
import { useActiveSite } from "@/context/ActiveSiteContext";
import { format, differenceInDays, parse } from "date-fns";
import { CohortDrawer } from "@/components/cohorts/CohortDrawer";

interface CohortTile {
  id: string;
  name: string;
  icon: any;
  description: string;
  color: string;
}

const cohortTiles: CohortTile[] = [
  { id: "carers", name: "Carers", icon: Heart, description: "Registered carers and young carers", color: "from-pink-500 to-pink-600" },
  { id: "housebound", name: "Housebound", icon: Home, description: "Patients requiring home visits", color: "from-purple-500 to-purple-600" },
  { id: "eol", name: "End of Life", icon: Users, description: "Patients on EOL register", color: "from-gray-500 to-gray-600" },
  { id: "care_home", name: "Care Home", icon: Building2, description: "Care home residents", color: "from-amber-500 to-amber-600" },
  { id: "ld", name: "Learning Disability", icon: Brain, description: "LD register patients", color: "from-violet-500 to-violet-600" },
  { id: "veterans", name: "Veterans", icon: Shield, description: "Armed forces veterans and families", color: "from-green-500 to-green-600" },
  { id: "ais", name: "Accessible Information", icon: Languages, description: "Language, communication, and format needs", color: "from-blue-500 to-blue-600" },
  { id: "language_not_english", name: "Main Language ≠ English", icon: Globe, description: "Patients with English as second language", color: "from-cyan-500 to-cyan-600" },
  { id: "wheelchair", name: "Wheelchair Users", icon: Accessibility, description: "Wheelchair dependent patients", color: "from-indigo-500 to-indigo-600" },
  { id: "homeless", name: "Homelessness", icon: Home, description: "Homeless or unstably housed patients", color: "from-orange-500 to-orange-600" },
  { id: "asylum_refugee", name: "Asylum/Refugee", icon: Globe, description: "Asylum seekers and refugees", color: "from-teal-500 to-teal-600" },
];

interface CohortSummary {
  count: number;
  per1000: number | null;
  lastUpdated: string;
  month: string;
}

export default function PopulationNeedsPage() {
  const [, setLocation] = useLocation();
  const { activeSite } = useActiveSite();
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

  // Fetch cohort summary data for active site
  const { data: cohortSummary, isLoading } = useQuery<{ cohorts: Record<string, CohortSummary> }>({
    queryKey: ['/api/cohorts/summary', activeSite?.odsCode],
    queryFn: async () => {
      if (!activeSite?.odsCode) {
        throw new Error('No active site selected');
      }
      const response = await fetch(`/api/cohorts/summary?ods=${activeSite.odsCode}`);
      if (!response.ok) {
        throw new Error('Failed to fetch cohort summary');
      }
      return response.json();
    },
    enabled: !!activeSite?.odsCode,
  });

  // Helper to determine badge status
  const getBadgeStatus = (lastUpdated: string | null) => {
    if (!lastUpdated) return { label: 'Needs upload', variant: 'secondary' as const };
    
    const updateDate = new Date(lastUpdated);
    const daysSince = differenceInDays(new Date(), updateDate);
    
    if (daysSince <= 7) {
      return { label: 'New', variant: 'default' as const };
    } else if (daysSince > 90) {
      return { label: 'Stale', variant: 'destructive' as const };
    }
    return null;
  };

  // Mini sparkline component
  const MiniSparkline = ({ cohortId }: { cohortId: string }) => {
    const { data: trendData } = useQuery({
      queryKey: ['/api/cohorts', cohortId, 'trend', activeSite?.odsCode],
      queryFn: async () => {
        if (!activeSite?.odsCode) throw new Error('No active site');
        const response = await fetch(`/api/cohorts/${cohortId}/trend?ods=${activeSite.odsCode}&months=6`);
        if (!response.ok) return null;
        return response.json();
      },
      enabled: !!activeSite?.odsCode,
    });

    if (!trendData?.trend || trendData.trend.length === 0) {
      return null;
    }

    const points = trendData.trend;
    const max = Math.max(...points.map((p: any) => p.total));
    const min = Math.min(...points.map((p: any) => p.total));
    const range = max - min || 1;

    // Simple SVG sparkline
    const width = 60;
    const height = 20;
    const pointsStr = points
      .map((p: any, i: number) => {
        const x = (i / (points.length - 1)) * width;
        const y = height - ((p.total - min) / range) * height;
        return `${x},${y}`;
      })
      .join(' ');

    return (
      <svg width={width} height={height} className="inline-block ml-2">
        <polyline
          points={pointsStr}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-primary opacity-50"
        />
      </svg>
    );
  };

  if (!user?.user) {
    return null;
  }

  return (
    <AppShell user={user.user} onLogout={handleLogout}>
      <div className="p-6 space-y-6">
        {/* Breadcrumbs */}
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

            {/* Cohort Tiles Grid */}
            <div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              data-testid="population-needs-grid"
            >
              {cohortTiles.map((cohort) => {
                const data = cohortSummary?.cohorts?.[cohort.id];
                const badgeStatus = data ? getBadgeStatus(data.lastUpdated) : { label: 'Needs upload', variant: 'secondary' as const };

                return (
                  <Card
                    key={cohort.id}
                    className="card-brand cursor-pointer hover-elevate active-elevate-2 transition-all"
                    onClick={() => setSelectedCohort(cohort.id)}
                    data-testid={`cohort-tile-${cohort.id}`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${cohort.color} flex items-center justify-center flex-shrink-0`}>
                          <cohort.icon className="w-6 h-6 text-white" />
                        </div>
                        {badgeStatus && (
                          <Badge variant={badgeStatus.variant} className="text-xs">
                            {badgeStatus.label}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg mt-3">{cohort.name}</CardTitle>
                      <CardDescription className="text-sm">
                        {cohort.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoading ? (
                        <div className="text-sm text-muted-foreground">Loading...</div>
                      ) : data ? (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="text-2xl font-bold text-foreground">
                              {data.count.toLocaleString()}
                            </div>
                            <MiniSparkline cohortId={cohort.id} />
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {data.per1000 ? `${data.per1000} per 1,000` : 'No list size'}
                          </div>
                          {data.lastUpdated && (
                            <div className="text-xs text-muted-foreground">
                              Updated {format(new Date(data.lastUpdated), 'MMM d, yyyy')}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="text-sm text-muted-foreground">
                            No data available
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCohort(cohort.id);
                            }}
                            data-testid={`button-upload-${cohort.id}`}
                          >
                            Upload CSV
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* CohortDrawer */}
            {selectedCohort && activeSite && (
              <CohortDrawer
                cohort={{
                  id: selectedCohort,
                  name: cohortTiles.find(c => c.id === selectedCohort)?.name || selectedCohort,
                }}
                ods={activeSite.odsCode}
                open={!!selectedCohort}
                onClose={() => setSelectedCohort(null)}
              />
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
