import Link from "next/link";
import { PlusCircle } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getTrades } from "@/lib/trades";
import { PageHeader } from "@/components/page-header";
import { TradesView } from "@/components/trades/trades-view";
import { ExportButtons } from "@/components/export-buttons";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function TradesPage() {
  const user = await getCurrentUser();
  const trades = await getTrades(user!.id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Trade History"
        description="Search, filter and manage all your logged trades."
      >
        <ExportButtons />
        <Button asChild>
          <Link href="/trades/new">
            <PlusCircle className="h-4 w-4" /> New Trade
          </Link>
        </Button>
      </PageHeader>

      <TradesView initialTrades={trades} />
    </div>
  );
}
