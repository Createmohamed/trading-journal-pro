import { PageHeader } from "@/components/page-header";
import { TradeForm } from "@/components/trades/trade-form";

export default function NewTradePage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="New Trade"
        description="Log a new trade with full journaling details."
      />
      <TradeForm />
    </div>
  );
}
