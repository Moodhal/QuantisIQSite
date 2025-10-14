import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { TourSystem, TourTrigger } from "@/components/app/TourSystem";
import { SetupWizard } from "@/components/app/SetupWizard";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Building2, FileText, AlertCircle, Users, TrendingUp, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  org?: { name: string };
}

interface DashboardData {
  sites: number;
  programmes: { total: number; enabled: number };
  hazards: { total: number; open: number };
  vendors: { total: number; active: number };
}

const tourSteps = [
  {
    id: "welcome",
    title: "Welcome to QuantisIQ",
    content: "This is your Overview dashboard. Here you'll see key metrics and quick actions for your practice network.",
  },
  {
    id: "qstage",
    title: "Q-Stage Tracker",
    content: "Track your progress through the Query → Quantify → Quote → Quickstart → Quality stages. Each stage guides you through setting up and optimizing your practice.",
  },
  {
    id: "cards",
    title: "Dashboard Cards",
    content: "Each card shows a summary and health indicator. Click 'View details →' to drill into specific areas like Sites, Programmes, Hazards, and Vendors.",
  },
];

export default function OverviewPage() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [showTour, setShowTour] = useState(false);
  const [showSetupWizard, setShowSetupWizard] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userRes, progRes, hazRes, vendRes, siteRes] = await Promise.all([
          fetch('/api/auth/me', { credentials: 'include' }),
          fetch('/api/programmes', { credentials: 'include' }),
          fetch('/api/hazards', { credentials: 'include' }),
          fetch('/api/vendors', { credentials: 'include' }),
          fetch('/api/sites', { credentials: 'include' }),
        ]);

        if (!userRes.ok) {
          setLocation('/login');
          return;
        }

        const [userData, progData, hazData, vendData, siteData] = await Promise.all([
          userRes.json(),
          progRes.json(),
          hazRes.json(),
          vendRes.json(),
          siteRes.json(),
        ]);

        if (userData.user) setUser(userData.user);
        
        setData({
          sites: siteData.data?.length || 0,
          programmes: {
            total: progData.data?.length || 0,
            enabled: progData.data?.filter((p: any) => p.enabled).length || 0,
          },
          hazards: {
            total: hazData.data?.length || 0,
            open: hazData.data?.filter((h: any) => h.status !== 'Closed').length || 0,
          },
          vendors: {
            total: vendData.data?.length || 0,
            active: vendData.data?.filter((v: any) => ['Discovery', 'Reviewed', 'Recommended'].includes(v.status)).length || 0,
          },
        });

        // Check if setup is complete
        const setupCompleted = localStorage.getItem('setup_completed');
        if (!setupCompleted && (siteData.data?.length || 0) === 0) {
          setShowSetupWizard(true);
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
        setLocation('/login');
      }
    };

    fetchData();
  }, [setLocation]);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { 
        method: 'POST',
        credentials: 'include' 
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLocation('/login');
    }
  };

  if (!user || !data) return null;

  const getStatusBadge = (current: number, total: number, type: 'success' | 'warning' | 'danger') => {
    const colors = {
      success: 'bg-green-100 text-green-800 border-green-200',
      warning: 'bg-amber-100 text-amber-800 border-amber-200',
      danger: 'bg-red-100 text-red-800 border-red-200',
    };
    return <Badge variant="outline" className={colors[type]}>{current}/{total}</Badge>;
  };

  return (
    <AppShell user={user} onLogout={handleLogout}>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <Breadcrumbs items={[{ label: "Overview" }]} />
            <h1 className="text-3xl font-bold mt-2">Overview</h1>
            <p className="text-muted-foreground mt-1">
              Welcome back, {user.name.split(' ')[0]}
            </p>
          </div>
          <TourTrigger tourId="overview" onStart={() => setShowTour(true)} />
        </div>

        {/* Dashboard Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Sites Card */}
          <Card 
            className="card-brand cursor-pointer"
            onClick={() => setLocation('/app/practice')}
            data-testid="card-sites"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">Sites</CardTitle>
              <Building2 className="h-4 w-4 text-[#3E4DE5]" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{data.sites}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Practice sites
              </p>
              <div className="mt-4 h-12 flex items-end gap-1">
                {/* Mini sparkline */}
                {[65, 72, 68, 80, 85, 78, 82].map((val, idx) => (
                  <div
                    key={idx}
                    className="flex-1 bg-gradient-to-t from-[#3E4DE5] to-[#00C6C6] rounded-t opacity-60"
                    style={{ height: `${val}%` }}
                  />
                ))}
              </div>
            </CardContent>
            <CardFooter className="pt-0">
              <button className="text-sm text-[#3E4DE5] hover:text-[#00C6C6] transition-colors flex items-center gap-1 font-medium">
                View details <ArrowRight className="h-3 w-3" />
              </button>
            </CardFooter>
          </Card>

          {/* Programmes Card */}
          <Card 
            className="card-brand cursor-pointer"
            onClick={() => setLocation('/app/governance')}
            data-testid="card-programmes"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">Programmes</CardTitle>
              <FileText className="h-4 w-4 text-[#00C6C6]" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{data.programmes.enabled}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Active programmes
              </p>
              <div className="mt-4">
                {getStatusBadge(data.programmes.enabled, data.programmes.total, data.programmes.enabled === data.programmes.total ? 'success' : 'warning')}
              </div>
            </CardContent>
            <CardFooter className="pt-0">
              <button className="text-sm text-[#00C6C6] hover:text-[#3E4DE5] transition-colors flex items-center gap-1 font-medium">
                View details <ArrowRight className="h-3 w-3" />
              </button>
            </CardFooter>
          </Card>

          {/* Hazards Card */}
          <Card 
            className="card-brand cursor-pointer"
            onClick={() => setLocation('/app/governance')}
            data-testid="card-hazards"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">Hazards</CardTitle>
              <AlertCircle className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{data.hazards.open}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Open hazards
              </p>
              <div className="mt-4">
                {getStatusBadge(
                  data.hazards.open, 
                  data.hazards.total, 
                  data.hazards.open === 0 ? 'success' : data.hazards.open < 5 ? 'warning' : 'danger'
                )}
              </div>
            </CardContent>
            <CardFooter className="pt-0">
              <button className="text-sm text-amber-600 hover:text-amber-700 transition-colors flex items-center gap-1 font-medium">
                View details <ArrowRight className="h-3 w-3" />
              </button>
            </CardFooter>
          </Card>

          {/* Vendors Card */}
          <Card 
            className="card-brand cursor-pointer"
            onClick={() => setLocation('/app/vendors')}
            data-testid="card-vendors"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">Vendors</CardTitle>
              <Users className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{data.vendors.active}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Active evaluations
              </p>
              <div className="mt-4">
                {getStatusBadge(data.vendors.active, data.vendors.total, 'success')}
              </div>
            </CardContent>
            <CardFooter className="pt-0">
              <button className="text-sm text-purple-600 hover:text-purple-700 transition-colors flex items-center gap-1 font-medium">
                View details <ArrowRight className="h-3 w-3" />
              </button>
            </CardFooter>
          </Card>

          {/* DCB0160 Compliance Card */}
          <Card 
            className="card-brand cursor-pointer"
            onClick={() => setLocation('/app/quality')}
            data-testid="card-compliance"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold">DCB0160 Compliance</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">87%</div>
              <p className="text-xs text-muted-foreground mt-1">
                Overall score
              </p>
              <div className="mt-4 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-500 to-emerald-500"
                  style={{ width: '87%' }}
                />
              </div>
            </CardContent>
            <CardFooter className="pt-0">
              <button className="text-sm text-green-600 hover:text-green-700 transition-colors flex items-center gap-1 font-medium">
                View details <ArrowRight className="h-3 w-3" />
              </button>
            </CardFooter>
          </Card>

          {/* Quick Actions Card */}
          <Card className="card-brand" data-testid="card-quick-actions">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <button 
                onClick={() => setLocation('/app/practice')}
                className="w-full text-left px-3 py-2 rounded-lg hover-elevate active-elevate-2 text-sm transition-all duration-200"
              >
                + Add new site
              </button>
              <button 
                onClick={() => setLocation('/app/governance')}
                className="w-full text-left px-3 py-2 rounded-lg hover-elevate active-elevate-2 text-sm transition-all duration-200"
              >
                + Create hazard report
              </button>
              <button 
                onClick={() => setLocation('/app/vendors')}
                className="w-full text-left px-3 py-2 rounded-lg hover-elevate active-elevate-2 text-sm transition-all duration-200"
              >
                + Start vendor evaluation
              </button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tour System */}
      {showTour && (
        <TourSystem
          tourId="overview"
          steps={tourSteps}
          onComplete={() => setShowTour(false)}
        />
      )}

      {/* Setup Wizard */}
      <SetupWizard 
        open={showSetupWizard} 
        onComplete={() => {
          setShowSetupWizard(false);
          window.location.reload();
        }} 
      />
    </AppShell>
  );
}
