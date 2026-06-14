import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTrades, tradeInclude } from "@/lib/trades";
import { tradeSchema } from "@/lib/validations";
import { buildTradeCreateData } from "@/lib/trade-mapper";
import type { TradeFilters } from "@/types";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const filters: TradeFilters = {
    search: searchParams.get("search") ?? undefined,
    pair: searchParams.get("pair") ?? undefined,
    session: searchParams.get("session") ?? undefined,
    result: searchParams.get("result") ?? undefined,
    dateFrom: searchParams.get("dateFrom") ?? undefined,
    dateTo: searchParams.get("dateTo") ?? undefined,
    minRr: searchParams.get("minRr") ?? undefined,
    maxRr: searchParams.get("maxRr") ?? undefined,
  };

  const trades = await getTrades(user.id, filters);
  return NextResponse.json({ trades });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = tradeSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const trade = await prisma.trade.create({
      data: buildTradeCreateData(user.id, parsed.data),
      include: tradeInclude,
    });

    return NextResponse.json({ trade }, { status: 201 });
  } catch (error) {
    console.error("[TRADES_POST]", error);
    return NextResponse.json(
      { error: "Failed to create trade" },
      { status: 500 },
    );
  }
}
