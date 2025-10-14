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
import OverviewPage from "@/pages/app/overview";
import PracticePage from "@/pages/app/practice";
import PeoplePage from "@/pages/app/people";
import AccessPage from "@/pages/app/access";
import CommunicationsPage from "@/pages/app/communications";
import RecallPage from "@/pages/app/recall";
import WorkflowPage from "@/pages/app/workflow";
import AIReceptionPage from "@/pages/app/ai-reception";
import GovernancePage from "@/pages/app/governance";
import VendorsPage from "@/pages/app/vendors";
import PlanPage from "@/pages/app/plan";
import QualityPage from "@/pages/app/quality";
import FilesPage from "@/pages/app/files";
import SettingsPage from "@/pages/app/settings";
import NotFound from "@/pages/not-found";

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
      
      {/* App Routes */}
      <Route path="/app/home">
        {() => <Redirect to="/app/overview" />}
      </Route>
      <Route path="/app/overview" component={OverviewPage} />
      <Route path="/app/practice" component={PracticePage} />
      <Route path="/app/people" component={PeoplePage} />
      <Route path="/app/access" component={AccessPage} />
      <Route path="/app/communications" component={CommunicationsPage} />
      <Route path="/app/recall" component={RecallPage} />
      <Route path="/app/workflow" component={WorkflowPage} />
      <Route path="/app/ai-reception" component={AIReceptionPage} />
      <Route path="/app/governance" component={GovernancePage} />
      <Route path="/app/vendors" component={VendorsPage} />
      <Route path="/app/plan" component={PlanPage} />
      <Route path="/app/quality" component={QualityPage} />
      <Route path="/app/files" component={FilesPage} />
      <Route path="/app/settings" component={SettingsPage} />
      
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
