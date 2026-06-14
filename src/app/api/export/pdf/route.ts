import { NextResponse } from "next/server";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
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

  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  doc.setFontSize(18);
  doc.text("Professional Trading Journal Pro", 40, 40);
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(
    `Report for ${user.name ?? user.email} — generated ${new Date().toLocaleDateString("en-US")}`,
    40,
    58,
  );

  const metricRows: [string, keyof typeof analytics.weekly][] = [
    ["Total Trades", "totalTrades"],
    ["Winning Trades", "winningTrades"],
    ["Losing Trades", "losingTrades"],
    ["Break Even Trades", "breakEvenTrades"],
    ["Win Rate (%)", "winRate"],
    ["Profit Factor", "profitFactor"],
    ["Average R:R", "averageRiskReward"],
    ["Net Profit", "netProfit"],
  ];

  // Analytics summary table
  autoTable(doc, {
    startY: 80,
    head: [["Metric", "This Week", "This Month", "This Year", "All Time"]],
    body: metricRows.map(([label, key]) => [
      label,
      String(analytics.weekly[key]),
      String(analytics.monthly[key]),
      String(analytics.yearly[key]),
      String(analytics.allTime[key]),
    ]),
    theme: "grid",
    headStyles: { fillColor: [30, 58, 138] },
    styles: { fontSize: 9 },
  });

  // Trades table
  autoTable(doc, {
    head: [
      [
        "Date",
        "Pair",
        "Dir",
        "Session",
        "Setup",
        "R:R",
        "Result",
        "P/L",
      ],
    ],
    body: trades.map((t) => [
      new Date(t.date).toLocaleDateString("en-US"),
      t.pair,
      t.tradeDirection,
      t.session,
      t.setupType ?? "—",
      t.riskRewardRatio ?? "—",
      t.result,
      t.profitLoss.toFixed(2),
    ]),
    theme: "striped",
    headStyles: { fillColor: [30, 58, 138] },
    styles: { fontSize: 8 },
  });

  const arrayBuffer = doc.output("arraybuffer");
  const filename = `trading-journal-${new Date().toISOString().split("T")[0]}.pdf`;

  return new NextResponse(Buffer.from(arrayBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
