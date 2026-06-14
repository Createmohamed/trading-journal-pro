import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTradeById, tradeInclude } from "@/lib/trades";
import { tradeSchema } from "@/lib/validations";
import { buildTradeUpdateData } from "@/lib/trade-mapper";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const trade = await getTradeById(user.id, id);

  if (!trade) {
    return NextResponse.json({ error: "Trade not found" }, { status: 404 });
  }

  return NextResponse.json({ trade });
}

export async function PUT(request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await getTradeById(user.id, id);
  if (!existing) {
    return NextResponse.json({ error: "Trade not found" }, { status: 404 });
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

    const trade = await prisma.trade.update({
      where: { id },
      data: buildTradeUpdateData(parsed.data),
      include: tradeInclude,
    });

    return NextResponse.json({ trade });
  } catch (error) {
    console.error("[TRADES_PUT]", error);
    return NextResponse.json(
      { error: "Failed to update trade" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const existing = await getTradeById(user.id, id);
  if (!existing) {
    return NextResponse.json({ error: "Trade not found" }, { status: 404 });
  }

  await prisma.trade.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
