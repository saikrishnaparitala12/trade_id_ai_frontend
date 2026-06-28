import type {
  AdminUser,
  ApiPlan,
  ApiSubscription,
  ApiUser,
  LeaderboardUser,
  Signal,
  Trade,
} from "./types";

type RawSignal = Omit<Signal, "direction" | "status" | "category" | "publishedAt" | "publishedAtRaw" | "entry" | "target" | "stop" | "pnl" | "showInHistory"> & {
  direction: "LONG" | "SHORT";
  status: "ACTIVE" | "FILLED" | "CLOSED" | "STOPPED";
  category: "CRYPTO" | "STOCKS" | "FOREX" | "COMMODITIES";
  publishedAt: string;
  entry: number | string;
  target: number | string;
  stop: number | string;
  pnl?: number | string | null;
  showInHistory?: boolean;
};

type RawTrade = Omit<Trade, "direction" | "entry" | "exit" | "size" | "pnl" | "pnlPct" | "date"> & {
  direction: "LONG" | "SHORT";
  entry: number | string;
  exit?: number | string | null;
  size: number | string;
  pnl?: number | string | null;
  pnlPct?: number | string | null;
  date: string;
};

export function mapSignal(raw: RawSignal): Signal {
  return {
    ...raw,
    direction: raw.direction.toLowerCase() as Signal["direction"],
    status: raw.status.toLowerCase() as Signal["status"],
    category: raw.category.toLowerCase() as Signal["category"],
    entry: Number(raw.entry),
    target: Number(raw.target),
    stop: Number(raw.stop),
    pnl: raw.pnl === null || raw.pnl === undefined ? undefined : Number(raw.pnl),
    publishedAt: relativeTime(raw.publishedAt),
    publishedAtRaw: raw.publishedAt,
    showInHistory: raw.showInHistory ?? false,
  };
}

export function mapTrade(raw: RawTrade): Trade {
  return {
    ...raw,
    date: raw.date.slice(0, 10),
    direction: raw.direction.toLowerCase() as Trade["direction"],
    entry: Number(raw.entry),
    exit: raw.exit === null || raw.exit === undefined ? null : Number(raw.exit),
    size: Number(raw.size),
    pnl: raw.pnl === null || raw.pnl === undefined ? null : Number(raw.pnl),
    pnlPct: raw.pnlPct === null || raw.pnlPct === undefined ? null : Number(raw.pnlPct),
    tags: raw.tags ?? [],
  };
}

export function mapPlan(raw: ApiPlan): ApiPlan {
  return { ...raw, priceMonthly: Number(raw.priceMonthly), priceYearly: Number(raw.priceYearly) };
}

export function mapSubscription(raw: ApiSubscription | null): ApiSubscription | null {
  return raw ? { ...raw, plan: mapPlan(raw.plan) } : null;
}

export function mapUser(raw: ApiUser): ApiUser {
  return {
    ...raw,
    subscription: raw.subscription ? mapSubscription(raw.subscription) : raw.subscription,
  };
}

export function mapLeaderboardUser(raw: Omit<LeaderboardUser, "avatar">): LeaderboardUser {
  return {
    ...raw,
    pnl: Number(raw.pnl),
    winRate: Number(raw.winRate),
    avatar: initials(raw.name),
  };
}

export function mapAdminUser(raw: ApiUser): AdminUser {
  const plan = raw.subscription?.plan;
  const status = raw.isActive ? raw.subscription?.status ?? "TRIAL" : "CANCELED";
  return {
    id: raw.id,
    name: raw.fullName,
    email: raw.email,
    plan: plan?.name ?? "Starter",
    status: status.toLowerCase(),
    joined: raw.createdAt.slice(0, 10),
    revenue: plan ? Math.round(Number(plan.priceMonthly) / 100) : 0,
    role: raw.role,
    isActive: raw.isActive,
  };
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "TI";
}

export function relativeTime(value: string) {
  const ts = new Date(value).getTime();
  const diff = Math.max(0, Date.now() - ts);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function formatDate(value?: string | null) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export function formatCurrency(n: number, maximumFractionDigits = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits,
  }).format(n);
}
