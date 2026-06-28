import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard, Radar, BookOpen, BarChart3, Trophy, Users,
  CreditCard, User, Calculator, Bell, Search, Shield, LogOut, Menu, X, Check,
} from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState, useRef } from "react";
import { useAuthUser, useLogout, planMonthlyDollars, formatCurrency } from "@/lib/api/hooks";
import { hasAccessToken } from "@/lib/api/client";
import { initials } from "@/lib/api/mappers";
import { toast } from "sonner";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/signals", label: "AI Signals", icon: Radar },
  { to: "/calculator", label: "Position Sizer", icon: Calculator },
  { to: "/journal", label: "Trade Journal", icon: BookOpen },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { to: "/referrals", label: "Referrals", icon: Users },
  { to: "/subscription", label: "Subscription", icon: CreditCard },
  { to: "/profile", label: "Profile", icon: User },
] as const;

const adminItems = [
  { to: "/admin", label: "Admin Console", icon: Shield },
] as const;

// Module-level mutable state — persists across component remounts
let NOTIFS_STATE: Array<{ id: number; text: string; time: string; read: boolean }> = [
  { id: 1, text: "New BTC/USD LONG signal published", time: "2m ago", read: false },
  { id: 2, text: "ETH/USD hit target — +4.2%", time: "1h ago", read: false },
  { id: 3, text: "Your Pro plan renews in 3 days", time: "5h ago", read: true },
];

function getUnreadCount() {
  return NOTIFS_STATE.filter((n) => !n.read).length;
}

function NotificationPanel({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState(NOTIFS_STATE);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [onClose]);

  const markAll = () => {
    NOTIFS_STATE = NOTIFS_STATE.map((x) => ({ ...x, read: true }));
    setItems(NOTIFS_STATE);
  };
  const unread = items.filter((x) => !x.read).length;

  const markRead = (id: number) => {
    NOTIFS_STATE = NOTIFS_STATE.map((x) => (x.id === id ? { ...x, read: true } : x));
    setItems(NOTIFS_STATE);
  };

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-2 w-80 bg-popover border border-border rounded-xl shadow-xl z-50 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="font-semibold text-sm">
          Notifications {unread > 0 && <Badge className="ml-1 gradient-primary text-white border-0 text-xs">{unread}</Badge>}
        </div>
        <button onClick={markAll} className="text-xs text-primary hover:underline">Mark all read</button>
      </div>
      <div className="divide-y divide-border max-h-72 overflow-y-auto">
        {items.map((n) => (
          <div key={n.id} className={`px-4 py-3 flex gap-3 items-start ${n.read ? "opacity-60" : ""}`}>
            <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${n.read ? "bg-muted" : "bg-primary"}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm leading-snug">{n.text}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{n.time}</p>
            </div>
            {!n.read && (
              <button onClick={() => markRead(n.id)} className="shrink-0 text-muted-foreground hover:text-foreground">
                <Check className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-border">
        <button onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground w-full text-center">Close</button>
      </div>
    </div>
  );
}

export function AppLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { data: user } = useAuthUser();
  const logout = useLogout();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(getUnreadCount);

  const visibleAdminItems = user?.role === "ADMIN" ? adminItems : [];
  const planName = user?.subscription?.plan?.name ?? "Trial";
  const equityLabel = user?.subscription?.plan
    ? formatCurrency(planMonthlyDollars(user.subscription.plan), 0) + "/mo"
    : "Free plan";

  useEffect(() => {
    if (!hasAccessToken()) navigate({ to: "/login" });
  }, [navigate]);

  // Close mobile sidebar on route change
  useEffect(() => { setMobileOpen(false); }, [path]);

  // Refresh unread count when panel opens/closes
  useEffect(() => {
    setUnreadCount(getUnreadCount());
  }, [notifOpen]);

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      navigate({ to: "/login" });
      toast.success("Signed out successfully");
    } catch {
      navigate({ to: "/login" });
    }
  };

  const NavLink = ({ item }: { item: { to: string; label: string; icon: any } }) => {
    const active = path === item.to || (item.to !== "/dashboard" && path.startsWith(item.to));
    const Icon = item.icon;
    return (
      <Link
        to={item.to}
        className={`flex items-center gap-3 px-2.5 py-2 rounded-md text-sm transition-colors ${
          active
            ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
            : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
        }`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-sidebar-border shrink-0">
        <Logo />
        <button className="lg:hidden text-muted-foreground" onClick={() => setMobileOpen(false)}>
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Nav items — scrollable area ONLY */}
      <div className="flex-1 overflow-y-auto min-h-0">
        <nav className="px-3 py-4 space-y-0.5">
          <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">Platform</div>
          {items.map((item) => <NavLink key={item.to} item={item} />)}

          {visibleAdminItems.length > 0 && (
            <>
              <div className="px-2 pt-4 pb-1.5 text-xs font-medium text-muted-foreground uppercase tracking-wider">Admin</div>
              {visibleAdminItems.map((item) => <NavLink key={item.to} item={item} />)}
            </>
          )}
        </nav>
      </div>

      {/* User + Logout — always visible at bottom, pinned via shrink-0 */}
      <div className="border-t border-sidebar-border p-3 shrink-0 bg-sidebar">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar className="h-9 w-9 shrink-0">
            <AvatarFallback className="bg-primary/15 text-primary text-sm">
              {initials(user?.fullName ?? "TI")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium truncate">{user?.fullName ?? "Trader"}</div>
            <div className="text-xs text-muted-foreground truncate">{planName} · {equityLabel}</div>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 px-2.5 text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 mt-1"
          onClick={handleLogout}
          disabled={logout.isPending}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {logout.isPending ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 border-r border-sidebar-border shrink-0 h-screen sticky top-0">
        {SidebarContent}
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 h-full border-r border-sidebar-border">{SidebarContent}</div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 border-b border-border/60 backdrop-blur-xl bg-background/70 sticky top-0 z-30 flex items-center px-4 sm:px-6 gap-4">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu className="h-4 w-4" />
          </Button>
          <div className="relative flex-1 max-w-md hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search symbols, signals…" className="pl-9 bg-muted/40 border-0" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            {/* Notification bell with dropdown */}
            <div className="relative">
              <Button variant="ghost" size="icon" className="relative" onClick={(e) => { e.stopPropagation(); setNotifOpen((v) => !v); }}>
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
                )}
              </Button>
              {notifOpen && <NotificationPanel onClose={() => { setNotifOpen(false); setUnreadCount(getUnreadCount()); }} />}
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-h-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}