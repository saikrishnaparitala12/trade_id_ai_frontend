export type Role = "USER" | "ADMIN";
export type PlanTier = "STARTER" | "PRO" | "ELITE";
export type SubscriptionStatus = "TRIAL" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "INCOMPLETE";
export type SignalDirection = "long" | "short";
export type SignalStatus = "active" | "filled" | "closed" | "stopped";
export type SignalCategory = "crypto" | "stocks" | "forex" | "commodities";

export type ApiPlan = {
  id: string;
  tier: PlanTier;
  name: string;
  priceMonthly: number;
  priceYearly: number;
  features: string[];
};

export type ApiSubscription = {
  id: string;
  status: SubscriptionStatus;
  currentPeriodStart?: string | null;
  currentPeriodEnd?: string | null;
  cancelAtPeriodEnd: boolean;
  trialEndsAt?: string | null;
  canceledAt?: string | null;
  plan: ApiPlan;
};

export type ApiUser = {
  id: string;
  email: string;
  fullName: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  timezone: string;
  role: Role;
  isActive: boolean;
  twoFAEnabled: boolean;
  referralCode: string;
  createdAt: string;
  updatedAt: string;
  lastLogin?: string | null;
  subscription?: ApiSubscription | null;
  notificationPrefs?: NotificationPrefs | null;
};

export type NotificationPrefs = {
  newSignals: boolean;
  stopLossHit: boolean;
  dailySummary: boolean;
  productUpdates: boolean;
  emailMarketing: boolean;
};

export type AuthResponse = {
  user: ApiUser;
  accessToken: string;
  refreshToken: string;
};

export type Signal = {
  id: string;
  symbol: string;
  name: string;
  direction: SignalDirection;
  confidence: number;
  entry: number;
  target: number;
  stop: number;
  timeframe: string;
  status: SignalStatus;
  pnl?: number;
  publishedAt: string;
  publishedAtRaw: string;
  category: SignalCategory;
  rationale?: string | null;
  chartUrl?: string | null;
  showInHistory?: boolean;
};

export type Trade = {
  id: string;
  date: string;
  symbol: string;
  direction: SignalDirection;
  entry: number;
  exit?: number | null;
  size: number;
  pnl?: number | null;
  pnlPct?: number | null;
  notes?: string | null;
  tags: string[];
  closed: boolean;
};

export type Overview = {
  equity: number;
  totalPnl: number;
  totalTrades: number;
  wins: number;
  losses: number;
  winRate: number;
};

export type EquityPoint = { day: number; equity: number };
export type MonthlyReturn = { month: string; return: number };
export type WinLossAsset = { name: string; wins: number; losses: number };

export type WatchlistItem = {
  id: string;
  symbol: string;
  addedAt: string;
  price: number;
  change: number;
};

export type LeaderboardUser = {
  rank: number;
  userId: string;
  name: string;
  handle: string;
  avatarUrl?: string | null;
  avatar: string;
  pnl: number;
  winRate: number;
  trades: number;
  isYou?: boolean;
};

export type ReferralSummary = {
  referralCode: string;
  link: string;
  lifetimeCents: number;
  pendingCents: number;
};

export type ReferredUser = {
  id: string;
  name: string;
  joined: string;
  status: SubscriptionStatus;
  earnedCents: number;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  plan: string;
  status: string;
  joined: string;
  revenue: number;
  role: Role;
  isActive: boolean;
};

export type AdminKpis = {
  users: number;
  activeSubs: number;
  signals: number;
  trades: number;
};

export type RevenuePoint = { month: string; mrr: number };

export type SignalScore = {
  trend: number;
  momentum: number;
  volume: number;
  structure: number;
  sentiment: number;
  total: number;
  grade: "ELITE" | "STRONG" | "MEDIUM" | "WEAK";
  label: string;
};

export type SignalPerformance = {
  id: string;
  signalId: string;
  hitTarget: boolean;
  hitStop: boolean;
  maxProfit?: number;
  maxDrawdown?: number;
  finalPnlPercent?: number;
  closedAt?: string;
};

export type SignalWithScore = Signal & {
  score?: SignalScore;
  performance?: SignalPerformance | null;
};
