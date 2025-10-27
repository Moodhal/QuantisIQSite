import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ScopeSelector } from "@/components/app/ScopeSelector";
import { 
  Home, Building2, Users, Clock, MessageSquare, Bell as BellIcon, 
  FileText, Workflow, Bot, Shield, Search as SearchIcon, 
  TrendingUp, Settings, FolderOpen, Menu, X, ChevronDown,
  LogOut, User as UserIcon, HeartPulse
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";

interface AppShellProps {
  children: React.ReactNode;
  user: {
    name: string;
    email: string;
    role: string;
    org?: { name: string };
  };
  onLogout: () => void;
}

const navSections = [
  {
    group: "Discover",
    items: [
      { id: "overview", label: "Overview", icon: Home, path: "/discover/overview" },
      { id: "practice", label: "Practice Profile", icon: Building2, path: "/discover/practice-profile" },
      { id: "population", label: "Population & Needs", icon: HeartPulse, path: "/discover/population-needs" },
      { id: "access", label: "Access & Triage", icon: Clock, path: "/discover/access-triage" },
      { id: "people", label: "People & Roles", icon: Users, path: "/discover/people-roles" },
    ],
  },
  {
    group: "Design",
    items: [
      { id: "onboarding", label: "Onboarding Checklist", icon: FileText, path: "/design/onboarding" },
      { id: "integrations", label: "Integrations Setup", icon: Workflow, path: "/design/integrations" },
      { id: "notifications", label: "Notifications & Alerts", icon: BellIcon, path: "/design/notifications" },
    ],
  },
  {
    group: "Decide",
    items: [
      { id: "reports", label: "Reports & Exports", icon: FileText, path: "/decide/reports-exports" },
    ],
  },
  {
    group: "Deliver",
    items: [
      { id: "workflow", label: "Workflow, Docs & Recalls", icon: FolderOpen, path: "/deliver/workflow-docs-recalls" },
    ],
  },
  {
    group: "Drive",
    items: [
      { id: "audits", label: "Audits & Safety", icon: Shield, path: "/drive/audits-safety" },
      { id: "privacy", label: "Privacy & Security", icon: Settings, path: "/drive/privacy-security" },
    ],
  },
];

const fiveDStages = [
  { id: "discover", label: "Discover", path: "/discover/overview" },
  { id: "design", label: "Design", path: "/design/onboarding" },
  { id: "decide", label: "Decide", path: "/decide/reports-exports" },
  { id: "deliver", label: "Deliver", path: "/deliver/workflow-docs-recalls" },
  { id: "drive", label: "Drive", path: "/drive/audits-safety" },
];

export function AppShell({ children, user, onLogout }: AppShellProps) {
  const [location, setLocation] = useLocation();
  const [navOpen, setNavOpen] = useState(true);

  return (
    <div className="h-screen flex flex-col bg-background" data-testid="app-shell">
      {/* Header */}
      <header 
        className="h-16 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50"
        data-testid="app-header"
      >
        <div className="h-full px-6 flex items-center gap-4">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setNavOpen(!navOpen)}
              className="lg:hidden"
              data-testid="button-toggle-nav"
            >
              {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-[#3E4DE5] to-[#00C6C6] flex items-center justify-center">
                <span className="text-white font-bold text-sm">Q</span>
              </div>
              <span className="font-semibold text-lg hidden sm:inline">QuantisIQ</span>
            </div>
          </div>

          {/* Scope Selector */}
          <ScopeSelector />

          {/* Search */}
          <div className="flex-1 max-w-md mx-4 hidden md:block">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search..."
                className="pl-9"
                data-testid="input-global-search"
              />
            </div>
          </div>

          {/* Right side */}
          <div className="ml-auto flex items-center gap-2">
            {/* Notifications */}
            <Button variant="ghost" size="icon" data-testid="button-notifications">
              <BellIcon className="h-5 w-5" />
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2" data-testid="button-user-menu">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#3E4DE5] to-[#00C6C6] flex items-center justify-center">
                    <span className="text-white text-sm font-semibold">
                      {user.name.charAt(0)}
                    </span>
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium">{user.name}</div>
                    <div className="text-xs text-muted-foreground">{user.role.replace(/_/g, ' ')}</div>
                  </div>
                  <ChevronDown className="h-4 w-4 opacity-50 hidden md:inline" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation('/account/profile')}>
                  <UserIcon className="h-4 w-4 mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setLocation('/design/integrations')}>
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} data-testid="button-logout">
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* 5-D Stage Tracker */}
      <div 
        className="border-b bg-background/50 backdrop-blur"
        data-testid="stage-tracker"
      >
        <div className="px-6 py-2">
          <div className="flex items-center gap-2 overflow-x-auto">
            {fiveDStages.map((stage, idx) => {
              const isActive = location.startsWith(`/${stage.id}`);
              return (
                <div key={stage.id} className="flex items-center gap-2">
                  <button
                    onClick={() => setLocation(stage.path)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all hover-elevate ${
                      isActive 
                        ? 'bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white' 
                        : 'bg-muted text-foreground'
                    }`}
                    data-testid={`header-chip-${stage.id}`}
                  >
                    {stage.label}
                  </button>
                  {idx < fiveDStages.length - 1 && (
                    <div className="text-muted-foreground">→</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Nav */}
        <aside 
          className={`${
            navOpen ? 'w-64' : 'w-0'
          } border-r bg-background transition-all duration-200 overflow-hidden lg:w-64`}
          data-testid="leftnav"
        >
          <nav className="p-4 space-y-4">
            {navSections.map((section) => (
              <div key={section.group}>
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 px-3">
                  {section.group}
                </div>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location === item.path;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setLocation(item.path)}
                        className={`w-full flex items-center justify-start text-left gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white'
                            : 'text-slate-700 hover-elevate'
                        }`}
                        data-testid={`nav-${item.id}`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
