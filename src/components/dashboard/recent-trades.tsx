import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ResultBadge, DirectionBadge } from "@/components/trades/trade-badges";
import { formatCurrency, formatDate, classForPnl, cn } from "@/lib/utils";
import type { FullTrade } from "@/types";

export function RecentTrades({ trades }: { trades: FullTrade[] }) {
  return (
    <Card className="glass">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Recent Trades</CardTitle>
        <Button asChild variant="ghost" size="sm">
          <Link href="/trades">View all</Link>
        </Button>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No trades yet.{" "}
            <Link href="/trades/new" className="text-primary hover:underline">
              Log your first trade
            </Link>
            .
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Pair</TableHead>
                <TableHead>Direction</TableHead>
                <TableHead>Session</TableHead>
                <TableHead>Result</TableHead>
                <TableHead className="text-right">P/L</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades.map((t) => (
                <TableRow key={t.id} className="cursor-pointer">
                  <TableCell>
                    <Link href={`/trades/${t.id}`} className="block">
                      {formatDate(t.date)}
                    </Link>
                  </TableCell>
                  <TableCell className="font-medium">{t.pair}</TableCell>
                  <TableCell>
                    <DirectionBadge direction={t.tradeDirection} />
                  </TableCell>
                  <TableCell>{t.session}</TableCell>
                  <TableCell>
                    <ResultBadge result={t.result} />
                  </TableCell>
                  <TableCell
                    className={cn("text-right font-semibold", classForPnl(t.profitLoss))}
                  >
                    {formatCurrency(t.profitLoss)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
