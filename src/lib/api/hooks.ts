import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  apiData,
  apiRequest,
  clearAuthSession,
  getRefreshToken,
  getStoredUser,
  hasAccessToken,
  isBrowser,
  setAuthSession,
  updateStoredUser,
} from "./client";
import {
  formatCurrency,
  mapAdminUser,
  mapLeaderboardUser,
  mapPlan,
  mapSignal,
  mapSubscription,
  mapTrade,
  mapUser,
} from "./mappers";
import type {
  AdminKpis,
  AdminUser,
  ApiPlan,
  ApiSubscription,
  ApiUser,
  AuthResponse,
  EquityPoint,
  LeaderboardUser,
  MonthlyReturn,
  NotificationPrefs,
  Overview,
  ReferralSummary,
  ReferredUser,
  RevenuePoint,
  Signal,
  SignalCategory,
  SignalDirection,
  SignalStatus,
  SignalWithScore,
  SubscriptionStatus,
  Trade,
  WatchlistItem,
  WinLossAsset,
} from "./types";

type RawSignal = Parameters<typeof mapSignal>[0];
type RawTrade = Parameters<typeof mapTrade>[0];
type RawLeaderboardUser = Parameters<typeof mapLeaderboardUser>[0];

export const queryKeys = {
  me: ["me"] as const,
  signals: (params?: unknown) => ["signals", params] as const,
  signal: (id: string) => ["signal", id] as const,
  trades: ["trades"] as const,
  overview: ["analytics", "overview"] as const,
  equity: ["analytics", "equity"] as const,
  monthly: ["analytics", "monthly"] as const,
  winLoss: ["analytics", "win-loss"] as const,
  watchlist: ["watchlist"] as const,
  leaderboard: ["leaderboard"] as const,
  referrals: ["referrals"] as const,
  plans: ["plans"] as const,
  subscription: ["subscription"] as const,
  adminKpis: ["admin", "kpis"] as const,
  adminRevenue: ["admin", "revenue"] as const,
  adminUsers: (search?: string) => ["admin", "users", search ?? ""] as const,
  adminSubscriptions: ["admin", "subscriptions"] as const,
  adminSignals: ["admin", "signals"] as const,
  signalHistory: ["signals", "history"] as const,
  calculator: (input: unknown) => ["calculator", input] as const,
};

export function useAuthUser() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      const user = await apiData<ApiUser>("/users/me");
      if (!user) throw new Error("User data not found");
      const mapped = mapUser(user);
      updateStoredUser(mapped);
      return mapped;
    },
    enabled: isBrowser() && hasAccessToken(),
    initialData: getStoredUser() ?? undefined,
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; password: string }) =>
      apiData<AuthResponse | { requiresTwoFA: true; message: string }>("/auth/login", { method: "POST", auth: false, body }),
    onSuccess: (result) => {
      if ((result as any).requiresTwoFA) return; // handled in login page
      const auth = result as AuthResponse;
      setAuthSession({ ...auth, user: mapUser(auth.user) });
      queryClient.setQueryData(queryKeys.me, mapUser(auth.user));
    },
  });
}

export function useSignup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { fullName: string; email: string; password: string; referralCode?: string }) =>
      apiData<AuthResponse>("/auth/signup", { method: "POST", auth: false, body }),
    onSuccess: (auth) => {
      setAuthSession({ ...auth, user: mapUser(auth.user) });
      queryClient.setQueryData(queryKeys.me, mapUser(auth.user));
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const refreshToken = getRefreshToken();
      if (refreshToken && hasAccessToken()) {
        await apiData("/auth/logout", { method: "POST", body: { refreshToken } });
      }
    },
    onSettled: () => {
      clearAuthSession();
      queryClient.clear();
    },
  });
}

export function useSignals(params: {
  category?: SignalCategory;
  status?: SignalStatus;
  direction?: SignalDirection;
  symbol?: string;
  limit?: number;
} = {}) {
  return useQuery({
    queryKey: queryKeys.signals(params),
    queryFn: async () => {
      const data = await apiData<RawSignal[]>("/signals", {
        params: {
          ...params,
          category: params.category?.toUpperCase(),
          status: params.status?.toUpperCase(),
          direction: params.direction?.toUpperCase(),
          limit: params.limit ?? 100,
        },
      });
      return data.map(mapSignal);
    },
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useSignal(id: string) {
  return useQuery({
    queryKey: queryKeys.signal(id),
    queryFn: async () => {
      const raw = await apiData<RawSignal & { score?: any; performance?: any }>(`/signals/${id}`);
      return { ...mapSignal(raw), score: raw.score, performance: raw.performance };
    },
    enabled: isBrowser() && hasAccessToken() && Boolean(id),
  });
}

export function useTrades() {
  return useQuery({
    queryKey: queryKeys.trades,
    queryFn: async () => (await apiData<RawTrade[]>("/trades", { params: { limit: 100 } })).map(mapTrade),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useCreateTrade() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      date: string;
      symbol: string;
      direction: SignalDirection;
      entry: number;
      exit?: number;
      size: number;
      pnl?: number;
      pnlPct?: number;
      notes?: string;
      tags?: string[];
      closed?: boolean;
    }) =>
      apiData<RawTrade>("/trades", {
        method: "POST",
        body: { ...body, direction: body.direction.toUpperCase(), closed: body.closed ?? Boolean(body.exit) },
      }).then(mapTrade),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.trades });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.overview });
    },
  });
}

