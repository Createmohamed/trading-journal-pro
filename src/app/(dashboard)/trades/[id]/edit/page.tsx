import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getTradeById } from "@/lib/trades";
import { PageHeader } from "@/components/page-header";
import { TradeForm } from "@/components/trades/trade-form";

export const dynamic = "force-dynamic";

export default async function EditTradePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  const trade = await getTradeById(user!.id, id);

  if (!trade) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Edit Trade"
        description="Update the details of this trade."
      />
      <TradeForm trade={trade} />
    </div>
  );
}
