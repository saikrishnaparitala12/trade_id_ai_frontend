import { createFileRoute, Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, DollarSign, Radar, TrendingUp, Search, Plus, X, Pencil, History, Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Area, AreaChart, BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { adminUsers as fallbackAdminUsers, revenueByMonth as fallbackRevenue, formatCurrency } from "@/lib/mock-data";
import { useAdminKpis, useAdminRevenue, useAdminUsers, useAdminSignals, useAdminSubscriptions, usePublishSignal, useAuthUser, useCloseSignal, useEditSignal, useToggleSignalHistory, useAdminPaymentConfig, useUpdatePlanPrice } from "@/lib/api/hooks";
import { useState, useEffect, useRef } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/admin")({
  head: () => ({ meta: [{ title: "Admin — TradeIQ AI" }] }),
  component: Admin,
});

function Admin() {
  const path = useRouterState({ select: (s) => s.location.hash });
  const { data: user } = useAuthUser();
  const navigate = useNavigate();
  const tab = (path || "#analytics").replace("#", "");

  const adminChecked = useRef(false);
  useEffect(() => {
    if (!adminChecked.current && user && user.role !== "ADMIN") {
      adminChecked.current = true;
      toast.error("Admin access required");
      navigate({ to: "/dashboard" });
    }
  }, [user, navigate]);

  if (!user || user.role !== "ADMIN") {
    return <div className="p-8 text-muted-foreground">Checking permissions…</div>;
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">Platform-wide ops and insights.</p>
      </div>
      <Tabs value={tab}>
        <TabsList className="overflow-x-auto flex-nowrap w-full justify-start">
          <TabsTrigger value="analytics" asChild><Link to="/admin" hash="analytics">Analytics</Link></TabsTrigger>
          <TabsTrigger value="users" asChild><Link to="/admin" hash="users">Users</Link></TabsTrigger>
          <TabsTrigger value="subscriptions" asChild><Link to="/admin" hash="subscriptions">Subscriptions</Link></TabsTrigger>
          <TabsTrigger value="signals" asChild><Link to="/admin" hash="signals">Signals</Link></TabsTrigger>
          <TabsTrigger value="payments" asChild><Link to="/admin" hash="payments">Payment Settings</Link></TabsTrigger>
        </TabsList>
      </Tabs>
      {tab === "analytics" && <AnalyticsTab />}
      {tab === "users" && <UsersTab />}
      {tab === "subscriptions" && <SubsTab />}
      {tab === "signals" && <SignalsTab />}
      {tab === "payments" && <PaymentSettingsTab />}
    </div>
  );
}

