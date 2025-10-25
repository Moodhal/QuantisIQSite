import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ActiveSiteProvider } from "@/context/ActiveSiteContext";
import Home from "@/pages/home";
import PlatformPage from "@/pages/platform";
import GPPathfinderClinics from "@/pages/gp-pathfinder-clinics";
import InsightArticle from "@/pages/insight-article";
import LoginPage from "@/pages/login";
import ResetPasswordPage from "@/pages/reset-password";
import NotFound from "@/pages/not-found";

// Discover Routes
import OverviewPage from "@/pages/discover/overview";
import PracticeProfilePage from "@/pages/discover/practice-profile";
import PopulationNeedsPage from "@/pages/discover/population-needs";
import AccessTriagePage from "@/pages/discover/access-triage";
import PeopleRolesPage from "@/pages/discover/people-roles";

// Design Routes
import OnboardingPage from "@/pages/design/onboarding";
import IntegrationsPage from "@/pages/design/integrations";
import NotificationsPage from "@/pages/design/notifications";

// Decide Routes
import ReportsExportsPage from "@/pages/decide/reports-exports";

// Deliver Routes
import WorkflowDocsRecallsPage from "@/pages/deliver/workflow-docs-recalls";

// Drive Routes
import AuditsSafetyPage from "@/pages/drive/audits-safety";
import PrivacySecurityPage from "@/pages/drive/privacy-security";

// Account Routes
import ProfilePage from "@/pages/account/profile";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/platform" component={PlatformPage} />
      <Route path="/experience/gp-pathfinder-clinics" component={GPPathfinderClinics} />
      <Route path="/insights/:slug" component={InsightArticle} />
      <Route path="/login" component={LoginPage} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      
      {/* Discover Routes */}
      <Route path="/discover/overview" component={OverviewPage} />
      <Route path="/discover/practice-profile" component={PracticeProfilePage} />
      <Route path="/discover/population-needs" component={PopulationNeedsPage} />
      <Route path="/discover/access-triage" component={AccessTriagePage} />
      <Route path="/discover/people-roles" component={PeopleRolesPage} />
      
      {/* Design Routes */}
      <Route path="/design/onboarding" component={OnboardingPage} />
      <Route path="/design/integrations" component={IntegrationsPage} />
      <Route path="/design/notifications" component={NotificationsPage} />
      
      {/* Decide Routes */}
      <Route path="/decide/reports-exports" component={ReportsExportsPage} />
      
      {/* Deliver Routes */}
      <Route path="/deliver/workflow-docs-recalls" component={WorkflowDocsRecallsPage} />
      
      {/* Drive Routes */}
      <Route path="/drive/audits-safety" component={AuditsSafetyPage} />
      <Route path="/drive/privacy-security" component={PrivacySecurityPage} />
      
      {/* Account Routes */}
      <Route path="/account/profile" component={ProfilePage} />
      
      {/* Redirects from old /app/* routes to new structure */}
      <Route path="/app/:rest*">
        {() => <Redirect to="/discover/overview" />}
      </Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ActiveSiteProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ActiveSiteProvider>
    </QueryClientProvider>
  );
}

export default App;
