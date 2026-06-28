import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, DollarSign, Target, Zap } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid, Cell } from "recharts";
import {
  equityCurve as fallbackEquityCurve,
  monthlyReturns as fallbackMonthlyReturns,
} from "@/lib/mock-data";
import {
  formatCurrency,
  useAnalyticsOverview,
  useAuthUser,
  useEquityCurve,
  useMonthlyReturns,
  useSignals,
  useWatchlist,
} from "@/lib/api/hooks";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — TradeIQ AI" }] }),
  component: Dashboard,
});

function Stat({ label, value, change, icon: Icon, positive }: any) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className="text-2xl font-bold mt-1">{value}</div>
        </div>
        <div className="h-9 w-9 rounded-lg bg-primary/10 text-primary grid place-items-center">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <div className={`mt-3 text-sm flex items-center gap-1 ${positive ? "text-success" : "text-destructive"}`}>
        {positive ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
        {change}
      </div>
    </Card>
  );
}

function Dashboard() {
  const { data: user } = useAuthUser();
  const { data: overview } = useAnalyticsOverview();
  const { data: equityData, isLoading: equityLoading } = useEquityCurve();
  const { data: returnsData, isLoading: returnsLoading } = useMonthlyReturns();
  const { data: signalData } = useSignals({ limit: 20 });
  const { data: watchlistData } = useWatchlist();

  // only fall back to mock while loading — show real (empty) data once loaded
  const equityCurve = equityLoading ? fallbackEquityCurve : (equityData ?? []);
  const monthlyReturns = returnsLoading ? fallbackMonthlyReturns : (returnsData ?? []);
  const signals = signalData ?? [];
  const watchlist = watchlistData ?? [];

  const activeSignals = signals.filter((s) => s.status === "active").length;
  const firstName = user?.fullName?.split(" ")[0] ?? "Trader";
  const equity = overview?.equity ?? 0;
  const totalPnl = overview?.totalPnl ?? 0;
  const winRate = overview?.winRate ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Welcome back, {firstName}</h1>
          <p className="text-sm text-muted-foreground">Here's your trading overview for today.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/signals"><Button variant="outline">View signals</Button></Link>
          <Link to="/calculator"><Button className="gradient-primary text-white border-0">New trade</Button></Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Portfolio value" value={formatCurrency(equity)} change="Total equity" icon={DollarSign} positive={equity >= 0} />
        <Stat label="Net P&L" value={formatCurrency(totalPnl)} change="Realized" icon={TrendingUp} positive={totalPnl >= 0} />
        <Stat label="Win rate" value={`${winRate.toFixed(1)}%`} change="Closed trades" icon={Target} positive={winRate >= 50} />
        <Stat label="Active signals" value={String(activeSignals)} change="Live from API" icon={Zap} positive />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm text-muted-foreground">Equity curve</div>
              <div className="text-xl font-bold">{formatCurrency(equity)}</div>
            </div>
            <Badge variant="secondary" className="text-success">90d</Badge>
          </div>
          <div className="h-64">
            {equityCurve.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No trade data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={equityCurve}>
                  <defs>
                    <linearGradient id="eq" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Area type="monotone" dataKey="equity" stroke="var(--color-primary)" strokeWidth={2} fill="url(#eq)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="text-sm text-muted-foreground mb-1">Watchlist</div>
          {watchlist.length === 0 ? (
            <div className="mt-3 text-sm text-muted-foreground">No symbols in watchlist</div>
          ) : (
            <div className="space-y-1 mt-3">
              {watchlist.map((w) => (
                <div key={w.symbol} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                  <div>
                    <div className="font-medium text-sm">{w.symbol}</div>
                    <div className="text-xs text-muted-foreground">${w.price.toLocaleString()}</div>
                  </div>
                  <Badge variant="secondary" className={w.change > 0 ? "text-success" : "text-destructive"}>
                    {w.change > 0 ? "+" : ""}{w.change}%
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium">Monthly returns</div>
          </div>
          <div className="h-56">
            {monthlyReturns.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No monthly data yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyReturns}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                  <Bar dataKey="return" radius={[4, 4, 0, 0]}>
                    {monthlyReturns.map((m: any, i) => (
                      <Cell key={i} fill={m.return >= 0 ? "var(--color-bull)" : "var(--color-bear)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium">Recent signals</div>
            <Link to="/signals" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          {signals.length === 0 ? (
            <div className="text-sm text-muted-foreground">No signals published yet</div>
          ) : (
            <div className="space-y-2">
              {signals.slice(0, 5).map((s) => (
                <Link key={s.id} to="/signals/$id" params={{ id: s.id }} className="block">
                  <div className="flex items-center justify-between p-3 rounded-lg hover:bg-accent/50 transition-colors">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`h-9 w-9 rounded-lg grid place-items-center shrink-0 ${s.direction === "long" ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
                        {s.direction === "long" ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      </div>
                      <div className="min-w-0">
                        <div className="font-medium text-sm truncate">{s.symbol}</div>
                        <div className="text-xs text-muted-foreground">{s.timeframe} · {s.publishedAt}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-medium">{s.confidence}%</div>
                      <div className="text-xs text-muted-foreground">confidence</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
