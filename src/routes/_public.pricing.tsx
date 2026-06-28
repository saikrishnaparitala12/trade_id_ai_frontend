import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

export const Route = createFileRoute("/_public/pricing")({
  head: () => ({ meta: [{ title: "Pricing — TradeIQ AI" }, { name: "description", content: "Simple, transparent pricing. Start free, scale to Elite." }] }),
  component: Pricing,
});

const tiers = [
  { name: "Starter", price: 0, desc: "For active learners.", features: ["10 signals / day", "Basic analytics", "Trade journal (50 entries)", "Community access"] },
  { name: "Pro", price: 49, popular: true, desc: "For serious traders.", features: ["Unlimited signals", "Real-time alerts", "Full analytics suite", "Position sizer", "Unlimited journal", "Priority support"] },
  { name: "Elite", price: 99, desc: "For pros & funds.", features: ["Everything in Pro", "API access", "Custom strategies", "Dedicated manager", "White-label reports", "Multi-account"] },
];

function Pricing() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Pricing that scales with you</h1>
        <p className="mt-4 text-lg text-muted-foreground">Start free. Upgrade when you're ready. Cancel anytime.</p>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
        {tiers.map((t) => (
          <Card key={t.name} className={`p-7 relative ${t.popular ? "border-primary shadow-xl shadow-primary/10" : ""}`}>
            {t.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 gradient-primary text-white border-0">Most popular</Badge>
            )}
            <div className="text-sm text-muted-foreground">{t.name}</div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-bold">${t.price}</span>
              <span className="text-muted-foreground text-sm">/month</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">{t.desc}</p>
            <Link to="/signup" className="block mt-6">
              <Button className={`w-full ${t.popular ? "gradient-primary text-white border-0" : ""}`} variant={t.popular ? "default" : "outline"}>
                {t.price === 0 ? "Start free" : "Start trial"}
              </Button>
            </Link>
            <ul className="mt-6 space-y-3">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-success mt-0.5 shrink-0" /><span>{f}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
