import { PrismaClient, type TradeResult, type TradeDirection } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PAIRS = ["EUR/USD", "GBP/USD", "XAU/USD", "USD/JPY", "GBP/JPY"];
const SESSIONS = ["London", "New York", "Tokyo", "London/NY Overlap"];
const SETUPS = ["Breakout", "Pullback", "Order Block", "Liquidity Sweep", "Reversal"];
const STRUCTURES = ["Bullish Trend", "Bearish Trend", "Ranging", "Breakout"];
const MOODS = ["Calm", "Confident", "Focused", "Anxious"];

function rand<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function main() {
  const email = "demo@tradingjournal.pro";
  const password = await bcrypt.hash("demo1234", 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { name: "Demo Trader", email, password },
  });

  await prisma.trade.deleteMany({ where: { userId: user.id } });

  const today = new Date();

  for (let i = 0; i < 60; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - randInt(0, 120));

    const results: TradeResult[] = ["WIN", "WIN", "WIN", "LOSS", "LOSS", "BREAKEVEN"];
    const result = rand(results);
    const direction: TradeDirection = Math.random() > 0.5 ? "BUY" : "SELL";

    const target = randInt(10, 80);
    const stop = randInt(5, 40);
    const rr = Math.round((target / stop) * 100) / 100;

    let pnl = 0;
    if (result === "WIN") pnl = randInt(50, 600);
    else if (result === "LOSS") pnl = -randInt(40, 300);

    await prisma.trade.create({
      data: {
        userId: user.id,
        date,
        day: date.toLocaleDateString("en-US", { weekday: "long" }),
        pair: rand(PAIRS),
        lotSize: Number((Math.random() * 2 + 0.1).toFixed(2)),
        tradeDirection: direction,
        session: rand(SESSIONS),
        marketStructure: rand(STRUCTURES),
        bias: direction === "BUY" ? "Bullish" : "Bearish",
        biasReason: "Higher timeframe trend aligned with entry.",
        setupType: rand(SETUPS),
        openTradeTime: `${randInt(7, 16)}:${randInt(0, 59).toString().padStart(2, "0")}`,
        closeTradeTime: `${randInt(7, 20)}:${randInt(0, 59).toString().padStart(2, "0")}`,
        holdTime: `${randInt(0, 5)}h ${randInt(0, 59)}m`,
        targetPips: target,
        stopLossPips: stop,
        riskRewardRatio: rr,
        result,
        profitLoss: pnl,
        psychology: {
          create: {
            mistakesMadeToday: result === "LOSS" ? "Entered too early" : "",
            biggestMistake: result === "LOSS" ? "Ignored confirmation" : "",
            lessonsLearnedToday: "Wait for confluence before entry.",
            workedWell: "Patience on entry.",
            didntWork: result === "LOSS" ? "Risk management" : "",
          },
        },
        mindset: {
          create: {
            moodBeforeTrading: rand(MOODS),
            thinkingBeforeTrade: "Plan was clear.",
            thinkingDuringTrade: "Stayed calm.",
            thinkingAfterTrade: result === "WIN" ? "Satisfied" : "Reflective",
            followedPlan: Math.random() > 0.3,
            planExplanation: "Followed the predefined trading plan.",
          },
        },
        improvement: {
          create: {
            improveTomorrow: "Tighten entries.",
            rulesNextSession: "Only trade A+ setups.",
            focusArea: "Risk management",
          },
        },
        ratings: {
          create: {
            disciplineRating: randInt(4, 10),
            emotionalControlRating: randInt(4, 10),
          },
        },
      },
    });
  }

  console.log(`Seeded demo user (${email} / demo1234) with 60 trades.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
