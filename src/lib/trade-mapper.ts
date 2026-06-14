import type { Prisma } from "@prisma/client";
import type { TradeInput } from "@/lib/validations";
import { getDayOfWeek } from "@/lib/utils";

export function resolvePair(input: TradeInput): string {
  if (input.pair.toLowerCase() === "custom" && input.customPair) {
    return input.customPair;
  }
  return input.customPair && input.pair === "" ? input.customPair : input.pair;
}

export function buildTradeCreateData(
  userId: string,
  input: TradeInput,
): Prisma.TradeCreateInput {
  const date = new Date(input.date);
  const pair = resolvePair(input);

  return {
    user: { connect: { id: userId } },
    date,
    day: input.day || getDayOfWeek(date),
    pair,
    lotSize: input.lotSize,
    tradeDirection: input.tradeDirection,
    session: input.session,
    marketStructure: input.marketStructure ?? null,
    bias: input.bias ?? null,
    biasReason: input.biasReason ?? null,
    setupType: input.setupType ?? null,
    openTradeTime: input.openTradeTime ?? null,
    closeTradeTime: input.closeTradeTime ?? null,
    holdTime: input.holdTime ?? null,
    targetPips: input.targetPips ?? null,
    stopLossPips: input.stopLossPips ?? null,
    riskRewardRatio: input.riskRewardRatio ?? null,
    result: input.result,
    profitLoss: input.profitLoss ?? 0,
    psychology: input.psychology
      ? { create: { ...input.psychology } }
      : undefined,
    mindset: input.mindset
      ? {
          create: {
            ...input.mindset,
            followedPlan: input.mindset.followedPlan ?? false,
          },
        }
      : undefined,
    improvement: input.improvement
      ? { create: { ...input.improvement } }
      : undefined,
    ratings: input.ratings ? { create: { ...input.ratings } } : undefined,
  };
}

export function buildTradeUpdateData(
  input: TradeInput,
): Prisma.TradeUpdateInput {
  const date = new Date(input.date);
  const pair = resolvePair(input);

  return {
    date,
    day: input.day || getDayOfWeek(date),
    pair,
    lotSize: input.lotSize,
    tradeDirection: input.tradeDirection,
    session: input.session,
    marketStructure: input.marketStructure ?? null,
    bias: input.bias ?? null,
    biasReason: input.biasReason ?? null,
    setupType: input.setupType ?? null,
    openTradeTime: input.openTradeTime ?? null,
    closeTradeTime: input.closeTradeTime ?? null,
    holdTime: input.holdTime ?? null,
    targetPips: input.targetPips ?? null,
    stopLossPips: input.stopLossPips ?? null,
    riskRewardRatio: input.riskRewardRatio ?? null,
    result: input.result,
    profitLoss: input.profitLoss ?? 0,
    psychology: input.psychology
      ? {
          upsert: {
            create: { ...input.psychology },
            update: { ...input.psychology },
          },
        }
      : undefined,
    mindset: input.mindset
      ? {
          upsert: {
            create: {
              ...input.mindset,
              followedPlan: input.mindset.followedPlan ?? false,
            },
            update: {
              ...input.mindset,
              followedPlan: input.mindset.followedPlan ?? false,
            },
          },
        }
      : undefined,
    improvement: input.improvement
      ? {
          upsert: {
            create: { ...input.improvement },
            update: { ...input.improvement },
          },
        }
      : undefined,
    ratings: input.ratings
      ? {
          upsert: {
            create: { ...input.ratings },
            update: { ...input.ratings },
          },
        }
      : undefined,
  };
}
