"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import {
  tradeSchema,
  type TradeInput,
  type TradeFormInput,
} from "@/lib/validations";
import {
  BIAS_OPTIONS,
  CURRENCY_PAIRS,
  MARKET_STRUCTURES,
  MOOD_OPTIONS,
  SETUP_TYPES,
  TRADING_SESSIONS,
} from "@/lib/constants";
import { getDayOfWeek, toInputDate } from "@/lib/utils";
import type { FullTrade } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const CUSTOM_PAIR = "custom";

function buildDefaults(trade?: FullTrade): Partial<TradeFormInput> {
  if (!trade) {
    const today = new Date();
    return {
      date: toInputDate(today),
      day: getDayOfWeek(today),
      pair: "EUR/USD",
      tradeDirection: "BUY",
      session: "London",
      result: "WIN",
      lotSize: 0.1,
      profitLoss: 0,
      mindset: { followedPlan: false },
      ratings: { disciplineRating: 5, emotionalControlRating: 5 },
    };
  }

  const isKnownPair = CURRENCY_PAIRS.includes(
    trade.pair as (typeof CURRENCY_PAIRS)[number],
  );

  return {
    date: toInputDate(trade.date),
    day: trade.day,
    pair: isKnownPair ? trade.pair : CUSTOM_PAIR,
    customPair: isKnownPair ? "" : trade.pair,
    lotSize: trade.lotSize,
    tradeDirection: trade.tradeDirection,
    session: trade.session,
    marketStructure: trade.marketStructure ?? undefined,
    bias: trade.bias ?? undefined,
    biasReason: trade.biasReason ?? undefined,
    setupType: trade.setupType ?? undefined,
    openTradeTime: trade.openTradeTime ?? undefined,
    closeTradeTime: trade.closeTradeTime ?? undefined,
    holdTime: trade.holdTime ?? undefined,
    targetPips: trade.targetPips ?? undefined,
    stopLossPips: trade.stopLossPips ?? undefined,
    riskRewardRatio: trade.riskRewardRatio ?? undefined,
    result: trade.result,
    profitLoss: trade.profitLoss,
    psychology: {
      mistakesMadeToday: trade.psychology?.mistakesMadeToday ?? undefined,
      biggestMistake: trade.psychology?.biggestMistake ?? undefined,
      lessonsLearnedToday: trade.psychology?.lessonsLearnedToday ?? undefined,
      workedWell: trade.psychology?.workedWell ?? undefined,
      didntWork: trade.psychology?.didntWork ?? undefined,
    },
    mindset: {
      moodBeforeTrading: trade.mindset?.moodBeforeTrading ?? undefined,
      thinkingBeforeTrade: trade.mindset?.thinkingBeforeTrade ?? undefined,
      thinkingDuringTrade: trade.mindset?.thinkingDuringTrade ?? undefined,
      thinkingAfterTrade: trade.mindset?.thinkingAfterTrade ?? undefined,
      followedPlan: trade.mindset?.followedPlan ?? false,
      planExplanation: trade.mindset?.planExplanation ?? undefined,
    },
    improvement: {
      improveTomorrow: trade.improvement?.improveTomorrow ?? undefined,
      rulesNextSession: trade.improvement?.rulesNextSession ?? undefined,
      focusArea: trade.improvement?.focusArea ?? undefined,
    },
    ratings: {
      disciplineRating: trade.ratings?.disciplineRating ?? 5,
      emotionalControlRating: trade.ratings?.emotionalControlRating ?? 5,
    },
  };
}

const sectionAnim = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
};

