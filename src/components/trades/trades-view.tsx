"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Loader2, Pencil, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ResultBadge, DirectionBadge } from "@/components/trades/trade-badges";
import { CURRENCY_PAIRS, TRADING_SESSIONS } from "@/lib/constants";
import { formatCurrency, formatDate, classForPnl, cn } from "@/lib/utils";
import type { FullTrade, TradeFilters } from "@/types";

const ALL = "all";

export function TradesView({ initialTrades }: { initialTrades: FullTrade[] }) {
  const router = useRouter();
  const [trades, setTrades] = useState<FullTrade[]>(initialTrades);
  const [loading, setLoading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [filters, setFilters] = useState<TradeFilters>({
    search: "",
    pair: ALL,
    session: ALL,
    result: ALL,
    dateFrom: "",
    dateTo: "",
    minRr: "",
    maxRr: "",
  });

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.pair && filters.pair !== ALL) params.set("pair", filters.pair);
    if (filters.session && filters.session !== ALL)
      params.set("session", filters.session);
    if (filters.result && filters.result !== ALL)
      params.set("result", filters.result);
    if (filters.dateFrom) params.set("dateFrom", filters.dateFrom);
    if (filters.dateTo) params.set("dateTo", filters.dateTo);
    if (filters.minRr) params.set("minRr", filters.minRr);
    if (filters.maxRr) params.set("maxRr", filters.maxRr);
    return params.toString();
  }, [filters]);

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/trades?${query}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setTrades(data.trades);
        }
      } catch {
        // ignore aborts
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [query]);

  function update<K extends keyof TradeFilters>(key: K, value: TradeFilters[K]) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  function resetFilters() {
    setFilters({
      search: "",
      pair: ALL,
      session: ALL,
      result: ALL,
      dateFrom: "",
      dateTo: "",
      minRr: "",
      maxRr: "",
    });
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/trades/${deleteId}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      setTrades((prev) => prev.filter((t) => t.id !== deleteId));
      toast.success("Trade deleted");
      router.refresh();
    } else {
      toast.error("Failed to delete trade");
    }
    setDeleteId(null);
  }

  const hasActiveFilters =
    filters.search ||
    (filters.pair && filters.pair !== ALL) ||
    (filters.session && filters.session !== ALL) ||
    (filters.result && filters.result !== ALL) ||
    filters.dateFrom ||
    filters.dateTo ||
    filters.minRr ||
    filters.maxRr;

  return (
    <div className="space-y-4">
      <Card className="glass">
        <CardContent className="space-y-4 p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by pair, setup, bias, session..."
              className="pl-9"
              value={filters.search}
              onChange={(e) => update("search", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Pair</Label>
              <Select
                value={filters.pair}
                onValueChange={(v) => update("pair", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All pairs" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All pairs</SelectItem>
                  {CURRENCY_PAIRS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Session</Label>
              <Select
                value={filters.session}
                onValueChange={(v) => update("session", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All sessions" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All sessions</SelectItem>
                  {TRADING_SESSIONS.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Result</Label>
              <Select
                value={filters.result}
                onValueChange={(v) => update("result", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All results" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All results</SelectItem>
                  <SelectItem value="WIN">Win</SelectItem>
                  <SelectItem value="LOSS">Loss</SelectItem>
                  <SelectItem value="BREAKEVEN">Break Even</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <Label className="text-xs">Min R:R</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={filters.minRr}
                  onChange={(e) => update("minRr", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Max R:R</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={filters.maxRr}
                  onChange={(e) => update("maxRr", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">From</Label>
              <Input
                type="date"
                value={filters.dateFrom}
                onChange={(e) => update("dateFrom", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">To</Label>
              <Input
                type="date"
                value={filters.dateTo}
                onChange={(e) => update("dateTo", e.target.value)}
              />
            </div>

            <div className="flex items-end">
              {hasActiveFilters && (
                <Button variant="outline" onClick={resetFilters} className="w-full">
                  <X className="h-4 w-4" /> Clear filters
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="glass">
        <CardContent className="p-0">
          <div className="flex items-center justify-between px-4 py-3 text-sm text-muted-foreground">
            <span>
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading...
                </span>
              ) : (
                `${trades.length} trade${trades.length === 1 ? "" : "s"}`
              )}
            </span>
          </div>
          <div className="overflow-x-auto scrollbar-thin">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Pair</TableHead>
                  <TableHead>Direction</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead>Setup</TableHead>
                  <TableHead>R:R</TableHead>
                  <TableHead>Result</TableHead>
                  <TableHead className="text-right">P/L</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="py-10 text-center text-muted-foreground">
                      No trades found.
                    </TableCell>
                  </TableRow>
                ) : (
                  trades.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell>{formatDate(t.date)}</TableCell>
                      <TableCell className="font-medium">{t.pair}</TableCell>
                      <TableCell>
                        <DirectionBadge direction={t.tradeDirection} />
                      </TableCell>
                      <TableCell>{t.session}</TableCell>
                      <TableCell className="max-w-32 truncate">
                        {t.setupType ?? "—"}
                      </TableCell>
                      <TableCell>
                        {t.riskRewardRatio ? `${t.riskRewardRatio}:1` : "—"}
                      </TableCell>
                      <TableCell>
                        <ResultBadge result={t.result} />
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-semibold",
                          classForPnl(t.profitLoss),
                        )}
                      >
                        {formatCurrency(t.profitLoss)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-1">
                          <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                            <Link href={`/trades/${t.id}`}>
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                            <Link href={`/trades/${t.id}/edit`}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => setDeleteId(t.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete trade?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the
              trade and all related journal entries.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleting}
            >
              {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
