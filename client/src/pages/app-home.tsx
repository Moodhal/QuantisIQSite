import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, FileText, Users, Activity, Building2, TrendingUp } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  org?: { name: string };
}

export default function AppHome() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<User | null>(null);
  const [programmes, setProgrammes] = useState<any[]>([]);
  const [hazards, setHazards] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [sites, setSites] = useState<any[]>([]);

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

        // Check if user is authenticated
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
        if (progData.data) setProgrammes(progData.data);
        if (hazData.data) setHazards(hazData.data);
        if (vendData.data) setVendors(vendData.data);
        if (siteData.data) setSites(siteData.data);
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

  if (!user) return null;

  const openHazards = hazards.filter(h => h.status !== 'Closed');
  const activeVendors = vendors.filter(v => ['Discovery', 'Reviewed', 'Recommended'].includes(v.status));
  const enabledProgrammes = programmes.filter(p => p.enabled);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-16 items-center px-6 gap-4">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <span className="text-white font-bold text-sm">Q</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold">QuantisIQ</h1>
              <p className="text-xs text-muted-foreground">{user.org?.name}</p>
            </div>
          </div>
          
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.role.replace('_', ' ')}</p>
            </div>
            <Button variant="outline" onClick={handleLogout} size="sm">Logout</Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
            <p className="text-muted-foreground mt-1">Welcome back, {user.name.split(' ')[0]}</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Sites Card */}
            <Card className="hover-elevate cursor-pointer" data-testid="card-sites">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Sites</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sites.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Total list size: {sites.reduce((sum, s) => sum + (s.listSize || 0), 0).toLocaleString()}
                </p>
              </CardContent>
            </Card>

            {/* Programmes Card */}
            <Card className="hover-elevate cursor-pointer" data-testid="card-programmes">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Programmes</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{enabledProgrammes.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {programmes.length - enabledProgrammes.length} awaiting activation
                </p>
              </CardContent>
            </Card>

            {/* Hazards Card */}
            <Card className="hover-elevate cursor-pointer" data-testid="card-hazards">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Open Hazards</CardTitle>
                <AlertCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{openHazards.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {hazards.length} total in register
                </p>
              </CardContent>
            </Card>

            {/* Vendors Card */}
            <Card className="hover-elevate cursor-pointer" data-testid="card-vendors">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Vendor Reviews</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeVendors.length}</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Active evaluations in progress
                </p>
              </CardContent>
            </Card>

            {/* DCB Compliance Card */}
            <Card className="hover-elevate" data-testid="card-compliance">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">DCB0160 Compliance</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">92%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  Across all sites
                </p>
              </CardContent>
            </Card>

            {/* Quick Actions Card */}
            <Card className="bg-gradient-to-br from-primary/5 to-secondary/5" data-testid="card-actions">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <Button variant="outline" size="sm" className="justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Start Hazard Workshop
                </Button>
                <Button variant="outline" size="sm" className="justify-start">
                  <FileText className="h-4 w-4 mr-2" />
                  Review Pending CSRMs
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Platform Demo Data</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Active Programmes ({enabledProgrammes.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {enabledProgrammes.map((p) => (
                      <li key={p.id} className="flex justify-between text-sm">
                        <span>{p.name}</span>
                        <span className="text-muted-foreground">{p.category}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Open Hazards ({openHazards.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {openHazards.map((h) => (
                      <li key={h.id} className="text-sm">
                        <div className="font-medium">{h.productName}</div>
                        <div className="text-muted-foreground text-xs">Risk: {h.riskRating} | {h.status}</div>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
