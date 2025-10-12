import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Database, Users, Bell, Palette, Shield, MapPin } from "lucide-react";
import { SitesTab } from "@/components/settings/SitesTab";
import { DataSourcesTab } from "@/components/settings/DataSourcesTab";
import { UsersRolesTab } from "@/components/settings/UsersRolesTab";
import { NotificationsTab } from "@/components/settings/NotificationsTab";
import { BrandingTab } from "@/components/settings/BrandingTab";
import { PrivacyTab } from "@/components/settings/PrivacyTab";
import { OrganisationTab } from "@/components/settings/OrganisationTab";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("organisation");

  // Check if user is admin
  const { data: authResponse } = useQuery<any>({ queryKey: ["/api/auth/me"] });
  const user = authResponse?.user;
  
  if (!user || user.role !== 'ORG_ADMIN') {
    return (
      <div className="flex items-center justify-center h-screen">
        <Card className="p-8 text-center">
          <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h2 className="text-xl font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground">
            Only administrators can access settings.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-6 p-6" data-testid="settings-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your organisation, sites, and data sources
          </p>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} data-testid="settings-tabs">
        <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:inline-grid">
          <TabsTrigger value="organisation" className="gap-2">
            <Building2 className="h-4 w-4" />
            <span className="hidden sm:inline">Organisation</span>
          </TabsTrigger>
          <TabsTrigger value="sites" className="gap-2">
            <MapPin className="h-4 w-4" />
            <span className="hidden sm:inline">Sites</span>
          </TabsTrigger>
          <TabsTrigger value="data-sources" className="gap-2">
            <Database className="h-4 w-4" />
            <span className="hidden sm:inline">Data Sources</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2">
            <Users className="h-4 w-4" />
            <span className="hidden sm:inline">Users & Roles</span>
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-2">
            <Bell className="h-4 w-4" />
            <span className="hidden sm:inline">Notifications</span>
          </TabsTrigger>
          <TabsTrigger value="branding" className="gap-2">
            <Palette className="h-4 w-4" />
            <span className="hidden sm:inline">Branding</span>
          </TabsTrigger>
          <TabsTrigger value="privacy" className="gap-2">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Privacy</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="organisation" className="mt-6">
          <OrganisationTab />
        </TabsContent>

        <TabsContent value="sites" className="mt-6">
          <SitesTab />
        </TabsContent>

        <TabsContent value="data-sources" className="mt-6">
          <DataSourcesTab />
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <UsersRolesTab />
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <NotificationsTab />
        </TabsContent>

        <TabsContent value="branding" className="mt-6">
          <BrandingTab />
        </TabsContent>

        <TabsContent value="privacy" className="mt-6">
          <PrivacyTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
