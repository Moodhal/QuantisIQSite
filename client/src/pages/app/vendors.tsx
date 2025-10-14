import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { AppShell } from "@/components/app/AppShell";
import { Breadcrumbs } from "@/components/app/Breadcrumbs";
import { EmptyState } from "@/components/app/EmptyState";
import { Search } from "lucide-react";

export default function VendorsPage() {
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
          <Breadcrumbs items={[{ label: "Deep Dive & Vendors" }]} />
          <h1 className="text-3xl font-bold mt-2">Deep Dive & Vendors</h1>
        </div>
        <EmptyState
          icon={Search}
          title="Vendor management coming soon"
          description="Evaluate and manage vendor relationships, conduct deep dives, and track evaluations."
          actionLabel="Go to Overview"
          onAction={() => setLocation('/app/overview')}
        />
      </div>
    </AppShell>
  );
}
