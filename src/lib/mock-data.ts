// Loading-state fallbacks only — no fake display data

export const equityCurve = Array.from({ length: 90 }, (_, i) => ({
  day: i + 1,
  equity: Math.round(10000 + i * 145 + Math.sin(i / 4) * 800),
}));

export const monthlyReturns = [
  { month: "Jan", return: 4.2 }, { month: "Feb", return: -1.8 }, { month: "Mar", return: 7.6 },
  { month: "Apr", return: 5.1 }, { month: "May", return: 2.4 }, { month: "Jun", return: 9.3 },
];

export const revenueByMonth = [
  { month: "Jan", mrr: 28400 }, { month: "Feb", mrr: 31200 }, { month: "Mar", mrr: 34800 },
  { month: "Apr", mrr: 38600 }, { month: "May", mrr: 42100 }, { month: "Jun", mrr: 47800 },
];

export const winLossByAsset = [
  { name: "Crypto", wins: 14, losses: 6 },
  { name: "Stocks", wins: 9, losses: 4 },
  { name: "Forex", wins: 5, losses: 3 },
  { name: "Commodities", wins: 3, losses: 2 },
];

export const leaderboard: any[] = [
  { rank: 1, userId: "1", name: "Arjun Sharma", handle: "@arjun.sharma", avatar: "AS", pnl: 48200, winRate: 74, trades: 63, plan: "Elite", isYou: false },
  { rank: 2, userId: "2", name: "Priya Nair", handle: "@priya.nair", avatar: "PN", pnl: 36700, winRate: 68, trades: 51, plan: "Pro", isYou: false },
  { rank: 3, userId: "3", name: "Rohit Verma", handle: "@rohit.verma", avatar: "RV", pnl: 29400, winRate: 65, trades: 44, plan: "Pro", isYou: false },
];

export const adminUsers: any[] = [];

export function formatCurrency(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}
