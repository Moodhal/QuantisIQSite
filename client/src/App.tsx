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
