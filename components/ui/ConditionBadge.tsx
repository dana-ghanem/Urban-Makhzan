import type { Condition } from "@/types/content";
import { cn } from "@/lib/utils";

export const conditionColor: Record<Condition, string> = {
  unassessed: "#8f8a7e",
  good: "#4f7a55",
  restored: "#4d6f88",
  "at-risk": "#c48a2c",
  damaged: "#b0472c",
  destroyed: "#2a2a2a",
};

export function ConditionDot({ condition, className }: { condition: Condition; className?: string }) {
  return <span className={cn("inline-block size-2 shrink-0 rounded-full", className)} style={{ background: conditionColor[condition] }} aria-hidden />;
}

export default function ConditionBadge({ condition, label, className }: { condition: Condition; label: string; className?: string }) {
  return (
    <span className={cn("chip", className)}>
      <ConditionDot condition={condition} />
      {label}
    </span>
  );
}
