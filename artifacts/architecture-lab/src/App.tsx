import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

import { Shell } from '@/components/layout/Shell';
import Home from '@/pages/Home';
import Lab from '@/pages/Lab';
import Architecture from '@/pages/Architecture';
import Decisions from '@/pages/Decisions';
import RoleMapping from '@/pages/Role';
import Guide from '@/pages/Guide';
import CloudPractice from '@/pages/CloudPractice';
import About from '@/pages/About';

const queryClient = new QueryClient();

function Router() {
  return (
    <Shell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/lab" component={Lab} />
          <Route path="/architecture" component={Architecture} />
          <Route path="/decisions" component={Decisions} />
          <Route path="/role" component={RoleMapping} />
          <Route path="/guide" component={Guide} />
          <Route path="/cloud-practice" component={CloudPractice} />
          <Route path="/about" component={About} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Shell>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
