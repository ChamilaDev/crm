import { cn } from "@/lib/utils"
import { toneFill, type Tone } from "@/lib/status"

type MeterProps = {
  /** 0–100 */
  value: number
  tone?: Tone
  /** Accessible name, e.g. "Lead score" or "Storage used". */
  label: string
  className?: string
}

/** 6px track on `bg-hover`, radius 3. */
export function Meter({ value, tone = "accent", label, className }: MeterProps) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v}
      className={cn("h-1.5 w-full overflow-hidden rounded-[3px] bg-hover", className)}
    >
      <div className={cn("h-full rounded-[3px]", toneFill[tone])} style={{ width: `${v}%` }} />
    </div>
  )
}

export type StackedSegment = { label: string; value: number; /** CSS colour token, e.g. "var(--m1)" */ color: string }

/** Segments with 3px gaps, radius 3. Widths are proportional to value. */
export function StackedBar({ segments, label, className }: { segments: StackedSegment[]; label: string; className?: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1
  return (
    <div role="img" aria-label={`${label}: ${segments.map((s) => `${s.label} ${s.value}`).join(", ")}`} className={cn("flex h-2.5 w-full gap-[3px]", className)}>
      {segments.map((s) => (
        <span key={s.label} className="h-full rounded-[3px]" style={{ width: `${(s.value / total) * 100}%`, background: s.color }} />
      ))}
    </div>
  )
}
