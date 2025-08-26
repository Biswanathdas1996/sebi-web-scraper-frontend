import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import Home from "@/pages/home";
import Documentation from "@/pages/Documentation";
import AnalysisResults from "@/pages/AnalysisResults";
import DatabaseViewer from "@/pages/DatabaseViewer";
import AIChat from "@/pages/AIChat";
import TeamTasks from "@/pages/TeamTasks";
import Notifications from "@/pages/Notifications";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/documentation" component={Documentation} />
        <Route path="/analysis-results" component={AnalysisResults} />
        <Route path="/database" component={DatabaseViewer} />
        <Route path="/ai-chat" component={AIChat} />
        <Route path="/team-tasks" component={TeamTasks} />
        <Route path="/notifications" component={Notifications} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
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
