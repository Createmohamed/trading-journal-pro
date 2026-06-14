import { prisma } from "@/lib/prisma";
import type { FullTrade, TradeFilters } from "@/types";
import type { Prisma } from "@prisma/client";

const tradeInclude = {
  psychology: true,
  mindset: true,
  improvement: true,
  ratings: true,
} satisfies Prisma.TradeInclude;

export async function getTrades(
  userId: string,
  filters: TradeFilters = {},
): Promise<FullTrade[]> {
  const where: Prisma.TradeWhereInput = { userId };

  if (filters.pair) where.pair = filters.pair;
  if (filters.session) where.session = filters.session;
  if (filters.result) where.result = filters.result as Prisma.TradeWhereInput["result"];

  if (filters.dateFrom || filters.dateTo) {
    where.date = {};
    if (filters.dateFrom) where.date.gte = new Date(filters.dateFrom);
    if (filters.dateTo) where.date.lte = new Date(filters.dateTo);
  }

  if (filters.minRr || filters.maxRr) {
    where.riskRewardRatio = {};
    if (filters.minRr) where.riskRewardRatio.gte = Number(filters.minRr);
    if (filters.maxRr) where.riskRewardRatio.lte = Number(filters.maxRr);
  }

  if (filters.search) {
    where.OR = [
      { pair: { contains: filters.search, mode: "insensitive" } },
      { setupType: { contains: filters.search, mode: "insensitive" } },
      { bias: { contains: filters.search, mode: "insensitive" } },
      { biasReason: { contains: filters.search, mode: "insensitive" } },
      { session: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  return prisma.trade.findMany({
    where,
    include: tradeInclude,
    orderBy: { date: "desc" },
  });
}

export async function getTradeById(
  userId: string,
  id: string,
): Promise<FullTrade | null> {
  return prisma.trade.findFirst({
    where: { id, userId },
    include: tradeInclude,
  });
}

export { tradeInclude };
