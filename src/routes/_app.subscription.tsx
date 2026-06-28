import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, CreditCard, Smartphone, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { usePlans, useSubscription, useCancelSubscription, useCreatePaymentOrder, useVerifyPayment } from "@/lib/api/hooks";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

declare global { interface Window { Cashfree: any } }

export const Route = createFileRoute("/_app/subscription")({
  head: () => ({ meta: [{ title: "Subscription — TradeIQ AI" }] }),
  validateSearch: (search: Record<string, string>) => ({
    order_id: search.order_id as string | undefined,
    status: search.status as string | undefined,
  }),
  component: Subscription,
});

function Subscription() {
  const { order_id: returnOrderId, status: returnStatus } = Route.useSearch();
  const { data: plans } = usePlans();
  const { data: subscription } = useSubscription();
  const cancelSub = useCancelSubscription();
  const createOrder = useCreatePaymentOrder();
  const verifyPayment = useVerifyPayment();
  const queryClient = useQueryClient();
  const [pendingOrderId, setPendingOrderId] = useState<string | null>(null);
  const [pendingPlanId, setPendingPlanId] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const verifyAttemptedRef = useRef<Set<string>>(new Set());

  // Handle return from Cashfree with order_id in URL
  useEffect(() => {
    if (returnOrderId && !verifyAttemptedRef.current.has(returnOrderId)) {
      setPendingOrderId(returnOrderId);
      setVerifying(true);
      verifyAttemptedRef.current.add(returnOrderId);
      toast.info("Payment submitted. Confirming your subscription...");
    }
  }, [returnOrderId]);

  // When verifyPayment succeeds, invalidate subscription
  useEffect(() => {
    if (verifyPayment.data) {
      setPendingOrderId(null);
      setPendingPlanId(null);
      setVerifying(false);
      queryClient.invalidateQueries({ queryKey: ["subscription"] });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Subscription activated successfully!");
    }
  }, [verifyPayment.data, queryClient]);

  // When verifyPayment fails
  useEffect(() => {
    if (verifyPayment.error) {
      setVerifying(false);
      // Don't clear pendingOrderId — user might retry
    }
  }, [verifyPayment.error]);

  const currentPlan = subscription?.subscription?.plan;
  const status = subscription?.subscription?.status ?? subscription?.status ?? "TRIAL";

  const loadCashfree = (): Promise<boolean> =>
    new Promise((resolve) => {
      if (window.Cashfree) { resolve(true); return; }
      const script = document.createElement("script");
      script.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handleUpgrade = async (planId: string, planName: string) => {
    const loaded = await loadCashfree();
    if (!loaded) { toast.error("Payment gateway failed to load"); return; }

    try {
      const order = await createOrder.mutateAsync(planId);
      setPendingOrderId(order.orderId);
      setPendingPlanId(planId);

      const cashfree = window.Cashfree({ mode: "sandbox" });
      const checkoutOptions = {
        paymentSessionId: order.paymentSessionId,
        redirectTarget: "_modal",
      };

      cashfree.checkout(checkoutOptions).then(async (result: any) => {
        if (result.error) {
          // User closed the modal or payment was cancelled — clean up gracefully
          setPendingOrderId(null);
          setPendingPlanId(null);
          // Don't show error toast for modal close — it's expected user behavior
          if (result.error.message && !result.error.message.includes("modal") && !result.error.message.includes("cancelled") && !result.error.message.includes("closed")) {
            toast.error(result.error.message ?? "Payment failed");
          }
          return;
        }
        // Payment completed in Cashfree — verify with backend immediately
        // This calls /payment/verify which checks Cashfree API and updates the DB
        setVerifying(true);
        toast.success("Payment completed! Confirming your subscription...");
        
        try {
          await verifyPayment.mutateAsync({
            orderId: order.orderId,
            planId: planId,
          });
        } catch (e: any) {
          // verifyPayment error is handled by the useEffect above
          console.error("Verification failed:", e);
        }
      });
    } catch (e: any) {
      setPendingOrderId(null);
      setPendingPlanId(null);
      toast.error(e.message ?? "Could not create payment order");
    }
  };

  const handleCancel = async () => {
    if (!confirm("Cancel your subscription at period end?")) return;
    try {
      await cancelSub.mutateAsync();
      toast.success("Cancellation scheduled");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to cancel");
    }
  };

  const fallbackPlans = [
    { id: "starter", tier: "STARTER", name: "Starter", priceMonthly: 0, features: ["10 signals / day", "Basic analytics", "Community"] },
    { id: "pro", tier: "PRO", name: "Pro", priceMonthly: 4900, features: ["Unlimited signals", "Real-time alerts", "Full analytics", "Position sizer"] },
    { id: "elite", tier: "ELITE", name: "Elite", priceMonthly: 9900, features: ["Everything in Pro", "API access", "Custom strategies", "Dedicated manager"] },
  ];
  const displayPlans = plans?.length ? plans : fallbackPlans;

  const isLoading = verifying || createOrder.isPending || verifyPayment.isPending;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Subscription</h1>
        <p className="text-sm text-muted-foreground">Manage your plan and billing.</p>
      </div>

      {/* Current plan banner */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl gradient-primary grid place-items-center text-white">
              <CreditCard className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Current plan</div>
              <div className="text-xl font-bold">
                {currentPlan?.name ?? "Trial"} — ₹{currentPlan ? (currentPlan.priceMonthly / 100).toFixed(0) : "0"}/mo
              </div>
              <div className="text-xs text-muted-foreground mt-0.5 capitalize">Status: {status.toLowerCase()}</div>
            </div>
          </div>
          {subscription && (
            <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={handleCancel} disabled={cancelSub.isPending}>
              Cancel plan
            </Button>
          )}
        </div>
      </Card>

      {/* Payment method info */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground px-1">
        <Smartphone className="h-4 w-4" />
        Payments via UPI, Cards & Netbanking — powered by Cashfree
      </div>

      {/* Verifying indicator */}
      {verifying && (
        <Card className="p-4 border-primary/30 bg-primary/5">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <div>
              <p className="text-sm font-medium">Confirming your payment...</p>
              <p className="text-xs text-muted-foreground">Your subscription will activate in a moment</p>
            </div>
          </div>
        </Card>
      )}

      {/* Retry button if verification failed */}
      {verifyPayment.error && pendingOrderId && pendingPlanId && (
        <Card className="p-4 border-destructive/30 bg-destructive/5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-destructive">Verification failed</p>
              <p className="text-xs text-muted-foreground">{(verifyPayment.error as any)?.message ?? "Could not verify payment"}</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => verifyPayment.mutate({ orderId: pendingOrderId, planId: pendingPlanId })}
              disabled={verifyPayment.isPending}
            >
              Retry
            </Button>
          </div>
        </Card>
      )}

      {/* Plan cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {displayPlans.map((t: any) => {
          const isCurrent = currentPlan?.tier === t.tier || (!currentPlan && t.tier === "STARTER");
          const isFree = t.priceMonthly === 0;
          return (
            <Card key={t.name} className={`p-6 ${isCurrent ? "border-primary shadow-md shadow-primary/10" : ""}`}>
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">{t.name}</div>
                {isCurrent && <Badge className="gradient-primary text-white border-0">Current</Badge>}
              </div>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-3xl font-bold">₹{(t.priceMonthly / 100).toFixed(0)}</span>
                <span className="text-muted-foreground text-sm">/month</span>
              </div>
              <Button
                className={`w-full mt-5 ${!isCurrent && !isFree ? "gradient-primary text-white border-0" : ""}`}
                variant={isCurrent || isFree ? "outline" : "default"}
                disabled={isCurrent || isLoading}
                onClick={() => !isCurrent && !isFree && handleUpgrade(t.id, t.name)}
              >
                {isCurrent ? "Active" : isFree ? "Free" : isLoading && pendingOrderId ? "Processing..." : "Upgrade via UPI"}
              </Button>
              <ul className="mt-5 space-y-2.5">
                {(t.features ?? []).map((f: string) => (
                  <li key={f} className="flex gap-2 text-sm">
                    <Check className="h-4 w-4 text-success mt-0.5 shrink-0" />{f}
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </div>
  );
}