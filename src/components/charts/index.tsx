"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard, EmptyChart } from "@/components/charts/chart-card";
import type {
  EquityPoint,
  TrendPoint,
  SessionPoint,
  MonthlyPoint,
  RiskRewardPoint,
  FrequencyPoint,
} from "@/types";

const PRIMARY = "hsl(221 83% 53%)";
const SUCCESS = "hsl(142 71% 45%)";
const DESTRUCTIVE = "hsl(0 72% 51%)";
const WARNING = "hsl(38 92% 50%)";
const MUTED = "hsl(215 16% 60%)";

const axisProps = {
  stroke: MUTED,
  fontSize: 11,
  tickLine: false,
  axisLine: false,
} as const;

const tooltipStyle = {
  backgroundColor: "hsl(222 44% 10%)",
  border: "1px solid hsl(217 33% 20%)",
  borderRadius: 12,
  color: "#fff",
  fontSize: 12,
};

export function EquityCurveChart({ data }: { data: EquityPoint[] }) {
  return (
    <ChartCard
      title="Equity Curve"
      description="Cumulative profit/loss over time"
    >
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
            <defs>
              <linearGradient id="equity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={PRIMARY} stopOpacity={0.4} />
                <stop offset="95%" stopColor={PRIMARY} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" vertical={false} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area
              type="monotone"
              dataKey="equity"
              stroke={PRIMARY}
              strokeWidth={2}
              fill="url(#equity)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function WinRateTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ChartCard title="Win Rate Trend" description="Monthly win rate (%)">
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" vertical={false} />
            <XAxis dataKey="label" {...axisProps} />
            <YAxis domain={[0, 100]} {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line
              type="monotone"
              dataKey="value"
              name="Win Rate"
              stroke={SUCCESS}
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function SessionPerformanceChart({ data }: { data: SessionPoint[] }) {
  return (
    <ChartCard
      title="Session Performance"
      description="Net profit by trading session"
    >
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" vertical={false} />
            <XAxis dataKey="session" {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "transparent" }} />
            <Bar dataKey="netProfit" name="Net Profit" radius={[6, 6, 0, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.netProfit >= 0 ? SUCCESS : DESTRUCTIVE}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function MonthlyPerformanceChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <ChartCard
      title="Monthly Performance"
      description="Net profit per month"
    >
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" vertical={false} />
            <XAxis dataKey="month" {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "transparent" }} />
            <Bar dataKey="netProfit" name="Net Profit" radius={[6, 6, 0, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.netProfit >= 0 ? PRIMARY : DESTRUCTIVE}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function RiskRewardChart({ data }: { data: RiskRewardPoint[] }) {
  const hasData = data.some((d) => d.count > 0);
  return (
    <ChartCard
      title="Risk Reward Statistics"
      description="Distribution of risk:reward ratios"
    >
      {!hasData ? (
        <EmptyChart />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" vertical={false} />
            <XAxis dataKey="range" {...axisProps} />
            <YAxis allowDecimals={false} {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "transparent" }} />
            <Bar
              dataKey="count"
              name="Trades"
              fill={WARNING}
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function DisciplineTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ChartCard
      title="Discipline Trend"
      description="Average discipline rating (0-10)"
    >
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" vertical={false} />
            <XAxis dataKey="label" {...axisProps} />
            <YAxis domain={[0, 10]} {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line
              type="monotone"
              dataKey="value"
              name="Discipline"
              stroke={PRIMARY}
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function EmotionalControlTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ChartCard
      title="Emotional Control Trend"
      description="Average emotional control rating (0-10)"
    >
      {data.length === 0 ? (
        <EmptyChart />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" vertical={false} />
            <XAxis dataKey="label" {...axisProps} />
            <YAxis domain={[0, 10]} {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line
              type="monotone"
              dataKey="value"
              name="Emotional Control"
              stroke={WARNING}
              strokeWidth={2}
              dot={{ r: 3 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function TradingFrequencyChart({ data }: { data: FrequencyPoint[] }) {
  const hasData = data.some((d) => d.trades > 0);
  return (
    <ChartCard
      title="Trading Frequency Analysis"
      description="Number of trades by day of week"
    >
      {!hasData ? (
        <EmptyChart />
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(217 33% 20%)" vertical={false} />
            <XAxis dataKey="day" {...axisProps} />
            <YAxis allowDecimals={false} {...axisProps} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "transparent" }} />
            <Bar
              dataKey="trades"
              name="Trades"
              fill={PRIMARY}
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
