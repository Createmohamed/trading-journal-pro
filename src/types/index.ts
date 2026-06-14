import type {
  Trade,
  Psychology,
  Mindset,
  Improvement,
  Ratings,
} from "@prisma/client";

export type FullTrade = Trade & {
  psychology: Psychology | null;
  mindset: Mindset | null;
  improvement: Improvement | null;
  ratings: Ratings | null;
};

export interface PeriodStats {
  label: string;
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakEvenTrades: number;
  winRate: number;
  successRatio: number;
  profitFactor: number;
  averageRiskReward: number;
  bestSession: string;
  bestTrade: number;
  worstTrade: number;
  netProfit: number;
}

export interface AnalyticsSummary {
  weekly: PeriodStats;
  monthly: PeriodStats;
  yearly: PeriodStats;
  allTime: PeriodStats;
  equityCurve: EquityPoint[];
  winRateTrend: TrendPoint[];
  sessionPerformance: SessionPoint[];
  monthlyPerformance: MonthlyPoint[];
  riskRewardStats: RiskRewardPoint[];
  disciplineTrend: TrendPoint[];
  emotionalControlTrend: TrendPoint[];
  tradingFrequency: FrequencyPoint[];
}

export interface EquityPoint {
  date: string;
  equity: number;
  pnl: number;
}

export interface TrendPoint {
  label: string;
  value: number;
}

export interface SessionPoint {
  session: string;
  trades: number;
  winRate: number;
  netProfit: number;
}

export interface MonthlyPoint {
  month: string;
  netProfit: number;
  trades: number;
  winRate: number;
}

export interface RiskRewardPoint {
  range: string;
  count: number;
}

export interface FrequencyPoint {
  day: string;
  trades: number;
}

export interface TradeFilters {
  search?: string;
  pair?: string;
  session?: string;
  result?: string;
  dateFrom?: string;
  dateTo?: string;
  minRr?: string;
  maxRr?: string;
}
