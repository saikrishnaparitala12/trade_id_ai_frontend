import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";

export const Route = createFileRoute("/_public/about")({
  head: () => ({ meta: [{ title: "About — TradeIQ AI" }, { name: "description", content: "We build institutional-grade trading intelligence for everyone." }] }),
  component: About,
});

function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Built by traders, <span className="text-gradient">for traders</span></h1>
      <p className="mt-6 text-lg text-muted-foreground">TradeIQ AI was founded in 2024 by a team of ex-quant traders, ML researchers, and product designers who believed the asymmetric edge of institutional desks shouldn't be locked behind seven-figure license fees.</p>
      <p className="mt-4 text-lg text-muted-foreground">Today we serve 12,000+ retail and prop traders across 64 countries with the same signal infrastructure used by hedge funds — just with a much better UI.</p>
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[{ k: "$840M+", v: "AUM tracked" }, { k: "12,400+", v: "Active traders" }, { k: "64", v: "Countries served" }].map((s) => (
          <Card key={s.v} className="p-6">
            <div className="text-3xl font-bold">{s.k}</div>
            <div className="text-sm text-muted-foreground mt-1">{s.v}</div>
          </Card>
        ))}
      </div>
      <h2 className="text-2xl font-bold mt-16 mb-4">Our team</h2>
      <div className="grid gap-5 sm:grid-cols-3">
        {[
          { name: "Elena Park", role: "CEO · ex-Citadel" },
          { name: "Marcus Hale", role: "CTO · ex-Two Sigma" },
          { name: "Reza Karimi", role: "Head of Research · PhD CMU" },
        ].map((p) => (
          <Card key={p.name} className="p-5">
            <div className="h-14 w-14 rounded-full gradient-primary mb-3" />
            <div className="font-semibold">{p.name}</div>
            <div className="text-sm text-muted-foreground">{p.role}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
