import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { EmptyState } from "@/components/app/EmptyState";
import { Settings as SettingsIcon } from "lucide-react";

export default function SettingsPage() {
  const [, setLocation] = useLocation();
  const [user, setUser] = useState<any>(null);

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
      <div className="p-6 space-y-6">
        <div>
          <Breadcrumbs items={[{ label: "Settings" }]} />
          <h1 className="text-3xl font-bold mt-2">Settings</h1>
        </div>
        <EmptyState
          icon={SettingsIcon}
          title="Settings coming soon"
          description="Configure application settings, integrations, and user preferences."
          actionLabel="Go to Overview"
          onAction={() => setLocation('/app/overview')}
        />
      </div>
    </AppShell>
  );
}
