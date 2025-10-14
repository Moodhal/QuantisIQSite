import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Home, Building2, Users, Clock, MessageSquare, Bell as BellIcon, 
  FileText, Workflow, Bot, Shield, Search as SearchIcon, 
  TrendingUp, Settings, FolderOpen, Menu, X, ChevronDown,
  LogOut, User as UserIcon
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
  { id: "overview", label: "Overview", icon: Home, path: "/app/overview" },
  { id: "practice", label: "Practice Profile", icon: Building2, path: "/app/practice" },
  { id: "people", label: "People & Roles", icon: Users, path: "/app/people" },
  { id: "access", label: "Access & Triage", icon: Clock, path: "/app/access" },
  { id: "comms", label: "Communications", icon: MessageSquare, path: "/app/communications" },
  { id: "recall", label: "Recall", icon: BellIcon, path: "/app/recall" },
  { id: "workflow", label: "Workflow & Docs", icon: Workflow, path: "/app/workflow" },
  { id: "ai", label: "AI Reception", icon: Bot, path: "/app/ai-reception" },
  { id: "governance", label: "Governance & Safety", icon: Shield, path: "/app/governance" },
  { id: "vendors", label: "Deep Dive & Vendors", icon: SearchIcon, path: "/app/vendors" },
  { id: "plan", label: "Plan & Progress", icon: TrendingUp, path: "/app/plan" },
  { id: "quality", label: "Quality", icon: TrendingUp, path: "/app/quality" },
  { id: "files", label: "Files", icon: FolderOpen, path: "/app/files" },
  { id: "settings", label: "Settings", icon: Settings, path: "/app/settings" },
];

const qStages = [
  { id: "query", label: "Query", progress: 80 },
  { id: "quantify", label: "Quantify", progress: 60 },
  { id: "quote", label: "Quote", progress: 40 },
  { id: "quickstart", label: "Quickstart", progress: 20 },
  { id: "quality", label: "Quality", progress: 0 },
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

          {/* Org/Site Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="ml-2 gap-2" data-testid="button-org-switcher">
                <Building2 className="h-4 w-4" />
                <span className="hidden md:inline">{user.org?.name || "Select Organization"}</span>
                <ChevronDown className="h-4 w-4 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              <DropdownMenuLabel>Organizations</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Building2 className="h-4 w-4 mr-2" />
                {user.org?.name || "Default Organization"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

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
                <DropdownMenuItem>
                  <UserIcon className="h-4 w-4 mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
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

      {/* Q-Stage Tracker */}
      <div 
        className="border-b bg-background/50 backdrop-blur"
        data-testid="qstage-tracker"
      >
        <div className="px-6 py-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            {qStages.map((stage, idx) => (
              <div key={stage.id} className="flex items-center gap-2">
                <div className="flex flex-col items-center min-w-[80px]">
                  <div className="text-xs font-semibold text-foreground mb-1">
                    {stage.label}
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] transition-all duration-500"
                      style={{ width: `${stage.progress}%` }}
                    />
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {stage.progress}%
                  </div>
                </div>
                {idx < qStages.length - 1 && (
                  <div className="text-muted-foreground">•</div>
                )}
              </div>
            ))}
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
          <nav className="p-4 space-y-1">
            {navSections.map((section) => {
              const Icon = section.icon;
              const isActive = location === section.path;
              return (
                <button
                  key={section.id}
                  onClick={() => setLocation(section.path)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-[#3E4DE5] to-[#00C6C6] text-white'
                      : 'text-slate-700 hover-elevate'
                  }`}
                  data-testid={`nav-${section.id}`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{section.label}</span>
                </button>
              );
            })}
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
