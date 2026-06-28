import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Bot, Zap, BarChart3, Shield, TrendingUp, Globe, Calculator, BookOpen, Trophy } from "lucide-react";

export const Route = createFileRoute("/_public/features")({
  head: () => ({ meta: [{ title: "Features — TradeIQ AI" }, { name: "description", content: "Explore every TradeIQ AI feature: signals, analytics, journal, risk management, and more." }] }),
  component: Features,
});

const features = [
  { icon: Bot, title: "AI Signal Engine", desc: "Ensemble of momentum, mean-reversion, and macro models scoring 2,400+ assets continuously." },
  { icon: Zap, title: "Sub-second Alerts", desc: "Push, email, SMS, Discord, and webhook delivery so you never miss a setup." },
  { icon: BarChart3, title: "Portfolio Analytics", desc: "Sharpe, Sortino, drawdown, win rate, expectancy — all the metrics that matter." },
  { icon: Shield, title: "Risk Guard", desc: "Per-trade and per-day loss limits with automatic position sizing enforcement." },
  { icon: TrendingUp, title: "Strategy Backtester", desc: "Test custom rules across 10 years of tick data with zero infrastructure." },
  { icon: Globe, title: "Cross-Asset Coverage", desc: "Crypto, stocks, forex, and commodities — unified watchlists and signals." },
  { icon: Calculator, title: "Position Sizer", desc: "Kelly, fixed-fractional, volatility-targeted — pick your model, hit the number." },
  { icon: BookOpen, title: "Trade Journal", desc: "Tag trades, attach screenshots, and surface your edge with auto insights." },
  { icon: Trophy, title: "Leaderboard", desc: "Compete with verified traders and copy top performers risk-adjusted." },
];

function Features() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="max-w-2xl">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">A complete trading <span className="text-gradient">command center</span></h1>
        <p className="mt-4 text-lg text-muted-foreground">Built by quants, designed for discretionary traders. Every tool you need, none of the noise.</p>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <Card key={f.title} className="p-6">
            <div className="h-10 w-10 rounded-lg gradient-primary grid place-items-center text-white mb-4">
              <f.icon className="h-5 w-5" />
            </div>
            <h3 className="font-semibold">{f.title}</h3>
            <p className="text-sm text-muted-foreground mt-1.5">{f.desc}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
