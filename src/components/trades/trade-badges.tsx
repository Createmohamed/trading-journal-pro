import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ResultBadge({ result }: { result: string }) {
  const map: Record<string, string> = {
    WIN: "bg-success/15 text-success border-success/30",
    LOSS: "bg-destructive/15 text-destructive border-destructive/30",
    BREAKEVEN: "bg-muted text-muted-foreground border-border",
  };
  const label =
    result === "BREAKEVEN" ? "Break Even" : result.charAt(0) + result.slice(1).toLowerCase();
  return (
    <Badge variant="outline" className={cn("font-medium", map[result])}>
      {label}
    </Badge>
  );
}

export function DirectionBadge({ direction }: { direction: string }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        direction === "BUY"
          ? "bg-success/15 text-success border-success/30"
          : "bg-destructive/15 text-destructive border-destructive/30",
      )}
    >
      {direction === "BUY" ? "Buy" : "Sell"}
    </Badge>
  );
}
