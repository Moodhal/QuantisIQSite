import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Database, Users, Bell, Palette, Shield } from "lucide-react";
import { SitesTab } from "@/components/app/settings/SitesTab";
import { DataSourcesTab } from "@/components/app/settings/DataSourcesTab";
import { Card, CardContent } from "@/components/ui/card";

export default function SettingsPage() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("sites");

  useEffect(() => {
    fetch('/api/auth/me', { credentials: 'include' })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => setUser(data.user))
      .catch(() => setLocation('/login'));
  }, [setLocation]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  if (!user) return null;

  return (
    <AppShell user={user} onLogout={handleLogout}>
      <div className="p-6 space-y-6" data-testid="settings-page">
        <div>
          <Breadcrumbs items={[{ label: "Settings" }]} />
          <h1 className="text-3xl font-bold mt-2">Settings</h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your organization, sites, data sources, and preferences
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} data-testid="settings-tabs">
          <TabsList className="grid w-full grid-cols-7 mb-6">
            <TabsTrigger value="organisation" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Organisation</span>
            </TabsTrigger>
            <TabsTrigger value="sites" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              <span className="hidden sm:inline">Sites</span>
            </TabsTrigger>
            <TabsTrigger value="datasources" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              <span className="hidden sm:inline">Data Sources</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Users & Roles</span>
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
            <TabsTrigger value="branding" className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              <span className="hidden sm:inline">Branding</span>
            </TabsTrigger>
            <TabsTrigger value="privacy" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Privacy</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="organisation" className="space-y-6">
            <Card className="card-brand">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4">Organisation Details</h2>
                <p className="text-sm text-slate-600">Organisation settings coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sites" className="space-y-6">
            <SitesTab />
          </TabsContent>

          <TabsContent value="datasources" className="space-y-6">
            <DataSourcesTab />
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card className="card-brand">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4">Users & Roles</h2>
                <p className="text-sm text-slate-600">User management coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card className="card-brand">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4">Notification Settings</h2>
                <p className="text-sm text-slate-600">Notification preferences coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="branding" className="space-y-6">
            <Card className="card-brand">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4">Branding</h2>
                <p className="text-sm text-slate-600">Branding customization coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="privacy" className="space-y-6">
            <Card className="card-brand">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4">Privacy & Security</h2>
                <p className="text-sm text-slate-600">Privacy settings coming soon</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
