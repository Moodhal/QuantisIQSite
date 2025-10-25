import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useActiveSite } from "@/context/ActiveSiteContext";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Calendar, TrendingDown, Users } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useLocation } from "wouter";

interface GPARData {
  appointmentsPerThousandPatients: number;
  dnaRate: number;
  totalAppointments: number;
}

export default function AccessTriagePage() {
  const [, setLocation] = useLocation();
  const { activeSite } = useActiveSite();

  const { data: user, isLoading: userLoading } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  const { data: gparData, isLoading: gparLoading, error } = useQuery<{ success: boolean; data: GPARData }>({
    queryKey: ['/api/gpar-link', activeSite?.odsCode],
    enabled: !!activeSite?.odsCode && !!user?.user,
  });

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

  const renderContent = () => {
    if (!activeSite) {
      return (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>No Active Site Selected</AlertTitle>
          <AlertDescription>
            Please select an active site from the Practice Profile page to view analytics.
          </AlertDescription>
        </Alert>
      );
    }

    if (gparLoading) {
      return (
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-muted rounded-lg"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-32 bg-muted rounded-lg"></div>
            <div className="h-32 bg-muted rounded-lg"></div>
            <div className="h-32 bg-muted rounded-lg"></div>
          </div>
        </div>
      );
    }

    if (error || !gparData?.success) {
      return (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Data Not Available</AlertTitle>
          <AlertDescription>
            GPAR data is not available for {activeSite.name} (ODS: {activeSite.odsCode}).
          </AlertDescription>
        </Alert>
      );
    }

    const metrics = gparData.data;
    const dnaCount = Math.round(metrics.totalAppointments * (metrics.dnaRate / 100));

    // Current month data only (GPAR endpoint returns single month)
    const currentMonthData = {
      month: 'Aug 2025',
      appointments: metrics.totalAppointments,
      dna: dnaCount,
      dnaRate: metrics.dnaRate
    };

    return (
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Breadcrumbs items={[{ label: "Discover", path: "/discover/overview" }, { label: "Access & Triage" }]} />
          <h1 className="text-2xl font-bold mt-2">Access & Triage Analytics</h1>
          <p className="text-muted-foreground">
            Viewing data for {activeSite.name} (ODS: {activeSite.odsCode})
          </p>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="card-brand" data-testid="card-total-appointments">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">Total Appointments</CardTitle>
              <Calendar className="h-4 w-4 text-[#3E4DE5]" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{metrics.totalAppointments.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">
                August 2025
              </p>
            </CardContent>
          </Card>

          <Card className="card-brand" data-testid="card-dna-rate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">DNA Rate</CardTitle>
              <TrendingDown className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{metrics.dnaRate}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                {dnaCount.toLocaleString()} missed appointments
              </p>
            </CardContent>
          </Card>

          <Card className="card-brand" data-testid="card-appts-per-thousand">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">Appointments / 1000</CardTitle>
              <Users className="h-4 w-4 text-[#00C6C6]" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{metrics.appointmentsPerThousandPatients.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Per 1,000 patients
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Current Month Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Appointment Status Breakdown */}
          <Card className="card-brand" data-testid="card-appointment-breakdown">
            <CardHeader>
              <CardTitle>Appointment Status Breakdown</CardTitle>
              <CardDescription>August 2025 attendance data</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={[
                  { status: 'Attended', count: currentMonthData.appointments - currentMonthData.dna },
                  { status: 'DNA', count: currentMonthData.dna }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3E4DE5" data-testid="bar-appointments" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* DNA Rate Visualization */}
          <Card className="card-brand" data-testid="card-dna-visualization">
            <CardHeader>
              <CardTitle>DNA Rate Visualization</CardTitle>
              <CardDescription>Current month comparison</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Attended</span>
                    <span className="font-semibold">{((100 - currentMonthData.dnaRate).toFixed(1))}%</span>
                  </div>
                  <div className="h-8 bg-slate-200 rounded-lg overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6]"
                      style={{ width: `${(100 - currentMonthData.dnaRate)}%` }}
                      data-testid="bar-attended-rate"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>DNA (Did Not Attend)</span>
                    <span className="font-semibold">{currentMonthData.dnaRate}%</span>
                  </div>
                  <div className="h-8 bg-slate-200 rounded-lg overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-red-500"
                      style={{ width: `${currentMonthData.dnaRate}%` }}
                      data-testid="bar-dna-rate"
                    />
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    National average DNA rate: 5-7%
                  </p>
                  <p className="text-sm font-medium mt-1" data-testid="text-comparison">
                    This practice: {currentMonthData.dnaRate > 7 ? 'Above' : 'Within'} expected range
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Insights */}
        <Card className="card-brand" data-testid="card-insights">
          <CardHeader>
            <CardTitle>Key Insights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3" data-testid="insight-total-appointments">
              <div className="h-2 w-2 rounded-full bg-[#3E4DE5] mt-2"></div>
              <p className="text-sm">
                Total appointments for August 2025: <strong>{metrics.totalAppointments.toLocaleString()}</strong>
              </p>
            </div>
            <div className="flex items-start gap-3" data-testid="insight-dna-count">
              <div className="h-2 w-2 rounded-full bg-amber-500 mt-2"></div>
              <p className="text-sm">
                DNA rate of <strong>{metrics.dnaRate}%</strong> represents {dnaCount.toLocaleString()} missed appointments
              </p>
            </div>
            <div className="flex items-start gap-3" data-testid="insight-national-comparison">
              <div className="h-2 w-2 rounded-full bg-[#00C6C6] mt-2"></div>
              <p className="text-sm">
                National average DNA rate is typically 5-7%, this practice is {metrics.dnaRate > 7 ? 'above' : 'within'} the expected range
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <AppShell user={user.user} onLogout={handleLogout}>
      <div className="p-6">
        {renderContent()}
      </div>
    </AppShell>
  );
}
