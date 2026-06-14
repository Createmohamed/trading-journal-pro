import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getTradeById } from "@/lib/trades";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ResultBadge, DirectionBadge } from "@/components/trades/trade-badges";
import { formatCurrency, formatDate, classForPnl, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-medium">{value || "—"}</p>
    </div>
  );
}

export default async function TradeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  const trade = await getTradeById(user!.id, id);

  if (!trade) notFound();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title={`${trade.pair} — ${formatDate(trade.date)}`}>
        <Button asChild variant="outline">
          <Link href="/trades">
            <ArrowLeft className="h-4 w-4" /> Back
          </Link>
        </Button>
        <Button asChild>
          <Link href={`/trades/${trade.id}/edit`}>
            <Pencil className="h-4 w-4" /> Edit
          </Link>
        </Button>
      </PageHeader>

      <div className="flex flex-wrap items-center gap-3">
        <DirectionBadge direction={trade.tradeDirection} />
        <ResultBadge result={trade.result} />
        <span
          className={cn(
            "text-2xl font-bold",
            classForPnl(trade.profitLoss),
          )}
        >
          {formatCurrency(trade.profitLoss)}
        </span>
      </div>

      <Card className="glass">
        <CardHeader>
          <CardTitle>Trade Data</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          <Detail label="Date" value={formatDate(trade.date)} />
          <Detail label="Day" value={trade.day} />
          <Detail label="Pair" value={trade.pair} />
          <Detail label="Lot Size" value={String(trade.lotSize)} />
          <Detail label="Direction" value={trade.tradeDirection} />
          <Detail label="Session" value={trade.session} />
          <Detail label="Market Structure" value={trade.marketStructure} />
          <Detail label="Bias" value={trade.bias} />
          <Detail label="Setup Type" value={trade.setupType} />
          <Detail label="Open Time" value={trade.openTradeTime} />
          <Detail label="Close Time" value={trade.closeTradeTime} />
          <Detail label="Hold Time" value={trade.holdTime} />
          <Detail
            label="Target Pips"
            value={trade.targetPips != null ? String(trade.targetPips) : null}
          />
          <Detail
            label="Stop Loss Pips"
            value={
              trade.stopLossPips != null ? String(trade.stopLossPips) : null
            }
          />
          <Detail
            label="Risk:Reward"
            value={
              trade.riskRewardRatio != null
                ? `${trade.riskRewardRatio}:1`
                : null
            }
          />
          <Detail label="Bias Reason" value={trade.biasReason} />
        </CardContent>
      </Card>

      <Card className="glass">
        <CardHeader>
          <CardTitle>Psychology</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Detail
            label="Mistakes Made Today"
            value={trade.psychology?.mistakesMadeToday}
          />
          <Detail
            label="Biggest Mistake"
            value={trade.psychology?.biggestMistake}
          />
          <Detail
            label="Lessons Learned Today"
            value={trade.psychology?.lessonsLearnedToday}
          />
          <Detail label="What Worked Well" value={trade.psychology?.workedWell} />
          <Detail label="What Didn't Work" value={trade.psychology?.didntWork} />
        </CardContent>
      </Card>

      <Card className="glass">
        <CardHeader>
          <CardTitle>Trader Mindset</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Detail
            label="Mood Before Trading"
            value={trade.mindset?.moodBeforeTrading}
          />
          <Detail
            label="Followed Plan"
            value={trade.mindset ? (trade.mindset.followedPlan ? "Yes" : "No") : null}
          />
          <Detail
            label="Thinking Before Trade"
            value={trade.mindset?.thinkingBeforeTrade}
          />
          <Detail
            label="Thinking During Trade"
            value={trade.mindset?.thinkingDuringTrade}
          />
          <Detail
            label="Thinking After Trade"
            value={trade.mindset?.thinkingAfterTrade}
          />
          <Detail
            label="Plan Explanation"
            value={trade.mindset?.planExplanation}
          />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card className="glass">
          <CardHeader>
            <CardTitle>Improvement</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-5">
            <Detail
              label="What To Improve Tomorrow"
              value={trade.improvement?.improveTomorrow}
            />
            <Detail
              label="Rules To Follow Next Session"
              value={trade.improvement?.rulesNextSession}
            />
            <Detail label="Focus Area" value={trade.improvement?.focusArea} />
          </CardContent>
        </Card>

        <Card className="glass">
          <CardHeader>
            <CardTitle>Ratings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-2">
            <RatingBar
              label="Discipline"
              value={trade.ratings?.disciplineRating ?? 0}
            />
            <RatingBar
              label="Emotional Control"
              value={trade.ratings?.emotionalControlRating ?? 0}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function RatingBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="font-bold text-primary">{value}/10</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${(value / 10) * 100}%` }}
        />
      </div>
    </div>
  );
}
