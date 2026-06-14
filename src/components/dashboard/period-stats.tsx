"use client";

import {
  Activity,
  Award,
  Percent,
  Scale,
  Target,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatCard } from "@/components/dashboard/stat-card";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/utils";
import type { AnalyticsSummary, PeriodStats } from "@/types";

function StatGrid({ stats }: { stats: PeriodStats }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Trades"
        value={formatNumber(stats.totalTrades, 0)}
        icon={Activity}
        index={0}
      />
      <StatCard
        label="Win Rate"
        value={formatPercent(stats.winRate)}
        hint={`${stats.winningTrades}W / ${stats.losingTrades}L / ${stats.breakEvenTrades}BE`}
        icon={Percent}
        tone="success"
        index={1}
      />
      <StatCard
        label="Net Profit"
        value={formatCurrency(stats.netProfit)}
        icon={stats.netProfit >= 0 ? TrendingUp : TrendingDown}
        tone={stats.netProfit >= 0 ? "success" : "destructive"}
        index={2}
      />
      <StatCard
        label="Profit Factor"
        value={formatNumber(stats.profitFactor)}
        icon={Scale}
        tone="warning"
        index={3}
      />
      <StatCard
        label="Success Ratio"
        value={formatPercent(stats.successRatio)}
        icon={Target}
        index={4}
      />
      <StatCard
        label="Avg Risk:Reward"
        value={`${formatNumber(stats.averageRiskReward)}:1`}
        icon={Scale}
        index={5}
      />
      <StatCard
        label="Best Trade"
        value={formatCurrency(stats.bestTrade)}
        hint={`Best session: ${stats.bestSession}`}
        icon={Trophy}
        tone="success"
        index={6}
      />
      <StatCard
        label="Worst Trade"
        value={formatCurrency(stats.worstTrade)}
        icon={Award}
        tone="destructive"
        index={7}
      />
    </div>
  );
}

export function PeriodStatsTabs({ analytics }: { analytics: AnalyticsSummary }) {
  return (
    <Tabs defaultValue="weekly" className="space-y-4">
      <TabsList>
        <TabsTrigger value="weekly">Weekly</TabsTrigger>
        <TabsTrigger value="monthly">Monthly</TabsTrigger>
        <TabsTrigger value="yearly">Yearly</TabsTrigger>
        <TabsTrigger value="allTime">All Time</TabsTrigger>
      </TabsList>
      <TabsContent value="weekly">
        <StatGrid stats={analytics.weekly} />
      </TabsContent>
      <TabsContent value="monthly">
        <StatGrid stats={analytics.monthly} />
      </TabsContent>
      <TabsContent value="yearly">
        <StatGrid stats={analytics.yearly} />
      </TabsContent>
      <TabsContent value="allTime">
        <StatGrid stats={analytics.allTime} />
      </TabsContent>
    </Tabs>
  );
}
