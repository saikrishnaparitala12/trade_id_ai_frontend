import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, TrendingUp, TrendingDown } from "lucide-react";
import { formatCurrency, useTrades, useAnalyticsOverview, useCreateTrade, useAuthUser } from "@/lib/api/hooks";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/journal")({
  head: () => ({ meta: [{ title: "Trade Journal — TradeIQ AI" }] }),
  component: Journal,
});

const emptyForm = {
  date: new Date().toISOString().slice(0, 10),
  symbol: "",
  direction: "long" as "long" | "short",
  entry: "",
  exit: "",
  size: "",
  pnl: "",
  pnlPct: "",
  notes: "",
  tags: "",
};

function NewTradeDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createTrade = useCreateTrade();
  const [form, setForm] = useState(emptyForm);

  const set = (key: keyof typeof emptyForm, val: string) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    if (!form.symbol || !form.entry || !form.size) {
      toast.error("Symbol, entry price and size are required");
      return;
    }
    try {
      await createTrade.mutateAsync({
        date: form.date,
        symbol: form.symbol.toUpperCase(),
        direction: form.direction,
        entry: Number(form.entry),
        exit: form.exit ? Number(form.exit) : undefined,
        size: Number(form.size),
        pnl: form.pnl ? Number(form.pnl) : undefined,
        pnlPct: form.pnlPct ? Number(form.pnlPct) : undefined,
        notes: form.notes || undefined,
        tags: form.tags ? form.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        closed: Boolean(form.exit),
      });
      toast.success("Trade added");
      setForm(emptyForm);
      onClose();
    } catch {
      // global mutation onError handles toast
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New Trade Entry</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-2">
          <div className="space-y-1.5">
            <Label>Date</Label>
            <Input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Symbol</Label>
            <Input placeholder="BTC/USD" value={form.symbol} onChange={(e) => set("symbol", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Direction</Label>
            <Select value={form.direction} onValueChange={(v) => set("direction", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="long">Long</SelectItem>
                <SelectItem value="short">Short</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Size</Label>
            <Input type="number" placeholder="0.5" value={form.size} onChange={(e) => set("size", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Entry price</Label>
            <Input type="number" placeholder="64200" value={form.entry} onChange={(e) => set("entry", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Exit price <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Input type="number" placeholder="67000" value={form.exit} onChange={(e) => set("exit", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>P&L ($) <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Input type="number" placeholder="1400" value={form.pnl} onChange={(e) => set("pnl", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>P&L (%) <span className="text-muted-foreground text-xs">(optional)</span></Label>
            <Input type="number" placeholder="3.8" value={form.pnlPct} onChange={(e) => set("pnlPct", e.target.value)} />
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label>Tags <span className="text-muted-foreground text-xs">(comma separated)</span></Label>
            <Input placeholder="breakout, swing" value={form.tags} onChange={(e) => set("tags", e.target.value)} />
          </div>
          <div className="col-span-2 space-y-1.5">
            <Label>Notes <span className="text-muted-foreground text-xs">(cannot be edited after saving)</span></Label>
            <Textarea placeholder="What was your thesis? Note: once saved this cannot be edited." value={form.notes} onChange={(e) => set("notes", e.target.value)} rows={3} />
            <p className="text-xs text-warning flex items-center gap-1">⚠️ Think carefully — notes are permanent and cannot be changed after saving.</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            className="gradient-primary text-white border-0"
            onClick={handleSubmit}
            disabled={createTrade.isPending}
          >
            {createTrade.isPending ? "Saving..." : "Save trade"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Journal() {
  const { data: trades = [], isLoading } = useTrades();
  const { data: overview } = useAnalyticsOverview();
  const { data: user } = useAuthUser();
  const [dialogOpen, setDialogOpen] = useState(false);

  const totalPnl = overview?.totalPnl ?? 0;
  const winRate = overview?.winRate ?? 0;
  const isFreePlan = !user?.subscription || user.subscription.status !== "ACTIVE";
  const atTradeLimit = isFreePlan && trades.length >= 4;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Trade Journal</h1>
          <p className="text-sm text-muted-foreground">Every trade. Every lesson.</p>
        </div>
        <Button className="gradient-primary text-white border-0" onClick={() => setDialogOpen(true)} disabled={atTradeLimit}>
          <Plus className="h-4 w-4 mr-1" /> New entry
        </Button>
      </div>

      {isFreePlan && (
        <div className={`text-sm px-4 py-3 rounded-lg border flex items-center gap-2 ${
          atTradeLimit ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-warning/40 bg-warning/10 text-warning"
        }`}>
          {atTradeLimit
            ? "⛔ Free plan limit reached (4 trades). Upgrade to add more."
            : `⚠️ Free plan: ${trades.length}/4 journal entries used.`}
        </div>
      )}

      <NewTradeDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />

      <div className="grid gap-4 sm:grid-cols-4">
        <Card className="p-5"><div className="text-sm text-muted-foreground">Total trades</div><div className="text-2xl font-bold mt-1">{trades.length}</div></Card>
        <Card className="p-5"><div className="text-sm text-muted-foreground">Net P&L</div><div className={`text-2xl font-bold mt-1 ${totalPnl >= 0 ? "text-success" : "text-destructive"}`}>{formatCurrency(totalPnl)}</div></Card>
        <Card className="p-5"><div className="text-sm text-muted-foreground">Win rate</div><div className="text-2xl font-bold mt-1">{winRate.toFixed(1)}%</div></Card>
        <Card className="p-5"><div className="text-sm text-muted-foreground">Avg R:R</div><div className="text-2xl font-bold mt-1">—</div></Card>
      </div>

      <Card className="overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-sm text-muted-foreground">Loading trades...</div>
        ) : trades.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-sm text-muted-foreground mb-3">No trades yet.</div>
            <Button className="gradient-primary text-white border-0" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-1" /> Add your first trade
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs uppercase text-muted-foreground bg-muted/30">
                  <th className="text-left font-medium px-5 py-3">Date</th>
                  <th className="text-left font-medium px-3 py-3">Symbol</th>
                  <th className="text-left font-medium px-3 py-3">Side</th>
                  <th className="text-right font-medium px-3 py-3">Entry</th>
                  <th className="text-right font-medium px-3 py-3">Exit</th>
                  <th className="text-right font-medium px-3 py-3">P&L</th>
                  <th className="text-left font-medium px-3 py-3">Notes</th>
                  <th className="text-left font-medium px-5 py-3">Tags</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t) => (
                  <tr key={t.id} className="border-t border-border/60 hover:bg-muted/20">
                    <td className="px-5 py-3 whitespace-nowrap">{t.date}</td>
                    <td className="px-3 py-3 font-medium">{t.symbol}</td>
                    <td className="px-3 py-3">
                      <Badge variant="secondary" className={t.direction === "long" ? "text-success" : "text-destructive"}>
                        {t.direction === "long" ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                        {t.direction}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-right font-mono">{t.entry.toLocaleString()}</td>
                    <td className="px-3 py-3 text-right font-mono">{t.exit?.toLocaleString() ?? "—"}</td>
                    <td className={`px-3 py-3 text-right font-mono font-semibold ${(t.pnl ?? 0) >= 0 ? "text-success" : "text-destructive"}`}>
                      {t.pnl != null ? `${t.pnl >= 0 ? "+" : ""}${formatCurrency(t.pnl)}` : "—"}
                      {t.pnlPct != null && <span className="text-xs opacity-70"> ({t.pnlPct >= 0 ? "+" : ""}{t.pnlPct}%)</span>}
                    </td>
                    <td className="px-3 py-3 max-w-xs truncate text-muted-foreground">{t.notes ?? "—"}</td>
                    <td className="px-5 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {(t.tags ?? []).map((tag) => <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
