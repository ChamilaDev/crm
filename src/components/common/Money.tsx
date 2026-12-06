import { cn } from "@/lib/utils"
import { usd, usdCompact, usdDelta } from "@/lib/format"

type MoneyProps = {
  value: number
  /** $2.84M instead of $2,840,000. The full value is kept in a tooltip. */
  compact?: boolean
  /** Show + / − (compact). */
  signed?: boolean
  className?: string
}

/** USD with tabular figures. */
export function Money({ value, compact, signed, className }: MoneyProps) {
  const text = signed ? usdDelta(value) : compact ? usdCompact(value) : usd(value)
  return (
    <span className={cn("num", className)} title={compact || signed ? usd(value) : undefined}>
      {text}
    </span>
  )
}
