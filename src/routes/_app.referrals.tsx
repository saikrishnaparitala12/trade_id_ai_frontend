import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Users, DollarSign, Share2 } from "lucide-react";
import { formatCurrency } from "@/lib/mock-data";
import { useReferralDashboard } from "@/lib/api/hooks";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/referrals")({
  head: () => ({ meta: [{ title: "Referrals — TradeIQ AI" }] }),
  component: Referrals,
});

function Referrals() {
  const { data } = useReferralDashboard();
  const summary = data?.summary;
  const referred = data?.referred;

  const lifetimeCents = summary?.lifetimeCents ?? 0;
  const pendingCents = summary?.pendingCents ?? 0;
  const referralLink = summary?.link ?? "tradeiq.ai/r/—";
  const referralCount = referred?.length ?? 0;

  const fallbackCopy = () => {
    const el = document.createElement("textarea");
    el.value = referralLink;
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    document.body.removeChild(el);
    toast.success("Referral link copied!");
  };

  const handleCopy = () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(referralLink)
        .then(() => toast.success("Referral link copied!"))
        .catch(() => fallbackCopy());
    } else {
      fallbackCopy();
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Join TradeIQ AI",
          text: "Use my referral link to get started on TradeIQ AI!",
          url: referralLink,
        });
      } catch {
        // user cancelled or error - fallback to copy
        fallbackCopy();
        toast.info("Link copied — share it anywhere!");
      }
    } else {
      fallbackCopy();
      toast.info("Link copied — share it anywhere!");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Referral Dashboard</h1>
        <p className="text-sm text-muted-foreground">Earn 30% recurring on every paying referral.</p>
      </div>

      <Card className="p-6 gradient-primary text-white border-0">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm opacity-80">Your referral link</div>
            <div className="font-mono text-lg mt-1">{referralLink}</div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={handleCopy}>
              <Copy className="h-4 w-4 mr-1.5" /> Copy
            </Button>
            <Button variant="secondary" className="bg-white/20 hover:bg-white/30 text-white border-0" onClick={handleShare}>
              <Share2 className="h-4 w-4 mr-1.5" /> Share
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Users className="h-4 w-4" /> Total referrals</div>
          <div className="text-3xl font-bold mt-2">{referralCount}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><DollarSign className="h-4 w-4" /> Lifetime earned</div>
          <div className="text-3xl font-bold mt-2 text-success">{formatCurrency(lifetimeCents / 100)}</div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><DollarSign className="h-4 w-4" /> Pending payout</div>
          <div className="text-3xl font-bold mt-2">{formatCurrency(pendingCents / 100)}</div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-border/60 font-medium">Referred users</div>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs uppercase text-muted-foreground bg-muted/30">
              <th className="text-left font-medium px-5 py-3">Name</th>
              <th className="text-left font-medium px-3 py-3">Joined</th>
              <th className="text-left font-medium px-3 py-3">Status</th>
              <th className="text-right font-medium px-5 py-3">Earned</th>
            </tr>
          </thead>
          <tbody>
            {referred?.length ? referred.map((r) => (
              <tr key={r.id} className="border-t border-border/60">
                <td className="px-5 py-3 font-medium">{r.name}</td>
                <td className="px-3 py-3 text-muted-foreground">{r.joined?.slice(0, 10)}</td>
                <td className="px-3 py-3">
                  <Badge variant={r.status === "ACTIVE" ? "default" : "secondary"} className={r.status === "ACTIVE" ? "bg-success text-success-foreground" : ""}>
                    {r.status?.toLowerCase()}
                  </Badge>
                </td>
                <td className="px-5 py-3 text-right font-mono">{formatCurrency(r.earnedCents / 100)}</td>
              </tr>
            )) : (
              <tr><td colSpan={4} className="px-5 py-8 text-center text-muted-foreground text-sm">No referrals yet. Share your link to get started.</td></tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
