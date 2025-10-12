import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Home from "@/pages/home";
import PlatformPage from "@/pages/platform";
import GPPathfinderClinics from "@/pages/gp-pathfinder-clinics";
import InsightArticle from "@/pages/insight-article";
import LoginPage from "@/pages/login";
import ResetPasswordPage from "@/pages/reset-password";
import AppHome from "@/pages/app-home";
import NeedsAttention from "@/pages/needs-attention";
import Governance from "@/pages/governance";
import Dashboards from "@/pages/dashboards";
import DeepDive from "@/pages/deep-dive";
import ContentManagement from "@/pages/content-management";
import Connectors from "@/pages/connectors";
import Programmes from "@/pages/programmes";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/platform" component={PlatformPage} />
      <Route path="/experience/gp-pathfinder-clinics" component={GPPathfinderClinics} />
      <Route path="/insights/:slug" component={InsightArticle} />
      <Route path="/login" component={LoginPage} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      <Route path="/app/home" component={AppHome} />
      <Route path="/app/needs-attention" component={NeedsAttention} />
      <Route path="/app/governance/:rest*" component={Governance} />
      <Route path="/app/governance" component={Governance} />
      <Route path="/app/dashboards/:rest*" component={Dashboards} />
      <Route path="/app/dashboards" component={Dashboards} />
      <Route path="/app/deep-dive" component={DeepDive} />
      <Route path="/app/content/:rest*" component={ContentManagement} />
      <Route path="/app/content" component={ContentManagement} />
      <Route path="/app/admin/connectors" component={Connectors} />
      <Route path="/app/programmes/:rest*" component={Programmes} />
      <Route path="/app/programmes" component={Programmes} />
      <Route path="/app/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
