import { Route, Switch } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import Dashboard from "@/pages/dashboard";
import AddFunds from "@/pages/add-funds";
import FundRequests from "@/pages/fund-requests";
import Orders from "@/pages/orders";
import AuthPage from "@/pages/auth";
import Tickets from "@/pages/tickets";
import Updates from "@/pages/updates";
import AdminDashboard from "@/pages/admin/dashboard";
import NotFound from "@/pages/not-found";
import { useStore } from '@/lib/store';
import { GlobalAnnouncement } from '@/components/GlobalAnnouncement';
import { useEffect } from 'react';

function Router() {
  const currentUser = useStore(state => state.currentUser);
  const refreshCurrentUser = useStore(state => state.refreshCurrentUser);

  // تحديث بيانات المستخدم تلقائياً عند فتح التطبيق وكل 10 ثواني
  useEffect(() => {
    if (currentUser && currentUser.id !== 0) {
      // تحديث فوري عند الفتح
      refreshCurrentUser();
      
      // تحديث كل 10 ثواني
      const interval = setInterval(() => {
        refreshCurrentUser();
      }, 10000);
      
      return () => clearInterval(interval);
    }
  }, [currentUser?.id, refreshCurrentUser]);

  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/addfunds" component={AddFunds} />
      <Route path="/fund-requests" component={FundRequests} />
      <Route path="/orders" component={Orders} />
      <Route path="/tickets" component={Tickets} />
      <Route path="/updates" component={Updates} /> {/* Added Updates route */}
      <Route path="/login" component={AuthPage} />
      <Route path="/register" component={AuthPage} />

      <Route path="/admin" component={AuthPage} />
      <Route path="/admin/dashboard" component={AdminDashboard} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router />
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;