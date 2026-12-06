import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type LegendProps = {
  /** CSS colour token, e.g. "var(--m1)" or toneVar.green */
  color: string
  label: ReactNode
  value?: ReactNode
  shape?: "square" | "circle"
  className?: string
}

/** 8px colour mark + 12px ink-2 label, optional tabular value. */
export function Legend({ color, label, value, shape = "square", className }: LegendProps) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-ink-2", className)}>
      <span aria-hidden className={cn("size-2 shrink-0", shape === "circle" ? "rounded-full" : "rounded-[2px]")} style={{ background: color }} />
      {label}
      {value != null && <span className="num ml-0.5 font-medium text-ink">{value}</span>}
    </span>
  )
}
