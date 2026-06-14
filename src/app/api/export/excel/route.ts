import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { getCurrentUser } from "@/lib/auth";
import { getTrades } from "@/lib/trades";
import { buildAnalytics } from "@/lib/analytics";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const trades = await getTrades(user.id);
  const analytics = buildAnalytics(trades);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Professional Trading Journal Pro";
  workbook.created = new Date();

  // Trades sheet
  const tradesSheet = workbook.addWorksheet("Trades");
  tradesSheet.columns = [
    { header: "Date", key: "date", width: 14 },
    { header: "Day", key: "day", width: 12 },
    { header: "Pair", key: "pair", width: 12 },
    { header: "Lot Size", key: "lotSize", width: 10 },
    { header: "Direction", key: "tradeDirection", width: 10 },
    { header: "Session", key: "session", width: 16 },
    { header: "Setup", key: "setupType", width: 18 },
    { header: "Bias", key: "bias", width: 10 },
    { header: "Target Pips", key: "targetPips", width: 12 },
    { header: "Stop Loss Pips", key: "stopLossPips", width: 14 },
    { header: "R:R", key: "riskRewardRatio", width: 8 },
    { header: "Result", key: "result", width: 10 },
    { header: "Profit/Loss", key: "profitLoss", width: 14 },
    { header: "Discipline", key: "discipline", width: 10 },
    { header: "Emotional Control", key: "emotional", width: 16 },
  ];

  for (const t of trades) {
    tradesSheet.addRow({
      date: new Date(t.date).toLocaleDateString("en-US"),
      day: t.day,
      pair: t.pair,
      lotSize: t.lotSize,
      tradeDirection: t.tradeDirection,
      session: t.session,
      setupType: t.setupType ?? "",
      bias: t.bias ?? "",
      targetPips: t.targetPips ?? "",
      stopLossPips: t.stopLossPips ?? "",
      riskRewardRatio: t.riskRewardRatio ?? "",
      result: t.result,
      profitLoss: t.profitLoss,
      discipline: t.ratings?.disciplineRating ?? "",
      emotional: t.ratings?.emotionalControlRating ?? "",
    });
  }

  tradesSheet.getRow(1).font = { bold: true };
  tradesSheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1E3A8A" },
  };
  tradesSheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };

  // Analytics sheet
  const analyticsSheet = workbook.addWorksheet("Analytics");
  analyticsSheet.columns = [
    { header: "Metric", key: "metric", width: 24 },
    { header: "This Week", key: "weekly", width: 16 },
    { header: "This Month", key: "monthly", width: 16 },
    { header: "This Year", key: "yearly", width: 16 },
    { header: "All Time", key: "allTime", width: 16 },
  ];

  const metrics: { label: string; key: keyof typeof analytics.weekly }[] = [
    { label: "Total Trades", key: "totalTrades" },
    { label: "Winning Trades", key: "winningTrades" },
    { label: "Losing Trades", key: "losingTrades" },
    { label: "Break Even Trades", key: "breakEvenTrades" },
    { label: "Win Rate (%)", key: "winRate" },
    { label: "Success Ratio (%)", key: "successRatio" },
    { label: "Profit Factor", key: "profitFactor" },
    { label: "Average R:R", key: "averageRiskReward" },
    { label: "Best Session", key: "bestSession" },
    { label: "Best Trade", key: "bestTrade" },
    { label: "Worst Trade", key: "worstTrade" },
    { label: "Net Profit", key: "netProfit" },
  ];

  for (const m of metrics) {
    analyticsSheet.addRow({
      metric: m.label,
      weekly: analytics.weekly[m.key],
      monthly: analytics.monthly[m.key],
      yearly: analytics.yearly[m.key],
      allTime: analytics.allTime[m.key],
    });
  }

  analyticsSheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  analyticsSheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF1E3A8A" },
  };

  const buffer = await workbook.xlsx.writeBuffer();
  const filename = `trading-journal-${new Date().toISOString().split("T")[0]}.xlsx`;

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
