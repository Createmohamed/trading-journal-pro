import { NextResponse } from "next/server";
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
  return NextResponse.json({ analytics });
}
