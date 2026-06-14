import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTrades } from "@/lib/trades";
import { tradeSchema } from "@/lib/validations";
import { buildTradeCreateData } from "@/lib/trade-mapper";
import { z } from "zod";
import type { FullTrade } from "@/types";

const restoreSchema = z.object({
  version: z.string().optional(),
  trades: z.array(tradeSchema),
  mode: z.enum(["merge", "replace"]).optional().default("merge"),
});

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const trades = await getTrades(user.id);

  const backup = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    user: { name: user.name, email: user.email },
    count: trades.length,
    trades: trades.map(serializeTrade),
  };

  const filename = `trading-journal-backup-${new Date().toISOString().split("T")[0]}.json`;

  return new NextResponse(JSON.stringify(backup, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = restoreSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid backup file", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const { trades, mode } = parsed.data;

    if (mode === "replace") {
      await prisma.trade.deleteMany({ where: { userId: user.id } });
    }

    let restored = 0;
    for (const trade of trades) {
      await prisma.trade.create({
        data: buildTradeCreateData(user.id, trade),
      });
      restored += 1;
    }

    return NextResponse.json({ success: true, restored });
  } catch (error) {
    console.error("[BACKUP_RESTORE]", error);
    return NextResponse.json(
      { error: "Failed to restore backup" },
      { status: 500 },
    );
  }
}

function serializeTrade(t: FullTrade) {
  return {
    date: new Date(t.date).toISOString(),
    day: t.day,
    pair: t.pair,
    lotSize: t.lotSize,
    tradeDirection: t.tradeDirection,
    session: t.session,
    marketStructure: t.marketStructure ?? undefined,
    bias: t.bias ?? undefined,
    biasReason: t.biasReason ?? undefined,
    setupType: t.setupType ?? undefined,
    openTradeTime: t.openTradeTime ?? undefined,
    closeTradeTime: t.closeTradeTime ?? undefined,
    holdTime: t.holdTime ?? undefined,
    targetPips: t.targetPips ?? undefined,
    stopLossPips: t.stopLossPips ?? undefined,
    riskRewardRatio: t.riskRewardRatio ?? undefined,
    result: t.result,
    profitLoss: t.profitLoss,
    psychology: t.psychology
      ? {
          mistakesMadeToday: t.psychology.mistakesMadeToday ?? undefined,
          biggestMistake: t.psychology.biggestMistake ?? undefined,
          lessonsLearnedToday: t.psychology.lessonsLearnedToday ?? undefined,
          workedWell: t.psychology.workedWell ?? undefined,
          didntWork: t.psychology.didntWork ?? undefined,
        }
      : undefined,
    mindset: t.mindset
      ? {
          moodBeforeTrading: t.mindset.moodBeforeTrading ?? undefined,
          thinkingBeforeTrade: t.mindset.thinkingBeforeTrade ?? undefined,
          thinkingDuringTrade: t.mindset.thinkingDuringTrade ?? undefined,
          thinkingAfterTrade: t.mindset.thinkingAfterTrade ?? undefined,
          followedPlan: t.mindset.followedPlan,
          planExplanation: t.mindset.planExplanation ?? undefined,
        }
      : undefined,
    improvement: t.improvement
      ? {
          improveTomorrow: t.improvement.improveTomorrow ?? undefined,
          rulesNextSession: t.improvement.rulesNextSession ?? undefined,
          focusArea: t.improvement.focusArea ?? undefined,
        }
      : undefined,
    ratings: t.ratings
      ? {
          disciplineRating: t.ratings.disciplineRating,
          emotionalControlRating: t.ratings.emotionalControlRating,
        }
      : undefined,
  };
}