export function useAnalyticsOverview() {
  return useQuery({
    queryKey: queryKeys.overview,
    queryFn: async () => apiData<Overview>("/analytics/overview"),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useEquityCurve(days = 90) {
  return useQuery({
    queryKey: queryKeys.equity,
    queryFn: async () => apiData<EquityPoint[]>("/analytics/equity-curve", { params: { days } }),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useMonthlyReturns() {
  return useQuery({
    queryKey: queryKeys.monthly,
    queryFn: async () => apiData<MonthlyReturn[]>("/analytics/monthly-returns"),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useWinLossByAsset() {
  return useQuery({
    queryKey: queryKeys.winLoss,
    queryFn: async () => apiData<WinLossAsset[]>("/analytics/win-loss"),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useWatchlist() {
  return useQuery({
    queryKey: queryKeys.watchlist,
    queryFn: async () => apiData<WatchlistItem[]>("/watchlist"),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useLeaderboard() {
  return useQuery({
    queryKey: queryKeys.leaderboard,
    queryFn: async () => (await apiData<RawLeaderboardUser[]>("/leaderboard", { params: { window: 90 } })).map(mapLeaderboardUser),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useReferralDashboard() {
  return useQuery({
    queryKey: queryKeys.referrals,
    queryFn: async () => {
      const [summary, referred] = await Promise.all([
        apiData<ReferralSummary>("/referrals/me"),
        apiData<ReferredUser[]>("/referrals/me/referred"),
      ]);
      return { summary, referred };
    },
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function usePlans() {
  return useQuery({
    queryKey: queryKeys.plans,
    queryFn: async () => (await apiData<ApiPlan[]>("/subscriptions/plans", { auth: false })).map(mapPlan),
  });
}

export function useSubscription() {
  return useQuery({
    queryKey: queryKeys.subscription,
    queryFn: async () => mapSubscription(await apiData<ApiSubscription | null>("/subscriptions/me")),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useCancelSubscription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiData<{ success: boolean }>("/subscriptions/cancel", { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.subscription }),
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { fullName?: string; displayName?: string; timezone?: string; avatarUrl?: string }) =>
      apiData<ApiUser>("/users/me", { method: "PATCH", body }).then(mapUser),
    onSuccess: (user) => {
      updateStoredUser(user);
      queryClient.setQueryData(queryKeys.me, user);
    },
  });
}

export function useUpdateNotifications() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<NotificationPrefs>) =>
      apiData<NotificationPrefs>("/users/me/notifications", { method: "PATCH", body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (body: { currentPassword: string; newPassword: string }) =>
      apiData<void>("/users/me/password", { method: "PATCH", body }),
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => apiData<void>("/users/me", { method: "DELETE" }),
    onSuccess: () => {
      clearAuthSession();
      queryClient.clear();
    },
  });
}

export function usePositionSize(input: { accountBalance: number; riskPercent: number; entry: number; stop: number }) {
  return useQuery({
    queryKey: queryKeys.calculator(input),
    queryFn: async () =>
      apiData<{ size: number; riskAmount: number; riskPerUnit: number; positionValue: number }>("/calculator/position-size", {
        method: "POST",
        body: input,
      }),
    enabled:
      isBrowser() &&
      hasAccessToken() &&
      input.accountBalance > 0 &&
      input.riskPercent > 0 &&
      input.entry > 0 &&
      input.stop > 0,
  });
}

export function useAdminKpis() {
  return useQuery({
    queryKey: queryKeys.adminKpis,
    queryFn: () => apiData<AdminKpis>("/admin/analytics/kpis"),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useAdminRevenue() {
  return useQuery({
    queryKey: queryKeys.adminRevenue,
    queryFn: () => apiData<RevenuePoint[]>("/admin/analytics/revenue"),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useAdminUsers(search = "") {
  return useQuery({
    queryKey: queryKeys.adminUsers(search),
    queryFn: async () => (await apiData<ApiUser[]>("/admin/users", { params: { search, limit: 100 } })).map(mapAdminUser),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useAdminSubscriptions() {
  return useQuery({
    queryKey: queryKeys.adminSubscriptions,
    queryFn: () =>
      apiData<Array<ApiSubscription & { user: { email: string; fullName: string } }>>("/admin/subscriptions"),
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useAdminSignals() {
  return useQuery({
    queryKey: queryKeys.adminSignals,
    queryFn: async () => {
      const raw = await apiData<(RawSignal & { score?: any; performance?: any })[]>("/admin/signals");
      return raw.map((r) => ({ ...mapSignal(r), score: r.score, performance: r.performance })) as SignalWithScore[];
    },
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function useCloseSignal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { id: string; hitTarget: boolean; hitStop: boolean; finalPnlPercent?: number }) =>
      apiData(`/signals/${body.id}/close`, {
        method: "POST",
        body: { hitTarget: body.hitTarget, hitStop: body.hitStop, finalPnlPercent: body.finalPnlPercent },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminSignals });
      queryClient.invalidateQueries({ queryKey: ["signals"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminKpis });
    },
  });
}

export function useEditSignal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { id: string; [key: string]: any }) => {
      const { id, ...rest } = body;
      return apiData(`/signals/${id}`, { method: "PATCH", body: rest });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminSignals });
      queryClient.invalidateQueries({ queryKey: ["signals"] });
    },
  });
}

export function useToggleSignalHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiData(`/signals/${id}/history`, { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.adminSignals });
      queryClient.invalidateQueries({ queryKey: queryKeys.signalHistory });
    },
  });
}

export function useSignalHistory() {
  return useQuery({
    queryKey: queryKeys.signalHistory,
    queryFn: async () => {
      const raw = await apiData<(RawSignal & { score?: any; performance?: any })[]>("/signals/history/all");
      return raw.map((r) => ({ ...mapSignal(r), score: r.score, performance: r.performance }));
    },
    enabled: isBrowser() && hasAccessToken(),
  });
}

export function usePublishSignal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      symbol: string;
      name: string;
      category: SignalCategory;
      direction: SignalDirection;
      confidence: number;
      entry: number;
      target: number;
      stop: number;
      timeframe: string;
      rationale?: string;
      visibleTo?: string;
    }) =>
      apiData<RawSignal>("/signals", {
        method: "POST",
        body: {
          ...body,
          status: "ACTIVE",
          category: body.category.toUpperCase(),
          direction: body.direction.toUpperCase(),
          visibleTo: body.visibleTo ?? "STARTER",
        },
      }).then(mapSignal),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["signals"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminSignals });
      queryClient.invalidateQueries({ queryKey: queryKeys.adminKpis });
      queryClient.invalidateQueries({ queryKey: queryKeys.overview });
    },
  });
}

export function statusLabel(status?: SubscriptionStatus | string | null) {
  if (!status) return "Trial";
  return status.replaceAll("_", " ").toLowerCase().replace(/^\w/, (char) => char.toUpperCase());
}

export function planMonthlyDollars(plan?: ApiPlan | null) {
  return plan ? Number(plan.priceMonthly) / 100 : 0;
}

export { formatCurrency };

// ── Admin Payment Config ─────────────────────────────────────────────────────

export type PaymentConfig = {
  upiId: string;
  upiName: string;
  currency: string;
  cashfreeAppId: string;
  cashfreeEnv: string;
  plans: ApiPlan[];
};

export function useAdminPaymentConfig() {
  return useQuery({
    queryKey: ["admin", "payment-config"] as const,
    queryFn: () => apiData<PaymentConfig>("/payment-config/config", { auth: false }),
    enabled: isBrowser(),
  });
}

export function useUpdatePlanPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { id: string; priceMonthly: number; priceYearly: number; name?: string; features?: string[] }) => {
      const { id, ...rest } = body;
      return apiData(`/payment-config/plans/${id}`, { method: "PATCH", body: rest });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payment-config"] });
      queryClient.invalidateQueries({ queryKey: queryKeys.plans });
    },
  });
}

// ── Payment (Cashfree) ────────────────────────────────────────────────────────

export function useCreatePaymentOrder() {
  return useMutation({
    mutationFn: (planId: string) =>
      apiData<{ orderId: string; paymentSessionId: string; amount: number; currency: string; planName: string; planId: string }>(
        "/payment/create-order",
        { method: "POST", body: { planId } }
      ),
  });
}

export function useVerifyPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: { orderId: string; planId: string }) =>
      apiData<{ success: boolean; message: string; planName: string }>("/payment/verify", { method: "POST", body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.subscription });
      queryClient.invalidateQueries({ queryKey: queryKeys.me });
    },
  });
}

export function useOrderStatus(orderId: string) {
  return useQuery({
    queryKey: ["payment", "order", orderId] as const,
    queryFn: () =>
      apiData<{
        gatewayOrderId: string;
        gatewayStatus: string;
        status: string;
        paidAt: string | null;
        verifiedAt: string | null;
        plan: any;
      }>(`/payment/order/${orderId}`),
    enabled: isBrowser() && hasAccessToken() && Boolean(orderId),
    refetchInterval: (query) => {
      // Poll every 3 seconds until the order is paid or failed
      const data = query.state.data;
      if (data && (data.status === "SUCCESS" || data.status === "FAILED" || data.gatewayStatus === "PAID")) {
        return false;
      }
      return 3000;
    },
  });
}

// ── 2FA ───────────────────────────────────────────────────────────────────────

export function useSetup2FA() {
  return useMutation({
    mutationFn: () =>
      apiData<{ secret: string; qrCode: string; otpauthUrl: string }>("/2fa/setup", { method: "POST" }),
  });
}

export function useEnable2FA() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) =>
      apiData<{ message: string }>("/2fa/enable", { method: "POST", body: { token } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  });
}

export function useDisable2FA() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) =>
      apiData<{ message: string }>("/2fa/disable", { method: "POST", body: { token } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.me }),
  });
}
