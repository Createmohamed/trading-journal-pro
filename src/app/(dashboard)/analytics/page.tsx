import { getCurrentUser } from "@/lib/auth";
import { getTrades } from "@/lib/trades";
import { buildAnalytics } from "@/lib/analytics";
import { PageHeader } from "@/components/page-header";
import { ExportButtons } from "@/components/export-buttons";
import { PeriodStatsTabs } from "@/components/dashboard/period-stats";
import {
  EquityCurveChart,
  WinRateTrendChart,
  SessionPerformanceChart,
  MonthlyPerformanceChart,
  RiskRewardChart,
  DisciplineTrendChart,
  EmotionalControlTrendChart,
  TradingFrequencyChart,
} from "@/components/charts";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const user = await getCurrentUser();
  const trades = await getTrades(user!.id);
  const analytics = buildAnalytics(trades);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Deep dive into your trading performance metrics."
      >
        <ExportButtons />
      </PageHeader>

      <PeriodStatsTabs analytics={analytics} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <EquityCurveChart data={analytics.equityCurve} />
        <WinRateTrendChart data={analytics.winRateTrend} />
        <SessionPerformanceChart data={analytics.sessionPerformance} />
        <MonthlyPerformanceChart data={analytics.monthlyPerformance} />
        <RiskRewardChart data={analytics.riskRewardStats} />
        <TradingFrequencyChart data={analytics.tradingFrequency} />
        <DisciplineTrendChart data={analytics.disciplineTrend} />
        <EmotionalControlTrendChart data={analytics.emotionalControlTrend} />
      </div>
    </div>
  );
}
