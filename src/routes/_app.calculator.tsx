import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calculator as CalcIcon } from "lucide-react";
import { useState, useMemo } from "react";

export const Route = createFileRoute("/_app/calculator")({
  head: () => ({ meta: [{ title: "Position Sizer — TradeIQ AI" }] }),
  component: CalcPage,
});

function NumInput({ label, value, onChange, step }: { label: string; value: string; onChange: (v: string) => void; step?: string }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input
        type="number"
        step={step ?? "any"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => e.target.select()}
      />
    </div>
  );
}

function CalcPage() {
  const [equity, setEquity] = useState("25000");
  const [risk, setRisk] = useState("1.5");
  const [entry, setEntry] = useState("64200");
  const [stop, setStop] = useState("61800");
  const [target, setTarget] = useState("71500");

  const calc = useMemo(() => {
    const e = parseFloat(equity) || 0;
    const r = parseFloat(risk) || 0;
    const en = parseFloat(entry) || 0;
    const st = parseFloat(stop) || 0;
    const tg = parseFloat(target) || 0;
    const riskAmt = (e * r) / 100;
    const riskPerUnit = Math.abs(en - st);
    const positionSize = riskPerUnit > 0 ? riskAmt / riskPerUnit : 0;
    const positionValue = positionSize * en;
    const rr = Math.abs(tg - en) / (riskPerUnit || 1);
    const potentialProfit = positionSize * Math.abs(tg - en);
    return { riskAmt, riskPerUnit, positionSize, positionValue, rr, potentialProfit };
  }, [equity, risk, entry, stop, target]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Position Size Calculator</h1>
        <p className="text-sm text-muted-foreground">Determine the right trade size based on your risk parameters.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium"><CalcIcon className="h-4 w-4 text-primary" /> Inputs</div>
          <div className="grid grid-cols-2 gap-4">
            <NumInput label="Account equity ($)" value={equity} onChange={setEquity} />
            <NumInput label="Risk per trade (%)" value={risk} onChange={setRisk} step="0.1" />
            <NumInput label="Entry price" value={entry} onChange={setEntry} />
            <NumInput label="Stop loss" value={stop} onChange={setStop} />
            <NumInput label="Target price" value={target} onChange={setTarget} />
            <div className="space-y-1.5">
              <Label>Sizing model</Label>
              <Select defaultValue="fixed">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixed">Fixed-fractional</SelectItem>
                  <SelectItem value="kelly">Kelly criterion</SelectItem>
                  <SelectItem value="vol">Volatility-targeted</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="text-sm font-medium">Recommended trade</div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-primary/10">
              <div className="text-xs text-muted-foreground">Position size</div>
              <div className="text-2xl font-bold mt-1">{calc.positionSize.toFixed(4)}</div>
              <div className="text-xs text-muted-foreground mt-0.5">units</div>
            </div>
            <div className="p-4 rounded-lg bg-muted/40">
              <div className="text-xs text-muted-foreground">Position value</div>
              <div className="text-2xl font-bold mt-1">${calc.positionValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="p-4 rounded-lg bg-destructive/10">
              <div className="text-xs text-muted-foreground">Max loss</div>
              <div className="text-2xl font-bold mt-1 text-destructive">${calc.riskAmt.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
            <div className="p-4 rounded-lg bg-success/10">
              <div className="text-xs text-muted-foreground">Potential profit</div>
              <div className="text-2xl font-bold mt-1 text-success">${calc.potentialProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div>
            </div>
          </div>
          <div className="pt-3 border-t border-border/60 flex justify-between text-sm">
            <div><span className="text-muted-foreground">Risk:Reward</span> <span className="font-semibold ml-1">1:{calc.rr.toFixed(2)}</span></div>
            <div><span className="text-muted-foreground">Per-unit risk</span> <span className="font-semibold ml-1">${calc.riskPerUnit.toFixed(2)}</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
}
