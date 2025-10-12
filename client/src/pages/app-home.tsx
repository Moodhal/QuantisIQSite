import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { DashboardCard } from "@/components/DashboardCard";
import {
  AlertCircle,
  FileText,
  Users,
  Building2,
  TrendingUp,
  CheckCircle,
  Clock,
  Shield,
  Activity,
  Globe,
  Smartphone,
  Grid3x3,
  FileCheck,
  GitBranch,
  Zap,
  PlayCircle,
  Settings as SettingsIcon,
} from "lucide-react";
import {
  generateSparkline,
  calculateRAG,
  connectors,
  formatDataFreshness,
  getPeriodLabel,
  type ConnectorStatus,
} from "@/lib/dashboard-utils";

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
  const [loading, setLoading] = useState(true);
  const [lastRefresh] = useState(new Date());

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await fetch('/api/auth/me', { credentials: 'include' });
        
        if (!response.ok) {
          setLocation('/login');
          return;
        }

        const data = await response.json();
        if (data.user) setUser(data.user);
      } catch (error) {
        console.error('Failed to fetch user:', error);
        setLocation('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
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

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  // Role-aware card selection
  const isCSO = user.role === 'CSO';
  const isViewer = user.role === 'VIEWER' || user.role === 'AUDITOR';
  
  // Demo metrics with sparklines
  const myActionsSparkline = generateSparkline('my-actions', 12, 0.4);
  const reviewsSparkline = generateSparkline('reviews', 8, 0.3);
  const highRisksSparkline = generateSparkline('high-risks', 5, 0.2);
  const incidentsSparkline = generateSparkline('incidents', 3, 0.5);
  const sitesSparkline = generateSparkline('sites', 2, 0.3);
  const dtacSparkline = generateSparkline('dtac', 65, 0.1);
  const digitalAccessSparkline = generateSparkline('digital', 78, 0.15);
  const nhsAppSparkline = generateSparkline('nhs-app', 42, 0.2);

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
              <p className="text-xs text-muted-foreground">{user.org?.name || 'Platform'}</p>
            </div>
          </div>
          
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium" data-testid="text-username">{user.name}</p>
              <p className="text-xs text-muted-foreground">{user.role.replace('_', ' ')}</p>
            </div>
            {user.role === 'ORG_ADMIN' && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setLocation('/app/settings')}
                data-testid="button-settings"
              >
                <SettingsIcon className="h-4 w-4 mr-2" />
                Settings
              </Button>
            )}
            <Button variant="outline" onClick={handleLogout} size="sm" data-testid="button-logout">
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Status Strip */}
      <div 
        className="border-b bg-gradient-to-r from-background via-primary/5 to-background px-6 py-3"
        data-testid="home-status-strip"
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{user.org?.name || 'All Sites'}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">{getPeriodLabel()}</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              Last refresh: {formatDataFreshness(lastRefresh)}
            </span>
          </div>
          
          <div className="flex items-center gap-2 ml-auto">
            {connectors.map((connector) => (
              <button
                key={connector.id}
                onClick={() => setLocation('/app/admin/connectors')}
                className="hover-elevate"
                data-testid={`connector-${connector.id}`}
              >
                <Badge
                  variant={connector.status === 'connected' ? 'default' : 'outline'}
                  className="text-xs"
                >
                  {connector.name}
                </Badge>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Welcome */}
          <div>
            <h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
            <p className="text-muted-foreground mt-1">Welcome back, {user.name.split(' ')[0]}</p>
          </div>

          {/* Role-Aware Top Row */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {isCSO ? (
              <>
                <DashboardCard
                  title="Approvals Queue"
                  tooltip="CSRMs in review + Safety Cases submitted + Templates pending"
                  metric="7"
                  subtext="4 CSRM • 2 Safety Cases • 1 Template"
                  sparkline={myActionsSparkline}
                  href="/app/needs-attention?type=approvals"
                  icon={<CheckCircle className="h-4 w-4" />}
                  testId="card-approvals-queue"
                />
                <DashboardCard
                  title="High Risks"
                  tooltip="Hazards with residual risk ≥ 12/25"
                  metric="5"
                  subtext="Top risks listed in governance"
                  sparkline={highRisksSparkline}
                  rag={calculateRAG(5, { red: 5, amber: 3 })}
                  href="/app/governance?filter=high-risks"
                  icon={<AlertCircle className="h-4 w-4" />}
                  testId="card-high-risks"
                />
                <DashboardCard
                  title="Reviews Due"
                  tooltip="Due next 30 days: Safety File, CSRM, DPIA, DTAC"
                  metric="8"
                  subtext="3 this week • 5 next 2 weeks"
                  sparkline={reviewsSparkline}
                  href="/app/governance?filter=reviews_due"
                  icon={<FileText className="h-4 w-4" />}
                  testId="card-reviews-due"
                />
                <DashboardCard
                  title="Incidents (30d)"
                  tooltip="Incidents reported in last 30 days by severity"
                  metric="3"
                  subtext="1 High • 2 Medium"
                  sparkline={incidentsSparkline}
                  rag={calculateRAG(1, { red: 2, amber: 1 })}
                  href="/app/governance?filter=incidents"
                  icon={<AlertCircle className="h-4 w-4" />}
                  testId="card-incidents"
                />
              </>
            ) : isViewer ? (
              <>
                <DashboardCard
                  title="Assurance RAG"
                  tooltip="Site governance status: Red/Amber/Green"
                  metric="5 sites"
                  subtext="3 Green • 2 Amber • 0 Red"
                  rag="green"
                  href="/app/dashboards/overview"
                  icon={<Shield className="h-4 w-4" />}
                  testId="card-assurance-rag"
                />
                <DashboardCard
                  title="Overdue Governance"
                  tooltip="Reviews and actions past their due date"
                  metric="2"
                  subtext="1 DPIA • 1 Safety File review"
                  sparkline={reviewsSparkline}
                  rag={calculateRAG(2, { red: 3, amber: 1 })}
                  href="/app/governance?filter=overdue"
                  icon={<Clock className="h-4 w-4" />}
                  testId="card-overdue-governance"
                />
                <DashboardCard
                  title="Top Residual Risks"
                  tooltip="Highest residual risks across all sites"
                  metric="5"
                  subtext="Avg score: 14.2/25"
                  sparkline={highRisksSparkline}
                  rag="amber"
                  href="/app/governance?filter=top-risks"
                  icon={<AlertCircle className="h-4 w-4" />}
                  testId="card-top-risks"
                />
                <DashboardCard
                  title="DTAC Progress"
                  tooltip="Digital Technology Assessment Criteria completion"
                  metric="65%"
                  subtext="IG complete • Clinical Safety in progress"
                  sparkline={dtacSparkline}
                  rag="amber"
                  href="/app/governance/dtac"
                  icon={<FileCheck className="h-4 w-4" />}
                  testId="card-dtac"
                />
              </>
            ) : (
              <>
                <DashboardCard
                  title="My Actions"
                  tooltip="Open actions assigned to you"
                  metric="12"
                  subtext="5 due next 14d • 2 overdue"
                  sparkline={myActionsSparkline}
                  rag={calculateRAG(2, { red: 3, amber: 1 })}
                  href="/app/needs-attention?assignee=me"
                  icon={<CheckCircle className="h-4 w-4" />}
                  testId="card-my-actions"
                />
                <DashboardCard
                  title="Reviews Due"
                  tooltip="Due next 30 days: Safety File, CSRM, DPIA, DTAC"
                  metric="8"
                  subtext="3 this week • 5 next 2 weeks"
                  sparkline={reviewsSparkline}
                  href="/app/governance?filter=reviews_due"
                  icon={<FileText className="h-4 w-4" />}
                  testId="card-reviews-due"
                />
                <DashboardCard
                  title="Sites Needing Attention"
                  tooltip="Sites with overdue reviews or high risks"
                  metric="2"
                  subtext="Overdue governance items"
                  sparkline={sitesSparkline}
                  rag={calculateRAG(2, { red: 3, amber: 2 })}
                  href="/app/dashboards?filter=attention"
                  icon={<Building2 className="h-4 w-4" />}
                  testId="card-sites-attention"
                />
                <DashboardCard
                  title="Releases & Changes"
                  tooltip="Recent changes across programmes and templates"
                  metric="10"
                  subtext="Last 7 days"
                  href="/app/content?view=change-log"
                  icon={<GitBranch className="h-4 w-4" />}
                  testId="card-releases"
                />
              </>
            )}
          </div>

          {/* Deep Dive Summary Strip */}
          <Card className="p-6" data-testid="deep-dive-strip">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold mb-3">Deep Dive Status</h3>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">Discovery: 2</Badge>
                  <Badge variant="outline">Reviewed: 3</Badge>
                  <Badge variant="outline" className="bg-green-100 dark:bg-green-950 text-green-700 dark:text-green-400">
                    Recommended: 2
                  </Badge>
                  <Badge variant="outline" className="bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400">
                    Pending Decision: 1
                  </Badge>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="text-sm">
                  <span className="text-muted-foreground">Next decision due:</span>{' '}
                  <span className="font-medium">15 Oct 2025</span>
                </div>
                <Button 
                  onClick={() => setLocation('/app/deep-dive')} 
                  size="sm"
                  data-testid="button-open-deep-dive"
                >
                  Open Deep Dive →
                </Button>
              </div>
            </div>
          </Card>

          {/* Additional Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <DashboardCard
              title="Digital Access"
              tooltip="Online consultation requests and response times (GPAD)"
              metric="78%"
              subtext="Median response: 4.2 hours"
              sparkline={digitalAccessSparkline}
              badge="GPAD"
              rag="green"
              href="/app/dashboards?view=digital-access"
              icon={<Globe className="h-4 w-4" />}
              testId="card-digital-access"
            />
            
            <DashboardCard
              title="NHS App Uptake"
              tooltip="Percentage of patients registered on NHS App"
              metric="42%"
              subtext="8,450 registered • ↑ 3% this month"
              sparkline={nhsAppSparkline}
              badge="Connected"
              rag="amber"
              href="/app/dashboards?view=nhs-app"
              icon={<Smartphone className="h-4 w-4" />}
              testId="card-nhs-app"
            />
            
            <DashboardCard
              title="Programme Heatmap"
              tooltip="Programme completion across sites - click to explore"
              metric="3 programmes"
              subtext="5 sites • 87% avg completion"
              rag="green"
              href="/app/programmes"
              icon={<Grid3x3 className="h-4 w-4" />}
              testId="card-programme-heatmap"
            />
            
            <DashboardCard
              title="Website Audit Score"
              tooltip="Accessibility and broken links audit"
              metric="AA"
              subtext="0 broken links • 2 contrast issues"
              rag="green"
              href="/app/content?view=website-audit"
              icon={<FileCheck className="h-4 w-4" />}
              testId="card-website-audit"
            />
            
            <DashboardCard
              title="DTAC Progress"
              tooltip="Digital Technology Assessment Criteria domains"
              metric="65%"
              subtext="IG ✓ • Clinical Safety → • Usability ✓"
              sparkline={dtacSparkline}
              rag="amber"
              href="/app/governance/dtac"
              icon={<FileCheck className="h-4 w-4" />}
              testId="card-dtac-progress"
            />

            {/* Quick Actions Panel */}
            <Card className="p-6" data-testid="quick-actions">
              <h3 className="text-sm font-semibold mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <Button
                  onClick={() => setLocation('/app/governance?action=hazard-workshop')}
                  className="w-full justify-start"
                  variant="outline"
                  size="sm"
                  data-testid="button-start-hazard-workshop"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  Start Hazard Workshop
                </Button>
                <Button
                  onClick={() => setLocation('/app/governance?action=review-csrms')}
                  className="w-full justify-start"
                  variant="outline"
                  size="sm"
                  data-testid="button-review-csrms"
                >
                  <PlayCircle className="h-4 w-4 mr-2" />
                  Review Pending CSRMs
                </Button>
                <div className="pt-2 border-t space-y-2">
                  <button
                    onClick={() => setLocation('/app/programmes?action=new')}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors block w-full text-left"
                    data-testid="link-add-programme"
                  >
                    → Add Programme
                  </button>
                  <button
                    onClick={() => setLocation('/app/content?action=new-campaign')}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors block w-full text-left"
                    data-testid="link-create-campaign"
                  >
                    → Create Campaign
                  </button>
                </div>
              </div>
            </Card>
          </div>

          {/* Demo Data Notice */}
          <div className="text-center">
            <Badge variant="outline" className="text-xs">
              Demo data • Last refresh: {formatDataFreshness(lastRefresh)}
            </Badge>
          </div>
        </div>
      </main>
    </div>
  );
}
