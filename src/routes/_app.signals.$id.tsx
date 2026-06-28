import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp, TrendingDown, Target, Shield, Clock, Brain, CheckCircle, XCircle } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, ReferenceLine } from "recharts";
import { useSignal } from "@/lib/api/hooks";

export const Route = createFileRoute("/_app/signals/$id")({
  head: () => ({ meta: [{ title: "Signal — TradeIQ AI" }] }),
  component: SignalDetails,
});

function SignalDetails() {
  const { id } = useParams({ from: "/_app/signals/$id" });
  const { data: s, isLoading } = useSignal(id);

  if (isLoading) {
    return <div className="p-8 text-muted-foreground">Loading signal...</div>;
  }

  if (!s) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Signal not found.</p>
        <Link to="/signals" className="text-primary hover:underline text-sm mt-2 inline-block">Back to signals</Link>
      </div>
    );
  }

  const isLong = s.direction === "long";
  const rr = Math.abs(s.target - s.entry) / Math.abs(s.entry - s.stop);

  // Simulated price chart around entry
  const chartData = Array.from({ length: 60 }, (_, i) => ({
    t: i,
    price: s.entry * (0.97 + Math.sin(i / 6) * 0.025 + i * 0.0006),
  }));

  const score = (s as any).score;
  const performance = (s as any).performance;

  const gradeColor = (grade?: string) => {
    if (grade === "ELITE") return "bg-purple-500 text-white";
    if (grade === "STRONG") return "bg-success text-success-foreground";
    if (grade === "MEDIUM") return "bg-warning text-warning-foreground";
    return "bg-muted text-muted-foreground";
  };

  const scoreBreakdown = score ? [
    { label: "Trend", value: score.trend, max: 25 },
    { label: "Momentum", value: score.momentum, max: 20 },
    { label: "Volume", value: score.volume, max: 20 },
    { label: "Structure", value: score.structure, max: 20 },
    { label: "Sentiment", value: score.sentiment, max: 15 },
  ] : [
    { label: "Momentum", value: Math.round(s.confidence * 0.84), max: 100 },
    { label: "Trend strength", value: Math.round(s.confidence * 0.76), max: 100 },
    { label: "Volume profile", value: Math.round(s.confidence * 0.91), max: 100 },
    { label: "Sentiment", value: Math.round(s.confidence * 0.68), max: 100 },
  ];

  return (
    <div className="space-y-6">
      <Link to="/signals" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to signals
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className={`h-14 w-14 rounded-2xl grid place-items-center shrink-0 ${isLong ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
            {isLong ? <TrendingUp className="h-6 w-6" /> : <TrendingDown className="h-6 w-6" />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight">{s.symbol}</h1>
              <Badge className={isLong ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground"}>
                {s.direction.toUpperCase()}
              </Badge>
              <Badge variant="secondary">{s.timeframe}</Badge>
              <Badge variant="outline" className="capitalize">{s.status}</Badge>
              {score && <Badge className={gradeColor(score.grade)}>{score.label} · {score.total}/100</Badge>}
            </div>
            <div className="text-muted-foreground text-sm mt-1">{s.name} · published {s.publishedAt}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/calculator"><Button variant="outline">Calculate size</Button></Link>
          <Link to="/journal"><Button className="gradient-primary text-white border-0">Log trade</Button></Link>
        </div>
      </div>

      {/* Performance banner if closed */}
      {performance && (
        <Card className={`p-4 flex items-center gap-4 ${performance.hitTarget ? "border-success/50 bg-success/5" : "border-destructive/50 bg-destructive/5"}`}>
          {performance.hitTarget
            ? <CheckCircle className="h-5 w-5 text-success shrink-0" />
            : <XCircle className="h-5 w-5 text-destructive shrink-0" />}
          <div>
            <div className="font-medium">{performance.hitTarget ? "Target Hit ✓" : "Stop Hit ✗"}</div>
            {performance.finalPnlPercent != null && (
              <div className={`text-sm ${performance.hitTarget ? "text-success" : "text-destructive"}`}>
                Final P&L: {performance.finalPnlPercent > 0 ? "+" : ""}{performance.finalPnlPercent}%
              </div>
            )}
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-medium">Price action</div>
            <div className="text-xs text-muted-foreground">Simulated · {s.timeframe}</div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="px" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isLong ? "var(--color-bull)" : "var(--color-bear)"} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={isLong ? "var(--color-bull)" : "var(--color-bear)"} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="t" stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} tickLine={false} axisLine={false} domain={["dataMin", "dataMax"]} />
                <Tooltip contentStyle={{ background: "var(--color-popover)", border: "1px solid var(--color-border)", borderRadius: 8 }} />
                <ReferenceLine y={s.entry} stroke="var(--color-primary)" strokeDasharray="4 4" label={{ value: "Entry", fill: "var(--color-primary)", fontSize: 11, position: "right" }} />
                <ReferenceLine y={s.target} stroke="var(--color-bull)" strokeDasharray="4 4" label={{ value: "Target", fill: "var(--color-bull)", fontSize: 11, position: "right" }} />
                <ReferenceLine y={s.stop} stroke="var(--color-bear)" strokeDasharray="4 4" label={{ value: "Stop", fill: "var(--color-bear)", fontSize: 11, position: "right" }} />
                <Area type="monotone" dataKey="price" stroke={isLong ? "var(--color-bull)" : "var(--color-bear)"} strokeWidth={2} fill="url(#px)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="text-sm font-medium mb-3">Trade levels</div>
            <div className="space-y-3">
              {[
                { label: "Entry", value: s.entry, icon: Target, color: "text-primary" },
                { label: "Target", value: s.target, icon: TrendingUp, color: "text-success" },
                { label: "Stop loss", value: s.stop, icon: Shield, color: "text-destructive" },
              ].map((r) => (
                <div key={r.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <r.icon className={`h-4 w-4 ${r.color}`} /> {r.label}
                  </div>
                  <div className="font-mono font-semibold">{r.value.toLocaleString()}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t border-border/60 grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs text-muted-foreground">R:R</div>
                <div className="font-semibold">{rr.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Reward</div>
                <div className="font-semibold text-success">+{((Math.abs(s.target - s.entry) / s.entry) * 100).toFixed(2)}%</div>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="text-sm font-medium">AI Confidence</div>
              <Brain className="h-4 w-4 text-primary" />
            </div>
            <div className="text-4xl font-bold">{s.confidence}<span className="text-lg text-muted-foreground">%</span></div>
            <div className="h-2 rounded-full bg-muted overflow-hidden mt-3">
              <div className="h-full gradient-primary" style={{ width: `${s.confidence}%` }} />
            </div>
            <div className="mt-4 space-y-2 text-xs">
              {scoreBreakdown.map((f) => (
                <div key={f.label}>
                  <div className="flex justify-between mb-0.5">
                    <span className="text-muted-foreground">{f.label}</span>
                    <span>{f.value}/{f.max}</span>
                  </div>
                  <div className="h-1 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-primary" style={{ width: `${(f.value / f.max) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="h-4 w-4 text-primary" />
          <div className="text-sm font-medium">Analyst notes</div>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {s.rationale ?? `${s.symbol} shows a textbook ${s.direction} setup on the ${s.timeframe} timeframe. Price is approaching a key level with ${s.confidence}% AI confidence score. Entry at ${s.entry.toLocaleString()}, targeting ${s.target.toLocaleString()} with a stop at ${s.stop.toLocaleString()}. Risk/Reward ratio of ${rr.toFixed(2)}:1. Maintain position sizing at 1-2% of portfolio equity.`}
        </p>
      </Card>
    </div>
  );
}
