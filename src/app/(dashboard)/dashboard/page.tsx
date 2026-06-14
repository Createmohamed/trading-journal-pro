import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getTrades } from "@/lib/trades";
import { buildAnalytics } from "@/lib/analytics";
import { PageHeader } from "@/components/page-header";
import { PeriodStatsTabs } from "@/components/dashboard/period-stats";
import { Button } from "@/components/ui/button";
import {
  EquityCurveChart,
  WinRateTrendChart,
  SessionPerformanceChart,
  TradingFrequencyChart,
} from "@/components/charts";
import { RecentTrades } from "@/components/dashboard/recent-trades";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const trades = await getTrades(user!.id);
  const analytics = buildAnalytics(trades);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user!.name?.split(" ")[0] ?? "Trader"}`}
        description="Here's a snapshot of your trading performance."
      >
        <Button asChild>
          <Link href="/trades/new">
            <PlusCircle className="h-4 w-4" /> New Trade
          </Link>
        </Button>
      </PageHeader>

      <PeriodStatsTabs analytics={analytics} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <EquityCurveChart data={analytics.equityCurve} />
        <WinRateTrendChart data={analytics.winRateTrend} />
        <SessionPerformanceChart data={analytics.sessionPerformance} />
        <TradingFrequencyChart data={analytics.tradingFrequency} />
      </div>

      <RecentTrades trades={trades.slice(0, 5)} />
    </div>
  );
}
