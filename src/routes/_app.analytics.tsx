import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell,
  ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Legend,
} from "recharts";
import { equityCurve as fallbackEquity, monthlyReturns as fallbackMonthly, winLossByAsset as fallbackWinLoss } from "@/lib/mock-data";
import { useEquityCurve, useMonthlyReturns, useWinLossByAsset, useAnalyticsOverview, useTrades } from "@/lib/api/hooks";
import { AlertCircle } from "lucide-react";

export const Route = createFileRoute("/_app/analytics")({
  head: () => ({ meta: [{ title: "Analytics — TradeIQ AI" }] }),
  component: AnalyticsPage,
  errorComponent: ({ error }) => (
    <div className="p-8 text-center space-y-4">
      <AlertCircle className="h-10 w-10 text-destructive mx-auto" />
      <div className="text-sm text-muted-foreground">{(error as any)?.message ?? "Failed to load analytics"}</div>
      <Link to="/dashboard"><Button variant="outline">Go to Dashboard</Button></Link>
    </div>
  ),
});

const PIE_DATA = [
  { name: "Crypto", value: 48 },
  { name: "Stocks", value: 28 },
  { name: "Forex", value: 16 },
  { name: "Commodities", value: 8 },
];
const PIE_COLORS = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444"];
const WIN_COLOR = "#22c55e";
const LOSS_COLOR = "#ef4444";
const TT = { background: "#1e1e2e", border: "1px solid #2e2e3e", borderRadius: 8, color: "#fff" };

function AnalyticsPage() {
  const { data: equityData, isLoading: eqLoading } = useEquityCurve();
  const { data: returnsData, isLoading: retLoading } = useMonthlyReturns();
  const { data: winLossData, isLoading: wlLoading } = useWinLossByAsset();
  const { data: overview, isLoading: ovLoading } = useAnalyticsOverview();
  const { data: trades } = useTrades();

  const equityCurve = eqLoading ? fallbackEquity : (equityData?.length ? equityData : fallbackEquity);
  const monthlyReturns = retLoading ? fallbackMonthly : (returnsData?.length ? returnsData : fallbackMonthly);

  // Build dynamic wins/losses by asset from real trade data
  const dynamicWinLoss = (() => {
    if (!trades?.length) return wlLoading ? fallbackWinLoss : (winLossData?.length ? winLossData : fallbackWinLoss);
    const map: Record<string, { wins: number; losses: number }> = {};
    for (const t of trades) {
      // derive category from symbol heuristic
      const sym = t.symbol.toUpperCase();
      let cat = "Stocks";
      if (/BTC|ETH|SOL|BNB|ADA|DOGE|XRP|MATIC|AVAX|DOT/.test(sym)) cat = "Crypto";
      else if (/USD|EUR|GBP|JPY|INR|AUD|CHF|CAD/.test(sym)) cat = "Forex";
      else if (/XAU|XAG|OIL|CRUDE|GOLD|SILVER|NG|WTI/.test(sym)) cat = "Commodities";
      if (!map[cat]) map[cat] = { wins: 0, losses: 0 };
      if ((t.pnl ?? 0) > 0) map[cat].wins++;
      else if ((t.pnl ?? 0) < 0) map[cat].losses++;
    }
    return Object.entries(map).map(([name, v]) => ({ name, ...v }));
  })();
  const winLossByAsset = dynamicWinLoss;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground">Performance, risk and attribution.</p>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ovLoading
          ? Array.from({ length: 4 }).map((_, i) => <Card key={i} className="p-5 h-24 animate-pulse bg-muted/40" />)
          : [
            { k: "Total trades", v: String(overview?.totalTrades ?? 0) },
            { k: "Win rate", v: `${Number(overview?.winRate ?? 0).toFixed(1)}%` },
            { k: "Net P&L", v: `$${Number(overview?.totalPnl ?? 0).toFixed(2)}` },
            { k: "Wins / Losses", v: `${overview?.wins ?? 0} / ${overview?.losses ?? 0}` },
          ].map((s) => (
            <Card key={s.k} className="p-5">
              <div className="text-sm text-muted-foreground">{s.k}</div>
              <div className="text-2xl font-bold mt-1">{s.v}</div>
            </Card>
          ))
        }
      </div>

      {/* Equity + Pie */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="text-sm font-medium mb-4">Cumulative equity</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={equityCurve}>
                <defs>
                  <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2e2e3e" vertical={false} />
                <XAxis dataKey="day" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TT} />
                <Area type="monotone" dataKey="equity" stroke="#6366f1" strokeWidth={2} fill="url(#eqGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-medium mb-4">Asset allocation</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={PIE_DATA} dataKey="value" innerRadius={50} outerRadius={90} paddingAngle={3}>
                  {PIE_DATA.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={TT} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Monthly + Win/Loss */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="text-sm font-medium mb-4">Monthly returns</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyReturns}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2e2e3e" vertical={false} />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TT} />
                <Bar dataKey="return" radius={[4, 4, 0, 0]}>
                  {monthlyReturns.map((m: any, i) => (
                    <Cell key={i} fill={Number(m.return) >= 0 ? WIN_COLOR : LOSS_COLOR} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-sm font-medium mb-4">Wins vs losses by asset</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={winLossByAsset}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2e2e3e" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={TT} />
                <Legend />
                <Bar dataKey="wins" fill={WIN_COLOR} radius={[4, 4, 0, 0]} />
                <Bar dataKey="losses" fill={LOSS_COLOR} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
