import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider } from "@/lib/auth-context";
import { RequireAuth, RequireAdmin } from "@/lib/protected";
import NotFound from "@/pages/not-found";

// Marketing
import Landing from "@/pages/marketing/landing";
import Contact from "@/pages/marketing/contact";
import Terms from "@/pages/marketing/terms";
import Privacy from "@/pages/marketing/privacy";

// Auth
import Login from "@/pages/auth/login";
import Register from "@/pages/auth/register";
import ForgotPassword from "@/pages/auth/forgot-password";

// Dashboard Layout
import DashboardLayout from "@/components/layout/dashboard-layout";
import MarketingLayout from "@/components/layout/marketing-layout";

// Dashboard Pages
import DashboardOverview from "@/pages/dashboard/overview";
import DashboardTopup from "@/pages/dashboard/topup";
import DashboardBuy from "@/pages/dashboard/buy";
import DashboardOrders from "@/pages/dashboard/orders";
import DashboardOrderDetail from "@/pages/dashboard/order-detail";
import DashboardProfile from "@/pages/dashboard/profile";

// Admin Pages
import AdminOverview from "@/pages/admin/overview";
import AdminUsers from "@/pages/admin/users";
import AdminTopups from "@/pages/admin/topups";
import AdminOrders from "@/pages/admin/orders";
import AdminPricing from "@/pages/admin/pricing";
import AdminProfit from "@/pages/admin/profit";
import AdminApiLogs from "@/pages/admin/api-logs";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      {/* Marketing */}
      <Route path="/" component={() => <MarketingLayout><Landing /></MarketingLayout>} />
      <Route path="/contact" component={() => <MarketingLayout><Contact /></MarketingLayout>} />
      <Route path="/terms" component={() => <MarketingLayout><Terms /></MarketingLayout>} />
      <Route path="/privacy" component={() => <MarketingLayout><Privacy /></MarketingLayout>} />

      {/* Auth */}
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />

      {/* Dashboard */}
      <Route path="/dashboard">
        <RequireAuth>
          <DashboardLayout>
            <DashboardOverview />
          </DashboardLayout>
        </RequireAuth>
      </Route>
      <Route path="/dashboard/topup">
        <RequireAuth>
          <DashboardLayout>
            <DashboardTopup />
          </DashboardLayout>
        </RequireAuth>
      </Route>
      <Route path="/dashboard/buy">
        <RequireAuth>
          <DashboardLayout>
            <DashboardBuy />
          </DashboardLayout>
        </RequireAuth>
      </Route>
      <Route path="/dashboard/orders">
        <RequireAuth>
          <DashboardLayout>
            <DashboardOrders />
          </DashboardLayout>
        </RequireAuth>
      </Route>
      <Route path="/dashboard/orders/:id">
        {(params) => (
          <RequireAuth>
            <DashboardLayout>
              <DashboardOrderDetail id={params.id!} />
            </DashboardLayout>
          </RequireAuth>
        )}
      </Route>
      <Route path="/dashboard/profile">
        <RequireAuth>
          <DashboardLayout>
            <DashboardProfile />
          </DashboardLayout>
        </RequireAuth>
      </Route>

      {/* Admin */}
      <Route path="/admin">
        <RequireAdmin>
          <DashboardLayout>
            <AdminOverview />
          </DashboardLayout>
        </RequireAdmin>
      </Route>
      <Route path="/admin/users">
        <RequireAdmin>
          <DashboardLayout>
            <AdminUsers />
          </DashboardLayout>
        </RequireAdmin>
      </Route>
      <Route path="/admin/topups">
        <RequireAdmin>
          <DashboardLayout>
            <AdminTopups />
          </DashboardLayout>
        </RequireAdmin>
      </Route>
      <Route path="/admin/orders">
        <RequireAdmin>
          <DashboardLayout>
            <AdminOrders />
          </DashboardLayout>
        </RequireAdmin>
      </Route>
      <Route path="/admin/pricing">
        <RequireAdmin>
          <DashboardLayout>
            <AdminPricing />
          </DashboardLayout>
        </RequireAdmin>
      </Route>
      <Route path="/admin/profit">
        <RequireAdmin>
          <DashboardLayout>
            <AdminProfit />
          </DashboardLayout>
        </RequireAdmin>
      </Route>
      <Route path="/admin/api-logs">
        <RequireAdmin>
          <DashboardLayout>
            <AdminApiLogs />
          </DashboardLayout>
        </RequireAdmin>
      </Route>

      {/* 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="system" storageKey="onum-theme">
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <TooltipProvider>
              <Router />
              <Toaster />
            </TooltipProvider>
          </AuthProvider>
        </WouterRouter>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
