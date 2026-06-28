import { createFileRoute, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TrendingUp, TrendingDown, Search, Zap, History, CheckCircle2, XCircle, SlidersHorizontal } from "lucide-react";
import { useSignals, useSignalHistory } from "@/lib/api/hooks";
import type { Signal } from "@/lib/api/types";
import { useState } from "react";

export const Route = createFileRoute("/_app/signals")({
  head: () => ({ meta: [{ title: "AI Signals — TradeIQ AI" }] }),
  component: Signals,
});

function SignalCard({ s }: { s: Signal & { score?: any } }) {
  const isLong = s.direction === "long";
  const rr = Math.abs(s.target - s.entry) / Math.abs(s.entry - s.stop);
  return (
    <Link to="/signals/$id" params={{ id: s.id }}>
      <Card className="p-5 hover:border-primary/50 transition-all hover:shadow-md cursor-pointer">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`h-11 w-11 rounded-xl grid place-items-center shrink-0 ${isLong ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
              {isLong ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <div className="font-semibold truncate">{s.symbol}</div>
              <div className="text-xs text-muted-foreground truncate">{s.name}</div>
            </div>
          </div>
          <Badge variant={isLong ? "default" : "destructive"} className={isLong ? "bg-success text-success-foreground shrink-0" : "shrink-0"}>
            {s.direction.toUpperCase()}
          </Badge>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
          <div><div className="text-xs text-muted-foreground">Entry</div><div className="font-medium">{Number(s.entry).toLocaleString()}</div></div>
          <div><div className="text-xs text-muted-foreground">Target</div><div className="font-medium text-success">{Number(s.target).toLocaleString()}</div></div>
          <div><div className="text-xs text-muted-foreground">Stop</div><div className="font-medium text-destructive">{Number(s.stop).toLocaleString()}</div></div>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <div>R:R {rr.toFixed(2)}</div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">{s.timeframe}</Badge>
            <span>{s.publishedAt}</span>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
            <div className="h-full gradient-primary" style={{ width: `${s.confidence}%` }} />
          </div>
          <span className="text-xs font-medium">{s.confidence}%</span>
        </div>
      </Card>
    </Link>
  );
}

function HistoryCard({ s }: { s: Signal & { score?: any; performance?: any } }) {
  const isLong = s.direction === "long";
  const perf = s.performance;
  const pnl = perf?.finalPnlPercent ?? s.pnl;
  const isWin = perf?.hitTarget;
  return (
    <Link to="/signals/$id" params={{ id: s.id }}>
      <Card className="p-5 hover:border-primary/50 transition-all hover:shadow-md cursor-pointer">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`h-11 w-11 rounded-xl grid place-items-center shrink-0 ${isLong ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
              {isLong ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
            </div>
            <div className="min-w-0">
              <div className="font-semibold truncate">{s.symbol}</div>
              <div className="text-xs text-muted-foreground truncate">{s.name}</div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <Badge variant={isLong ? "default" : "destructive"} className={isLong ? "bg-success text-success-foreground" : ""}>
              {s.direction.toUpperCase()}
            </Badge>
            {perf != null && (
              isWin
                ? <Badge className="bg-success text-success-foreground text-xs flex items-center gap-1"><CheckCircle2 className="h-3 w-3" />Target Hit</Badge>
                : <Badge className="bg-destructive text-destructive-foreground text-xs flex items-center gap-1"><XCircle className="h-3 w-3" />Stopped</Badge>
            )}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
          <div><div className="text-xs text-muted-foreground">Entry</div><div className="font-medium">{Number(s.entry).toLocaleString()}</div></div>
          <div><div className="text-xs text-muted-foreground">Target</div><div className="font-medium text-success">{Number(s.target).toLocaleString()}</div></div>
          <div><div className="text-xs text-muted-foreground">Stop</div><div className="font-medium text-destructive">{Number(s.stop).toLocaleString()}</div></div>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span className={`font-semibold ${pnl != null ? (Number(pnl) >= 0 ? "text-success" : "text-destructive") : ""}`}>
            {pnl != null ? `${Number(pnl) >= 0 ? "+" : ""}${Number(pnl).toFixed(2)}%` : ""}
          </span>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">{s.timeframe}</Badge>
            <span>{s.publishedAt}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

function EmptySignals({ message }: { message?: string }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
      <div className="h-14 w-14 rounded-2xl bg-primary/10 grid place-items-center mb-4">
        <Zap className="h-6 w-6 text-primary" />
      </div>
      <div className="font-semibold">No signals found</div>
      <div className="text-sm text-muted-foreground mt-1">{message ?? "No signals match your filters."}</div>
    </div>
  );
}

const CATEGORIES = ["all", "crypto", "stocks", "forex", "commodities"] as const;
type Category = typeof CATEGORIES[number];

function Signals() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<Category>("all");
  const [direction, setDirection] = useState<"all" | "long" | "short">("all");
  const [dateFrom, setDateFrom] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [activeTab, setActiveTab] = useState<"active" | "history">("active");

  // Send category param to backend for server-side filtering
  const { data, isLoading } = useSignals({ category: category !== "all" ? category.toUpperCase() as any : undefined });
  const { data: historyData, isLoading: historyLoading } = useSignalHistory();

  const historyIds = new Set((historyData ?? []).map((s: any) => s.id));
  const allSignals = ((data ?? []) as (Signal & { score?: any })[]).filter((s) => !historyIds.has(s.id));
  const history = (historyData ?? []) as (Signal & { score?: any; performance?: any })[];

  function applyFilters<T extends Signal>(list: T[]): T[] {
    return list.filter((s) => {
      const matchQ = !q || s.symbol.toLowerCase().includes(q.toLowerCase()) || s.name.toLowerCase().includes(q.toLowerCase());
      const matchDir = direction === "all" || s.direction === direction;
      const matchDate = !dateFrom || new Date(s.publishedAtRaw) >= new Date(dateFrom);
      return matchQ && matchDir && matchDate;
    });
  }

  const filtered = applyFilters(allSignals);
  const filteredHistory = applyFilters(history);

  const activeCount = filtered.length;
  const historyCount = filteredHistory.length;
  const hasActiveFilters = q || category !== "all" || direction !== "all" || dateFrom;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Signals</h1>
          <p className="text-sm text-muted-foreground">Real-time trade ideas.</p>
        </div>
      </div>

      {/* Search + Filter bar */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search symbol…" className="pl-9" />
        </div>
        {/* Filter icon always first button */}
        <Button
          variant={showFilters ? "default" : "outline"}
          size="icon"
          onClick={() => setShowFilters((v) => !v)}
          className={showFilters ? "gradient-primary text-white border-0" : ""}
          title="Toggle filters"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
        {/* History button AFTER filter icon */}
        <Button
          variant={activeTab === "history" ? "default" : "outline"}
          className={`flex items-center gap-1.5 ${activeTab === "history" ? "gradient-primary text-white border-0" : ""}`}
          onClick={() => setActiveTab(activeTab === "history" ? "active" : "history")}
        >
          <History className="h-4 w-4" />
          <span className="hidden sm:inline">History</span>
          <Badge variant="secondary" className="text-xs">{historyCount}</Badge>
        </Button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <Card className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">Category</label>
              <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                  <SelectItem value="stocks">Stocks</SelectItem>
                  <SelectItem value="forex">Forex</SelectItem>
                  <SelectItem value="commodities">Commodities</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">Direction</label>
              <Select value={direction} onValueChange={(v) => setDirection(v as any)}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Directions</SelectItem>
                  <SelectItem value="long">Long</SelectItem>
                  <SelectItem value="short">Short</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-muted-foreground font-medium">Published after</label>
              <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-9" />
            </div>
          </div>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" className="mt-3 text-xs text-muted-foreground" onClick={() => { setQ(""); setCategory("all"); setDirection("all"); setDateFrom(""); }}>
              Clear all filters
            </Button>
          )}
        </Card>
      )}

      {/* Category pills — only in active tab, scrollable horizontally */}
      {activeTab === "active" && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none -mx-1 px-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors capitalize whitespace-nowrap ${
                category === cat
                  ? "gradient-primary text-white"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {cat === "all" ? `All (${allSignals.length})` : cat}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {activeTab === "active" ? (
        isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Card key={i} className="p-5 h-48 animate-pulse bg-muted/40" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="grid"><EmptySignals message={hasActiveFilters ? "No signals match your filters. Try clearing some." : "Admin will publish new signals soon."} /></div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((s) => <SignalCard key={s.id} s={s} />)}
          </div>
        )
      ) : (
        historyLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <Card key={i} className="p-5 h-48 animate-pulse bg-muted/40" />)}
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="grid"><EmptySignals message="No historical signals yet." /></div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredHistory.map((s) => <HistoryCard key={s.id} s={s} />)}
          </div>
        )
      )}
    </div>
  );
}