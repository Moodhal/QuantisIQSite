import { AppShell } from "@/components/app/AppShell";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";

export default function WorkflowDocsRecallsPage() {
  const [, setLocation] = useLocation();
  
  const { data: user } = useQuery<{ user: any }>({
    queryKey: ['/api/auth/me'],
  });

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    setLocation('/login');
  };

  if (!user?.user) {
    setLocation('/login');
    return null;
  }

  return (
    <AppShell user={user.user} onLogout={handleLogout}>
      <div className="p-6">
        <h1 className="text-2xl font-semibold mb-6">Workflow, Docs & Recalls</h1>
        <p className="text-muted-foreground">This page is under construction.</p>
      </div>
    </AppShell>
  );
}
