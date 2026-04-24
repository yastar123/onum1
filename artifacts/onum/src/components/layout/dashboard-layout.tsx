import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth-context";
import { ThemeToggle } from "@/components/theme-toggle";
import { rupiah } from "@/lib/format";
import { useGetWallet } from "@workspace/api-client-react";
import {
  LayoutDashboard,
  CreditCard,
  ShoppingCart,
  ListOrdered,
  User as UserIcon,
  LogOut,
  Menu,
  Users,
  Settings,
  FileText,
  Activity,
  Phone
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const { data: wallet } = useGetWallet();
  const isAdminRoute = location.startsWith("/admin");

  const userRoutes = [
    { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/buy", label: "Buy Number", icon: Phone },
    { href: "/dashboard/orders", label: "My Orders", icon: ListOrdered },
    { href: "/dashboard/topup", label: "Topup Balance", icon: CreditCard },
    { href: "/dashboard/profile", label: "Profile & API", icon: UserIcon },
  ];

  const adminRoutes = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
    { href: "/admin/topups", label: "Topups", icon: CreditCard },
    { href: "/admin/orders", label: "Orders", icon: ListOrdered },
    { href: "/admin/pricing", label: "Pricing Rules", icon: Settings },
    { href: "/admin/profit", label: "Profit Stats", icon: Activity },
    { href: "/admin/api-logs", label: "API Logs", icon: FileText },
  ];

  const routes = isAdminRoute && user?.role === "admin" ? adminRoutes : userRoutes;

  const NavItems = () => (
    <>
      <div className="px-4 py-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-2xl tracking-tight text-primary">
          ONum {isAdminRoute && <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded">ADMIN</span>}
        </Link>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {routes.map((route) => {
          const active = location === route.href;
          return (
            <Link key={route.href} href={route.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
              <route.icon className="h-4 w-4" />
              {route.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 mt-auto border-t">
        {user?.role === "admin" && (
          <Link href={isAdminRoute ? "/dashboard" : "/admin"} className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors mb-2">
            {isAdminRoute ? <UserIcon className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}
            {isAdminRoute ? "User Dashboard" : "Admin Panel"}
          </Link>
        )}
        <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r bg-card">
        <NavItems />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 md:px-8 border-b bg-card">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0 flex flex-col">
                <NavItems />
              </SheetContent>
            </Sheet>
            <div className="hidden md:block text-sm font-medium text-muted-foreground">
              {routes.find(r => r.href === location)?.label || "Dashboard"}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="bg-primary/10 text-primary px-3 py-1.5 rounded-full text-sm font-bold shadow-sm border border-primary/20">
              {rupiah(wallet?.balance || 0)}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/20 text-primary font-bold">
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/profile">Profile</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="max-w-6xl mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