export function TradeForm({ trade }: { trade?: FullTrade }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TradeFormInput, unknown, TradeInput>({
    resolver: zodResolver(tradeSchema),
    defaultValues: buildDefaults(trade) as TradeFormInput,
  });

  const selectedPair = watch("pair");

  function autoCalcRr() {
    const target = Number(watch("targetPips"));
    const stop = Number(watch("stopLossPips"));
    if (target > 0 && stop > 0) {
      setValue("riskRewardRatio", Math.round((target / stop) * 100) / 100);
      toast.success("Risk:Reward calculated");
    } else {
      toast.error("Enter target and stop loss pips first");
    }
  }

  function onDateChange(value: string) {
    setValue("date", value);
    if (value) setValue("day", getDayOfWeek(value));
  }

  async function onSubmit(values: TradeInput) {
    setSubmitting(true);
    try {
      const res = await fetch(
        trade ? `/api/trades/${trade.id}` : "/api/trades",
        {
          method: trade ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        },
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "Failed to save trade");
        return;
      }

      toast.success(trade ? "Trade updated" : "Trade logged");
      router.push("/trades");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* TRADE DATA */}
      <motion.div {...sectionAnim} transition={{ duration: 0.3 }}>
        <Card className="glass">
          <CardHeader>
            <CardTitle>Trade Data</CardTitle>
            <CardDescription>Core details of the trade</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Date" error={errors.date?.message}>
              <Input
                type="date"
                value={watch("date") ?? ""}
                onChange={(e) => onDateChange(e.target.value)}
              />
            </Field>

            <Field label="Day">
              <Input readOnly {...register("day")} />
            </Field>

            <Field label="Pair" error={errors.pair?.message}>
              <Controller
                control={control}
                name="pair"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select pair" />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCY_PAIRS.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                      <SelectItem value={CUSTOM_PAIR}>Custom pair…</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            {selectedPair === CUSTOM_PAIR && (
              <Field label="Custom Pair" error={errors.customPair?.message}>
                <Input placeholder="e.g. EUR/AUD" {...register("customPair")} />
              </Field>
            )}

            <Field label="Lot Size" error={errors.lotSize?.message}>
              <Input
                type="number"
                step="0.01"
                {...register("lotSize")}
              />
            </Field>

            <Field label="Direction (Buy/Sell)" error={errors.tradeDirection?.message}>
              <Controller
                control={control}
                name="tradeDirection"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BUY">Buy</SelectItem>
                      <SelectItem value="SELL">Sell</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Session" error={errors.session?.message}>
              <Controller
                control={control}
                name="session"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select session" />
                    </SelectTrigger>
                    <SelectContent>
                      {TRADING_SESSIONS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Market Structure">
              <Controller
                control={control}
                name="marketStructure"
                render={({ field }) => (
                  <Select
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select structure" />
                    </SelectTrigger>
                    <SelectContent>
                      {MARKET_STRUCTURES.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Bias Before Trade">
              <Controller
                control={control}
                name="bias"
                render={({ field }) => (
                  <Select
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select bias" />
                    </SelectTrigger>
                    <SelectContent>
                      {BIAS_OPTIONS.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Setup Type">
              <Controller
                control={control}
                name="setupType"
                render={({ field }) => (
                  <Select
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select setup" />
                    </SelectTrigger>
                    <SelectContent>
                      {SETUP_TYPES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Open Trade Time">
              <Input type="time" {...register("openTradeTime")} />
            </Field>
            <Field label="Close Trade Time">
              <Input type="time" {...register("closeTradeTime")} />
            </Field>
            <Field label="Total Hold Time">
              <Input placeholder="e.g. 2h 15m" {...register("holdTime")} />
            </Field>

            <Field label="Target Pips">
              <Input type="number" step="0.1" {...register("targetPips")} />
            </Field>
            <Field label="Stop Loss Pips">
              <Input type="number" step="0.1" {...register("stopLossPips")} />
            </Field>
            <Field label="Risk Reward Ratio">
              <div className="flex gap-2">
                <Input
                  type="number"
                  step="0.01"
                  {...register("riskRewardRatio")}
                />
                <Button type="button" variant="outline" onClick={autoCalcRr}>
                  Calc
                </Button>
              </div>
            </Field>

            <Field label="Result" error={errors.result?.message}>
              <Controller
                control={control}
                name="result"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="WIN">Win</SelectItem>
                      <SelectItem value="LOSS">Loss</SelectItem>
                      <SelectItem value="BREAKEVEN">Break Even</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>

            <Field label="Profit / Loss ($)" error={errors.profitLoss?.message}>
              <Input type="number" step="0.01" {...register("profitLoss")} />
            </Field>

            <Field label="Bias Reason / Why" full>
              <Textarea
                rows={2}
                placeholder="Why did you have this bias?"
                {...register("biasReason")}
              />
            </Field>
          </CardContent>
        </Card>
      </motion.div>

      {/* PSYCHOLOGY */}
      <motion.div {...sectionAnim} transition={{ duration: 0.3, delay: 0.05 }}>
        <Card className="glass">
          <CardHeader>
            <CardTitle>Psychology</CardTitle>
            <CardDescription>
              Reflect on your mistakes and lessons
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Field label="Mistakes Made Today" full>
              <Textarea rows={2} {...register("psychology.mistakesMadeToday")} />
            </Field>
            <Field label="Biggest Mistake">
              <Textarea rows={2} {...register("psychology.biggestMistake")} />
            </Field>
            <Field label="Lessons Learned Today">
              <Textarea
                rows={2}
                {...register("psychology.lessonsLearnedToday")}
              />
            </Field>
            <Field label="What Worked Well">
              <Textarea rows={2} {...register("psychology.workedWell")} />
            </Field>
            <Field label="What Didn't Work">
              <Textarea rows={2} {...register("psychology.didntWork")} />
            </Field>
          </CardContent>
        </Card>
      </motion.div>

      {/* MINDSET */}
      <motion.div {...sectionAnim} transition={{ duration: 0.3, delay: 0.1 }}>
        <Card className="glass">
          <CardHeader>
            <CardTitle>Trader Mindset</CardTitle>
            <CardDescription>Your mental state around the trade</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Field label="Mood Before Trading">
              <Controller
                control={control}
                name="mindset.moodBeforeTrading"
                render={({ field }) => (
                  <Select
                    value={field.value ?? ""}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select mood" />
                    </SelectTrigger>
                    <SelectContent>
                      {MOOD_OPTIONS.map((m) => (
                        <SelectItem key={m} value={m}>
                          {m}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <Label>Followed Plan</Label>
                <p className="text-xs text-muted-foreground">
                  Did you stick to your trading plan?
                </p>
              </div>
              <Controller
                control={control}
                name="mindset.followedPlan"
                render={({ field }) => (
                  <Switch
                    checked={field.value ?? false}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>
            <Field label="Thinking Before Trade">
              <Textarea rows={2} {...register("mindset.thinkingBeforeTrade")} />
            </Field>
            <Field label="Thinking During Trade">
              <Textarea rows={2} {...register("mindset.thinkingDuringTrade")} />
            </Field>
            <Field label="Thinking After Trade">
              <Textarea rows={2} {...register("mindset.thinkingAfterTrade")} />
            </Field>
            <Field label="Plan Explanation">
              <Textarea rows={2} {...register("mindset.planExplanation")} />
            </Field>
          </CardContent>
        </Card>
      </motion.div>

      {/* IMPROVEMENT */}
      <motion.div {...sectionAnim} transition={{ duration: 0.3, delay: 0.15 }}>
        <Card className="glass">
          <CardHeader>
            <CardTitle>Improvement</CardTitle>
            <CardDescription>Plan your next steps</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Field label="What To Improve Tomorrow">
              <Textarea rows={3} {...register("improvement.improveTomorrow")} />
            </Field>
            <Field label="Rules To Follow Next Session">
              <Textarea rows={3} {...register("improvement.rulesNextSession")} />
            </Field>
            <Field label="Focus Area">
              <Textarea rows={3} {...register("improvement.focusArea")} />
            </Field>
          </CardContent>
        </Card>
      </motion.div>

      {/* RATINGS */}
      <motion.div {...sectionAnim} transition={{ duration: 0.3, delay: 0.2 }}>
        <Card className="glass">
          <CardHeader>
            <CardTitle>Ratings</CardTitle>
            <CardDescription>Rate yourself from 0 to 10</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <Controller
              control={control}
              name="ratings.disciplineRating"
              render={({ field }) => (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Discipline Rating</Label>
                    <span className="text-lg font-bold text-primary">
                      {field.value ?? 0}/10
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={10}
                    step={1}
                    value={[Number(field.value ?? 0)]}
                    onValueChange={(v) => field.onChange(v[0])}
                  />
                </div>
              )}
            />
            <Controller
              control={control}
              name="ratings.emotionalControlRating"
              render={({ field }) => (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Emotional Control Rating</Label>
                    <span className="text-lg font-bold text-primary">
                      {field.value ?? 0}/10
                    </span>
                  </div>
                  <Slider
                    min={0}
                    max={10}
                    step={1}
                    value={[Number(field.value ?? 0)]}
                    onValueChange={(v) => field.onChange(v[0])}
                  />
                </div>
              )}
            />
          </CardContent>
        </Card>
      </motion.div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {trade ? "Update Trade" : "Save Trade"}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label,
  error,
  children,
  full,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={`space-y-1.5 ${full ? "sm:col-span-2 lg:col-span-3" : ""}`}>
      <Label>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
