import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles, Zap, Shield, TrendingUp, BarChart3, Bot, Globe, CheckCircle2 } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { equityCurve } from "@/lib/mock-data";

export const Route = createFileRoute("/_public/")({
  head: () => ({
    meta: [
      { title: "TradeIQ AI — AI-Powered Trading Signals & Analytics" },
      { name: "description", content: "Institutional-grade AI trading signals, position sizing, and analytics. Trade smarter across crypto, stocks, forex and commodities." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-24 lg:pt-32 lg:pb-32">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-5 gap-1.5 px-3 py-1">
              <Sparkles className="h-3 w-3" /> New: GPT-5 signal engine live
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              Trade with <span className="text-gradient">institutional</span> intelligence.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
              TradeIQ AI delivers real-time signals, risk-adjusted position sizing, and deep analytics across crypto, equities, forex, and commodities — built for serious traders.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup">
                <Button size="lg" className="gradient-primary text-white border-0">
                  Start 14-day trial <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button size="lg" variant="outline">View live demo</Button>
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> No credit card required</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> 24/7 signal coverage</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> Cancel anytime</span>
            </div>
          </div>

          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Avg. win rate", value: "72.4%" },
              { label: "Signals / day", value: "48+" },
              { label: "Active traders", value: "12,400" },
              { label: "AUM tracked", value: "$840M" },
            ].map((s) => (
              <Card key={s.label} className="p-5">
                <div className="text-3xl font-bold tracking-tight">{s.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{s.label}</div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Everything in one terminal</h2>
          <p className="mt-4 text-muted-foreground">From signal discovery to post-trade review — every workflow a modern trader needs.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Bot, title: "AI Signal Engine", desc: "Multi-model ensemble scanning 2,400+ assets every minute." },
            { icon: Zap, title: "Real-time Alerts", desc: "Push, email, and webhook delivery in under 500ms." },
            { icon: BarChart3, title: "Deep Analytics", desc: "Risk-adjusted returns, drawdown, and equity curves." },
            { icon: Shield, title: "Risk Management", desc: "Position sizer enforces your per-trade & portfolio limits." },
            { icon: TrendingUp, title: "Trade Journal", desc: "Tag, review, and learn from every entry and exit." },
            { icon: Globe, title: "Multi-asset", desc: "Crypto, stocks, forex, and commodities in one view." },
          ].map((f) => (
            <Card key={f.title} className="p-6 hover:border-primary/50 transition-colors">
              <div className="h-10 w-10 rounded-lg gradient-primary grid place-items-center text-white mb-4">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-1.5">{f.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <Card className="p-8 lg:p-12 overflow-hidden relative">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <Badge variant="secondary" className="mb-4">Live performance</Badge>
              <h2 className="text-3xl font-bold tracking-tight">+187% portfolio return in 90 days</h2>
              <p className="mt-4 text-muted-foreground">Our flagship Pro strategy combines momentum, mean-reversion, and macro signals — fully transparent and auditable.</p>
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div>
                  <div className="text-2xl font-bold text-success">+187%</div>
                  <div className="text-xs text-muted-foreground">Total return</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">2.34</div>
                  <div className="text-xs text-muted-foreground">Sharpe</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">-6.8%</div>
                  <div className="text-xs text-muted-foreground">Max drawdown</div>
                </div>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={equityCurve}>
                  <defs>
                    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area type="monotone" dataKey="equity" stroke="var(--color-primary)" strokeWidth={2} fill="url(#g)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Ready to trade smarter?</h2>
        <p className="mt-4 text-muted-foreground">Join 12,000+ traders already running on TradeIQ AI.</p>
        <Link to="/signup" className="inline-block mt-8">
          <Button size="lg" className="gradient-primary text-white border-0">
            Start free trial <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </section>
    </>
  );
}
