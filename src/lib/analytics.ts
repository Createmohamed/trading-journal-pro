import {
  startOfWeek,
  startOfMonth,
  startOfYear,
  format,
  parseISO,
} from "date-fns";
import type {
  FullTrade,
  PeriodStats,
  AnalyticsSummary,
  EquityPoint,
  TrendPoint,
  SessionPoint,
  MonthlyPoint,
  RiskRewardPoint,
  FrequencyPoint,
} from "@/types";

const EMPTY_STATS = (label: string): PeriodStats => ({
  label,
  totalTrades: 0,
  winningTrades: 0,
  losingTrades: 0,
  breakEvenTrades: 0,
  winRate: 0,
  successRatio: 0,
  profitFactor: 0,
  averageRiskReward: 0,
  bestSession: "—",
  bestTrade: 0,
  worstTrade: 0,
  netProfit: 0,
});

export function computePeriodStats(
  trades: FullTrade[],
  label: string,
): PeriodStats {
  if (trades.length === 0) return EMPTY_STATS(label);

  const winningTrades = trades.filter((t) => t.result === "WIN");
  const losingTrades = trades.filter((t) => t.result === "LOSS");
  const breakEvenTrades = trades.filter((t) => t.result === "BREAKEVEN");

  const grossProfit = winningTrades.reduce((s, t) => s + t.profitLoss, 0);
  const grossLoss = Math.abs(
    losingTrades.reduce((s, t) => s + t.profitLoss, 0),
  );

  const decisiveTrades = winningTrades.length + losingTrades.length;
  const winRate =
    decisiveTrades > 0 ? (winningTrades.length / decisiveTrades) * 100 : 0;
  const successRatio =
    trades.length > 0 ? (winningTrades.length / trades.length) * 100 : 0;
  const profitFactor =
    grossLoss > 0
      ? grossProfit / grossLoss
      : grossProfit > 0
        ? grossProfit
        : 0;

  const rrValues = trades
    .map((t) => t.riskRewardRatio)
    .filter((v): v is number => typeof v === "number" && v > 0);
  const averageRiskReward =
    rrValues.length > 0
      ? rrValues.reduce((s, v) => s + v, 0) / rrValues.length
      : 0;

  const pnls = trades.map((t) => t.profitLoss);
  const bestTrade = Math.max(...pnls);
  const worstTrade = Math.min(...pnls);
  const netProfit = pnls.reduce((s, v) => s + v, 0);

  // best session by net profit
  const sessionMap = new Map<string, number>();
  for (const t of trades) {
    sessionMap.set(t.session, (sessionMap.get(t.session) ?? 0) + t.profitLoss);
  }
  let bestSession = "—";
  let bestSessionPnl = -Infinity;
  for (const [session, pnl] of sessionMap.entries()) {
    if (pnl > bestSessionPnl) {
      bestSessionPnl = pnl;
      bestSession = session;
    }
  }

  return {
    label,
    totalTrades: trades.length,
    winningTrades: winningTrades.length,
    losingTrades: losingTrades.length,
    breakEvenTrades: breakEvenTrades.length,
    winRate: round(winRate),
    successRatio: round(successRatio),
    profitFactor: round(profitFactor),
    averageRiskReward: round(averageRiskReward),
    bestSession,
    bestTrade: round(bestTrade),
    worstTrade: round(worstTrade),
    netProfit: round(netProfit),
  };
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

function inPeriod(trades: FullTrade[], from: Date): FullTrade[] {
  return trades.filter((t) => new Date(t.date) >= from);
}

export function buildEquityCurve(trades: FullTrade[]): EquityPoint[] {
  const sorted = [...trades].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  let equity = 0;
  return sorted.map((t) => {
    equity += t.profitLoss;
    return {
      date: format(new Date(t.date), "MMM d"),
      equity: round(equity),
      pnl: round(t.profitLoss),
    };
  });
}

export function buildWinRateTrend(trades: FullTrade[]): TrendPoint[] {
  const byMonth = groupByMonth(trades);
  return Object.entries(byMonth).map(([month, list]) => {
    const decisive = list.filter((t) => t.result !== "BREAKEVEN");
    const wins = decisive.filter((t) => t.result === "WIN").length;
    return {
      label: month,
      value: decisive.length > 0 ? round((wins / decisive.length) * 100) : 0,
    };
  });
}

export function buildSessionPerformance(trades: FullTrade[]): SessionPoint[] {
  const map = new Map<string, FullTrade[]>();
  for (const t of trades) {
    if (!map.has(t.session)) map.set(t.session, []);
    map.get(t.session)!.push(t);
  }
  return Array.from(map.entries()).map(([session, list]) => {
    const decisive = list.filter((t) => t.result !== "BREAKEVEN");
    const wins = decisive.filter((t) => t.result === "WIN").length;
    return {
      session,
      trades: list.length,
      winRate: decisive.length > 0 ? round((wins / decisive.length) * 100) : 0,
      netProfit: round(list.reduce((s, t) => s + t.profitLoss, 0)),
    };
  });
}

export function buildMonthlyPerformance(trades: FullTrade[]): MonthlyPoint[] {
  const byMonth = groupByMonth(trades);
  return Object.entries(byMonth).map(([month, list]) => {
    const decisive = list.filter((t) => t.result !== "BREAKEVEN");
    const wins = decisive.filter((t) => t.result === "WIN").length;
    return {
      month,
      netProfit: round(list.reduce((s, t) => s + t.profitLoss, 0)),
      trades: list.length,
      winRate: decisive.length > 0 ? round((wins / decisive.length) * 100) : 0,
    };
  });
}

export function buildRiskRewardStats(trades: FullTrade[]): RiskRewardPoint[] {
  const buckets: Record<string, number> = {
    "< 1:1": 0,
    "1:1 - 2:1": 0,
    "2:1 - 3:1": 0,
    "3:1 - 4:1": 0,
    "4:1+": 0,
  };
  for (const t of trades) {
    const rr = t.riskRewardRatio;
    if (typeof rr !== "number" || rr <= 0) continue;
    if (rr < 1) buckets["< 1:1"] += 1;
    else if (rr < 2) buckets["1:1 - 2:1"] += 1;
    else if (rr < 3) buckets["2:1 - 3:1"] += 1;
    else if (rr < 4) buckets["3:1 - 4:1"] += 1;
    else buckets["4:1+"] += 1;
  }
  return Object.entries(buckets).map(([range, count]) => ({ range, count }));
}

export function buildRatingTrend(
  trades: FullTrade[],
  field: "discipline" | "emotional",
): TrendPoint[] {
  const byMonth = groupByMonth(trades);
  return Object.entries(byMonth).map(([month, list]) => {
    const values = list
      .map((t) =>
        field === "discipline"
          ? t.ratings?.disciplineRating
          : t.ratings?.emotionalControlRating,
      )
      .filter((v): v is number => typeof v === "number");
    return {
      label: month,
      value:
        values.length > 0
          ? round(values.reduce((s, v) => s + v, 0) / values.length)
          : 0,
    };
  });
}

export function buildTradingFrequency(trades: FullTrade[]): FrequencyPoint[] {
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const counts: Record<string, number> = Object.fromEntries(
    days.map((d) => [d, 0]),
  );
  for (const t of trades) {
    const day =
      t.day && days.includes(t.day)
        ? t.day
        : new Date(t.date).toLocaleDateString("en-US", { weekday: "long" });
    counts[day] = (counts[day] ?? 0) + 1;
  }
  return days.map((day) => ({ day, trades: counts[day] }));
}

function groupByMonth(trades: FullTrade[]): Record<string, FullTrade[]> {
  const sorted = [...trades].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );
  const groups: Record<string, FullTrade[]> = {};
  for (const t of sorted) {
    const key = format(new Date(t.date), "MMM yyyy");
    if (!groups[key]) groups[key] = [];
    groups[key].push(t);
  }
  return groups;
}

export function buildAnalytics(trades: FullTrade[]): AnalyticsSummary {
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const monthStart = startOfMonth(now);
  const yearStart = startOfYear(now);

  return {
    weekly: computePeriodStats(inPeriod(trades, weekStart), "This Week"),
    monthly: computePeriodStats(inPeriod(trades, monthStart), "This Month"),
    yearly: computePeriodStats(inPeriod(trades, yearStart), "This Year"),
    allTime: computePeriodStats(trades, "All Time"),
    equityCurve: buildEquityCurve(trades),
    winRateTrend: buildWinRateTrend(trades),
    sessionPerformance: buildSessionPerformance(trades),
    monthlyPerformance: buildMonthlyPerformance(trades),
    riskRewardStats: buildRiskRewardStats(trades),
    disciplineTrend: buildRatingTrend(trades, "discipline"),
    emotionalControlTrend: buildRatingTrend(trades, "emotional"),
    tradingFrequency: buildTradingFrequency(trades),
  };
}

export { parseISO };
