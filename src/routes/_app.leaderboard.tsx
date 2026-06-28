import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Trophy, Crown, Medal } from "lucide-react";
import { leaderboard as fallbackLeaderboard, formatCurrency } from "@/lib/mock-data";
import { useLeaderboard } from "@/lib/api/hooks";

export const Route = createFileRoute("/_app/leaderboard")({
  head: () => ({ meta: [{ title: "Leaderboard — TradeIQ AI" }] }),
  component: Leaderboard,
});

const podiumIcons: any = { 1: Crown, 2: Trophy, 3: Medal };

function Leaderboard() {
  const { data, isLoading } = useLeaderboard();
  const leaderboard = isLoading ? fallbackLeaderboard : (data ?? []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-sm text-muted-foreground">Top traders — verified, risk-adjusted, 90-day window.</p>
      </div>

      {/* Podium — top 3 */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        {leaderboard.slice(0, 3).map((u) => {
          const Icon = podiumIcons[u.rank];
          return (
            <Card key={u.rank} className="p-5 text-center relative overflow-hidden">
              <div className="absolute top-3 left-3"><Icon className="h-5 w-5 text-warning" /></div>
              <Avatar className="h-14 w-14 mx-auto mb-2">
                <AvatarFallback className="gradient-primary text-white text-base">{u.avatar}</AvatarFallback>
              </Avatar>
              <div className="font-semibold text-sm">{u.name}</div>
              <div className="text-xs text-muted-foreground">{u.handle}</div>
              <div className="mt-2 text-xl font-bold text-success">{formatCurrency(u.pnl)}</div>
              <div className="mt-2 flex justify-center gap-3 text-xs text-muted-foreground">
                <span>{u.winRate}% win</span>
                <span>{u.trades} trades</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Full list — cards on mobile, table on desktop */}
      {leaderboard.length === 0 && !isLoading ? (
        <Card className="p-10 text-center text-sm text-muted-foreground">
          No leaderboard data yet. Start trading to appear here.
        </Card>
      ) : (
        <>
          {/* Mobile card list */}
          <div className="flex flex-col gap-3 sm:hidden">
            {leaderboard.map((u) => (
              <Card key={u.rank} className={`p-4 ${u.isYou ? "border-primary" : ""}`}>
                <div className="flex items-center gap-3">
                  <div className="text-lg font-bold w-7 text-center text-muted-foreground">#{u.rank}</div>
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarFallback className="bg-primary/15 text-primary text-xs">{u.avatar}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm flex items-center gap-1 flex-wrap">
                      {u.name}
                      {u.isYou && <Badge variant="secondary" className="text-xs">You</Badge>}
                    </div>
                    <div className="text-xs text-muted-foreground">{u.handle}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-semibold text-success text-sm">{formatCurrency(u.pnl)}</div>
                    <div className="text-xs text-muted-foreground">{u.winRate}% win · {u.trades}t</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Desktop table */}
          <Card className="overflow-hidden hidden sm:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs uppercase text-muted-foreground bg-muted/30">
                    <th className="text-left font-medium px-5 py-3">Rank</th>
                    <th className="text-left font-medium px-3 py-3">Trader</th>
                    <th className="text-right font-medium px-3 py-3">P&L (90d)</th>
                    <th className="text-right font-medium px-3 py-3">Win rate</th>
                    <th className="text-right font-medium px-5 py-3">Trades</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((u) => (
                    <tr key={u.rank} className={`border-t border-border/60 hover:bg-muted/20 ${u.isYou ? "bg-primary/5" : ""}`}>
                      <td className="px-5 py-3 font-semibold">#{u.rank}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary/15 text-primary text-xs">{u.avatar}</AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium flex items-center gap-2">
                              {u.name} {u.isYou && <Badge variant="secondary" className="text-xs">You</Badge>}
                            </div>
                            <div className="text-xs text-muted-foreground">{u.handle}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-semibold text-success">{formatCurrency(u.pnl)}</td>
                      <td className="px-3 py-3 text-right">{u.winRate}%</td>
                      <td className="px-5 py-3 text-right text-muted-foreground">{u.trades}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