function AnalyticsTab() {
  const { data: kpis } = useAdminKpis();
  const { data: revenueData } = useAdminRevenue();
  const revenueByMonth = revenueData?.length ? revenueData : fallbackRevenue;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { k: "Active users", v: String(kpis?.users ?? "—"), b: "Total registered", icon: Users },
          { k: "Active subs", v: String(kpis?.activeSubs ?? "—"), b: "Paying subscribers", icon: DollarSign },
          { k: "Signals", v: String(kpis?.signals ?? "—"), b: "Total published", icon: Radar },
          { k: "Trades", v: String(kpis?.trades ?? "—"), b: "Across all users", icon: TrendingUp },
        ].map((s) => (
          <Card key={s.k} className="p-5">
            <div className="flex items-start justify-between">
              <div><div className="text-sm text-muted-foreground">{s.k}</div><div className="text-2xl font-bold mt-1">{s.v}</div></div>
              <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary grid place-items-center"><s.icon className="h-4 w-4" /></div>
            </div>
            <Badge variant="secondary" className="text-success mt-3">{s.b}</Badge>
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <div className="text-sm font-medium mb-4">Monthly recurring revenue</div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={revenueByMonth}>
              <defs>
                <linearGradient id="mrr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              <Area type="monotone" dataKey="mrr" stroke="var(--color-primary)" strokeWidth={2} fill="url(#mrr)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

function UsersTab() {
  const [search, setSearch] = useState("");
  const { data } = useAdminUsers(search);
  const users = data?.length ? data : fallbackAdminUsers;

  return (
    <Card className="overflow-hidden">
      <div className="p-4 border-b border-border/60 flex items-center justify-between gap-3 flex-wrap">
        <div className="font-medium">Users ({users.length})</div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users…" className="pl-9 w-64" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-muted-foreground bg-muted/30">
              <th className="text-left font-medium px-5 py-3">Name</th>
              <th className="text-left font-medium px-3 py-3">Email</th>
              <th className="text-left font-medium px-3 py-3">Plan</th>
              <th className="text-left font-medium px-3 py-3">Status</th>
              <th className="text-left font-medium px-3 py-3">Joined</th>
              <th className="text-right font-medium px-5 py-3">Revenue</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.id} className="border-t border-border/60 hover:bg-muted/20">
                <td className="px-5 py-3 font-medium">{u.name ?? u.fullName}</td>
                <td className="px-3 py-3 text-muted-foreground">{u.email}</td>
                <td className="px-3 py-3"><Badge variant="secondary">{u.plan ?? "—"}</Badge></td>
                <td className="px-3 py-3">
                  <Badge className={u.status === "active" ? "bg-success text-success-foreground" : u.status === "trial" ? "bg-warning text-warning-foreground" : "bg-muted text-muted-foreground"}>
                    {u.status ?? "—"}
                  </Badge>
                </td>
                <td className="px-3 py-3 text-muted-foreground">{u.joined ?? u.createdAt?.slice(0, 10)}</td>
                <td className="px-5 py-3 text-right font-mono">{formatCurrency(u.revenue ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

function SubsTab() {
  const { data: subsData } = useAdminSubscriptions();
  const subs = (subsData ?? []) as any[];
  const proCount = subs.filter((s: any) => s.plan?.tier === "PRO").length;
  const eliteCount = subs.filter((s: any) => s.plan?.tier === "ELITE").length;
  const starterCount = subs.filter((s: any) => !s.plan || s.plan?.tier === "STARTER").length;
  const planStats = [
    { plan: "Starter", users: starterCount, mrr: 0 },
    { plan: "Pro", users: proCount, mrr: proCount * 99900 },
    { plan: "Elite", users: eliteCount, mrr: eliteCount * 199900 },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {planStats.map((p) => (
          <Card key={p.plan} className="p-5">
            <div className="text-sm text-muted-foreground">{p.plan}</div>
            <div className="text-2xl font-bold mt-1">{p.users.toLocaleString()} users</div>
            <div className="text-sm text-muted-foreground mt-1">{formatCurrency(p.mrr)} MRR</div>
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <div className="text-sm font-medium mb-4">Users by plan</div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={planStats}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
              <XAxis dataKey="plan" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
              <Bar dataKey="users" radius={[4, 4, 0, 0]}>
                {planStats.map((_, i) => <Cell key={i} fill={["var(--color-chart-3)", "var(--color-chart-1)", "var(--color-chart-5)"][i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

function PaymentSettingsTab() {
  const { data: config, isLoading, refetch } = useAdminPaymentConfig();
  const updatePlan = useUpdatePlanPrice();
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState<{ priceMonthly: string; priceYearly: string }>({ priceMonthly: "", priceYearly: "" });

  // Payment gateway edit state
  const [editingGateway, setEditingGateway] = useState(false);
  const [gatewayForm, setGatewayForm] = useState<{ upiId: string; upiName: string; cashfreeAppId: string; cashfreeEnv: string; currency: string }>({
    upiId: "", upiName: "", cashfreeAppId: "", cashfreeEnv: "sandbox", currency: "INR",
  });

  const openEdit = (plan: any) => {
    setEditing(plan.id);
    setForm({
      priceMonthly: String(plan.priceMonthly),
      priceYearly: String(plan.priceYearly),
    });
  };

  const handleSave = async (planId: string) => {
    try {
      await updatePlan.mutateAsync({
        id: planId,
        priceMonthly: Number(form.priceMonthly),
        priceYearly: Number(form.priceYearly),
      });
      toast.success("Plan price updated");
      setEditing(null);
    } catch (e: any) {
      toast.error(e.message ?? "Failed to update plan");
    }
  };

  const openGatewayEdit = () => {
    setGatewayForm({
      upiId: config?.upiId ?? "",
      upiName: config?.upiName ?? "",
      cashfreeAppId: config?.cashfreeAppId ?? "",
      cashfreeEnv: config?.cashfreeEnv ?? "sandbox",
      currency: config?.currency ?? "INR",
    });
    setEditingGateway(true);
  };

  const handleGatewaySave = async () => {
    // For gateway settings, we save to a backend endpoint
    try {
      const { apiData } = await import("@/lib/api/client");
      await apiData("/payment-config/update", {
        method: "PATCH",
        body: gatewayForm,
      });
      toast.success("Payment gateway updated");
      setEditingGateway(false);
      refetch();
    } catch (e: any) {
      toast.error(e.message ?? "Failed to update payment gateway");
    }
  };

  if (isLoading) return <div className="text-muted-foreground p-4">Loading…</div>;

  return (
    <div className="space-y-6">
      {/* Payment Gateway Card */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-medium">Payment Gateway</div>
          {!editingGateway && (
            <Button size="sm" variant="outline" onClick={openGatewayEdit}>
              <Pencil className="h-3 w-3 mr-1" /> Edit
            </Button>
          )}
        </div>
        {editingGateway ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="space-y-1">
              <Label className="text-xs">UPI ID</Label>
              <Input value={gatewayForm.upiId} onChange={(e) => setGatewayForm((f) => ({ ...f, upiId: e.target.value }))} placeholder="upi@paytm" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">UPI Name</Label>
              <Input value={gatewayForm.upiName} onChange={(e) => setGatewayForm((f) => ({ ...f, upiName: e.target.value }))} placeholder="TradeIQ AI" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Cashfree App ID</Label>
              <Input value={gatewayForm.cashfreeAppId} onChange={(e) => setGatewayForm((f) => ({ ...f, cashfreeAppId: e.target.value }))} placeholder="CF..." />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Environment</Label>
              <Select value={gatewayForm.cashfreeEnv} onValueChange={(v) => setGatewayForm((f) => ({ ...f, cashfreeEnv: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sandbox">Sandbox</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Currency</Label>
              <Input value={gatewayForm.currency} onChange={(e) => setGatewayForm((f) => ({ ...f, currency: e.target.value }))} placeholder="INR" />
            </div>
            <div className="flex items-end gap-2">
              <Button size="sm" variant="outline" onClick={() => setEditingGateway(false)}>Cancel</Button>
              <Button size="sm" className="gradient-primary text-white border-0" onClick={handleGatewaySave}>
                <Save className="h-3 w-3 mr-1" /> Save Gateway
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div><span className="text-muted-foreground">UPI ID: </span><span className="font-mono">{config?.upiId || <span className="text-destructive">Not configured</span>}</span></div>
            <div><span className="text-muted-foreground">UPI Name: </span>{config?.upiName}</div>
            <div><span className="text-muted-foreground">Cashfree App ID: </span><span className="font-mono">{config?.cashfreeAppId ? config.cashfreeAppId.slice(0, 12) + "…" : <span className="text-destructive">Not configured</span>}</span></div>
            <div><span className="text-muted-foreground">Environment: </span><Badge variant="outline" className="ml-1">{config?.cashfreeEnv ?? "sandbox"}</Badge></div>
            <div><span className="text-muted-foreground">Currency: </span>{config?.currency}</div>
          </div>
        )}
      </Card>

      {/* Plan Pricing Card */}
      <Card className="overflow-hidden">
        <div className="p-4 border-b border-border/60 font-medium">Plan Pricing (paise — ₹499 = 49900)</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs uppercase text-muted-foreground bg-muted/30">
                <th className="text-left font-medium px-5 py-3">Plan</th>
                <th className="text-left font-medium px-3 py-3">Monthly (paise)</th>
                <th className="text-left font-medium px-3 py-3">Monthly (₹)</th>
                <th className="text-left font-medium px-3 py-3">Yearly (paise)</th>
                <th className="text-right font-medium px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(config?.plans ?? []).map((plan: any) => (
                <tr key={plan.id} className="border-t border-border/60 hover:bg-muted/20">
                  <td className="px-5 py-3 font-medium">{plan.name} <Badge variant="outline" className="ml-1">{plan.tier}</Badge></td>
                  <td className="px-3 py-3">
                    {editing === plan.id
                      ? <Input type="number" className="w-28" value={form.priceMonthly} onChange={(e) => setForm((f) => ({ ...f, priceMonthly: e.target.value }))} />
                      : plan.priceMonthly}
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">
                    ₹{editing === plan.id ? (Number(form.priceMonthly) / 100).toFixed(0) : (plan.priceMonthly / 100).toFixed(0)}
                  </td>
                  <td className="px-3 py-3">
                    {editing === plan.id
                      ? <Input type="number" className="w-28" value={form.priceYearly} onChange={(e) => setForm((f) => ({ ...f, priceYearly: e.target.value }))} />
                      : plan.priceYearly}
                  </td>
                  <td className="px-5 py-3 text-right">
                    {editing === plan.id ? (
                      <div className="flex gap-2 justify-end">
                        <Button size="sm" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                        <Button size="sm" className="gradient-primary text-white border-0" onClick={() => handleSave(plan.id)} disabled={updatePlan.isPending}>Save</Button>
                      </div>
                    ) : (
                      plan.tier !== "STARTER" && (
                        <Button size="sm" variant="outline" onClick={() => openEdit(plan)}>
                          <Pencil className="h-3 w-3 mr-1" />Edit
                        </Button>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

const EMPTY_FORM = {
  symbol: "", name: "", category: "CRYPTO", direction: "LONG",
  confidence: "80", entry: "", target: "", stop: "", timeframe: "1D",
  rationale: "", visibleTo: "STARTER",
};

function SignalsTab() {
  const { data, refetch } = useAdminSignals();
  const publishSignal = usePublishSignal();
  const closeSignal = useCloseSignal();
  const editSignal = useEditSignal();
  const toggleHistory = useToggleSignalHistory();
  const signals = data ?? [];

  const [publishOpen, setPublishOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedSignal, setSelectedSignal] = useState<any>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [closeForm, setCloseForm] = useState({ hitTarget: true, hitStop: false, finalPnlPercent: "" });
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const setE = (k: string, v: string) => setEditForm((f) => ({ ...f, [k]: v }));

  const handlePublish = async () => {
    if (!form.symbol || !form.entry || !form.target || !form.stop) {
      toast.error("Symbol, Entry, Target and Stop are required");
      return;
    }
    try {
      await publishSignal.mutateAsync({
        symbol: form.symbol.toUpperCase(),
        name: form.name || form.symbol.toUpperCase(),
        category: form.category as any,
        direction: form.direction as any,
        confidence: Number(form.confidence),
        entry: Number(form.entry),
        target: Number(form.target),
        stop: Number(form.stop),
        timeframe: form.timeframe,
        rationale: form.rationale || undefined,
        visibleTo: form.visibleTo,
      });
      toast.success("Signal published!");
      setPublishOpen(false);
      setForm(EMPTY_FORM);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || "Failed to publish signal");
    }
  };

  const openEdit = (s: any) => {
    setSelectedSignal(s);
    setEditForm({
      symbol: s.symbol,
      name: s.name,
      category: s.category.toUpperCase(),
      direction: s.direction.toUpperCase(),
      confidence: String(s.confidence),
      entry: String(s.entry),
      target: String(s.target),
      stop: String(s.stop),
      timeframe: s.timeframe,
      rationale: s.rationale ?? "",
      visibleTo: s.visibleTo ?? "STARTER",
    });
    setEditOpen(true);
  };

  const handleEdit = async () => {
    if (!selectedSignal) return;
    try {
      await editSignal.mutateAsync({
        id: selectedSignal.id,
        symbol: editForm.symbol.toUpperCase(),
        name: editForm.name || editForm.symbol.toUpperCase(),
        category: editForm.category,
        direction: editForm.direction,
        confidence: Number(editForm.confidence),
        entry: Number(editForm.entry),
        target: Number(editForm.target),
        stop: Number(editForm.stop),
        timeframe: editForm.timeframe,
        rationale: editForm.rationale || undefined,
        visibleTo: editForm.visibleTo,
      });
      toast.success("Signal updated!");
      setEditOpen(false);
      setSelectedSignal(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || "Failed to update signal");
    }
  };

  const handleClose = async () => {
    if (!selectedSignal) return;
    try {
      await closeSignal.mutateAsync({
        id: selectedSignal.id,
        hitTarget: closeForm.hitTarget,
        hitStop: closeForm.hitStop,
        finalPnlPercent: closeForm.finalPnlPercent ? Number(closeForm.finalPnlPercent) : undefined,
      });
      toast.success("Signal closed!");
      setCloseOpen(false);
      setSelectedSignal(null);
      refetch();
    } catch (err: any) {
      toast.error(err?.message || "Failed to close signal");
    }
  };

  const handleToggleHistory = async (s: any) => {
    try {
      await toggleHistory.mutateAsync(s.id);
      toast.success(s.showInHistory ? "Removed from history" : "Added to history");
      refetch();
    } catch (err: any) {
      toast.error(err?.message || "Failed to update history visibility");
    }
  };

  const signalFormFields = (f: typeof EMPTY_FORM, setter: (k: string, v: string) => void) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
      <div className="space-y-1">
        <Label>Symbol *</Label>
        <Input placeholder="BTC/USD" value={f.symbol} onChange={(e) => setter("symbol", e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Name</Label>
        <Input placeholder="Bitcoin" value={f.name} onChange={(e) => setter("name", e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Category</Label>
        <Select value={f.category} onValueChange={(v) => setter("category", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="CRYPTO">Crypto</SelectItem>
            <SelectItem value="STOCKS">Stocks</SelectItem>
            <SelectItem value="FOREX">Forex</SelectItem>
            <SelectItem value="COMMODITIES">Commodities</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label>Direction</Label>
        <Select value={f.direction} onValueChange={(v) => setter("direction", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="LONG">Long</SelectItem>
            <SelectItem value="SHORT">Short</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1">
        <Label>Entry Price *</Label>
        <Input type="number" placeholder="64000" value={f.entry} onChange={(e) => setter("entry", e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Target Price *</Label>
        <Input type="number" placeholder="68000" value={f.target} onChange={(e) => setter("target", e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Stop Loss *</Label>
        <Input type="number" placeholder="62000" value={f.stop} onChange={(e) => setter("stop", e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Confidence %</Label>
        <Input type="number" min="1" max="100" value={f.confidence} onChange={(e) => setter("confidence", e.target.value)} />
      </div>
      <div className="space-y-1">
        <Label>Timeframe</Label>
        <Select value={f.timeframe} onValueChange={(v) => setter("timeframe", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="15m">15m</SelectItem>
            <SelectItem value="1H">1H</SelectItem>
            <SelectItem value="4H">4H</SelectItem>
            <SelectItem value="1D">1D</SelectItem>
            <SelectItem value="1W">1W</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="col-span-1 sm:col-span-2 space-y-1">
        <Label>Visible To</Label>
        <Select value={f.visibleTo} onValueChange={(v) => setter("visibleTo", v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="STARTER">All Users (Free + Pro + Elite)</SelectItem>
            <SelectItem value="PRO">Pro & Elite Only</SelectItem>
            <SelectItem value="ELITE">Elite Only</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="col-span-1 sm:col-span-2 space-y-1">
        <Label>Rationale (optional)</Label>
        <Input placeholder="Why this trade?" value={f.rationale} onChange={(e) => setter("rationale", e.target.value)} />
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center flex-wrap gap-3">
        <div className="text-sm text-muted-foreground">{signals.length} signals tracked</div>
        <Button className="gradient-primary text-white border-0" onClick={() => setPublishOpen(true)}>
          <Plus className="h-4 w-4 mr-1" /> Publish signal
        </Button>
      </div>

      {/* Publish Dialog */}
      <Dialog open={publishOpen} onOpenChange={setPublishOpen}>
        <DialogContent className="max-w-lg w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Publish New Signal</DialogTitle></DialogHeader>
          {signalFormFields(form, set)}
          <div className="flex gap-2 justify-end mt-4 sticky bottom-0 bg-popover pt-2 pb-1">
            <Button variant="outline" onClick={() => setPublishOpen(false)}><X className="h-4 w-4 mr-1" />Cancel</Button>
            <Button className="gradient-primary text-white border-0" onClick={handlePublish} disabled={publishSignal.isPending}>
              {publishSignal.isPending ? "Publishing..." : "Publish"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-lg w-[95vw] max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit Signal: {selectedSignal?.symbol}</DialogTitle></DialogHeader>
          {signalFormFields(editForm, setE)}
          <div className="flex gap-2 justify-end mt-4 sticky bottom-0 bg-popover pt-2 pb-1">
            <Button variant="outline" onClick={() => setEditOpen(false)}><X className="h-4 w-4 mr-1" />Cancel</Button>
            <Button className="gradient-primary text-white border-0" onClick={handleEdit} disabled={editSignal.isPending}>
              {editSignal.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Close Dialog */}
      <Dialog open={closeOpen} onOpenChange={setCloseOpen}>
        <DialogContent className="max-w-md w-[95vw]">
          <DialogHeader><DialogTitle>Close Signal: {selectedSignal?.symbol}</DialogTitle></DialogHeader>
          <div className="space-y-3 mt-2">
            <div className="flex items-center justify-between">
              <Label>Hit Target?</Label>
              <input type="checkbox" checked={closeForm.hitTarget} onChange={(e) => setCloseForm({ ...closeForm, hitTarget: e.target.checked })} />
            </div>
            <div className="flex items-center justify-between">
              <Label>Hit Stop?</Label>
              <input type="checkbox" checked={closeForm.hitStop} onChange={(e) => setCloseForm({ ...closeForm, hitStop: e.target.checked })} />
            </div>
            <div className="space-y-1">
              <Label>Final P&L % (optional)</Label>
              <Input type="number" placeholder="5.2" value={closeForm.finalPnlPercent} onChange={(e) => setCloseForm({ ...closeForm, finalPnlPercent: e.target.value })} />
            </div>
          </div>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setCloseOpen(false)}>Cancel</Button>
            <Button onClick={handleClose} disabled={closeSignal.isPending}>
              {closeSignal.isPending ? "Closing..." : "Close Signal"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {signals.length === 0 ? (
        <Card className="p-10 text-center text-muted-foreground">No signals yet. Click "Publish signal" to add one.</Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs uppercase text-muted-foreground bg-muted/30">
                  <th className="text-left font-medium px-5 py-3">Symbol</th>
                  <th className="text-left font-medium px-3 py-3">Side</th>
                  <th className="text-left font-medium px-3 py-3">Confidence</th>
                  <th className="text-left font-medium px-3 py-3">Status</th>
                  <th className="text-left font-medium px-3 py-3">Published</th>
                  <th className="text-center font-medium px-3 py-3">History</th>
                  <th className="text-right font-medium px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((s) => (
                  <tr key={s.id} className="border-t border-border/60 hover:bg-muted/20">
                    <td className="px-5 py-3 font-medium">{s.symbol}</td>
                    <td className="px-3 py-3">
                      <Badge variant="secondary" className={s.direction === "long" ? "text-success" : "text-destructive"}>
                        {s.direction}
                      </Badge>
                    </td>
                    <td className="px-3 py-3">{s.confidence}%</td>
                    <td className="px-3 py-3"><Badge variant="outline" className="capitalize">{s.status}</Badge></td>
                    <td className="px-3 py-3 text-muted-foreground">{s.publishedAt}</td>
                    <td className="px-3 py-3 text-center">
                      <button
                        onClick={() => handleToggleHistory(s)}
                        disabled={toggleHistory.isPending}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                          s.showInHistory ? "bg-primary" : "bg-muted"
                        }`}
                        title={s.showInHistory ? "Visible in history — click to hide" : "Hidden from history — click to show"}
                      >
                        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                          s.showInHistory ? "translate-x-4" : "translate-x-1"
                        }`} />
                      </button>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(s)}>
                          <Pencil className="h-3 w-3 mr-1" />Edit
                        </Button>
                        {s.status === "active" && (
                          <Button size="sm" variant="outline" onClick={() => { setSelectedSignal(s); setCloseOpen(true); }}>
                            Close
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}