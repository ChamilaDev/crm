import type { ReactNode } from "react"
import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Tone } from "@/lib/status"
import { Meter } from "./Meter"
import { IconTile, type TileTone } from "./IconTile"

export type KpiData = {
  label: string
  value: ReactNode
  /** Signed text such as "+12.4%" or "−4 days". The sign sets the arrow; the arrow replaces the sign. */
  delta?: string
  /** Meaning, not direction: a shorter sales cycle is "green" with a down arrow. */
  deltaTone?: "green" | "red"
  hint?: ReactNode
  /** 0–100. Shown instead of a delta. */
  meter?: number
  meterTone?: Tone
}

const isNegative = (d: string) => /^[−-]/.test(d.trim())
const unsigned = (d: string) => d.trim().replace(/^[+−-]\s*/, "")

/** Arrow + delta (green/red) followed by a muted comparison. */
export function Delta({ value, tone, hint }: { value: string; tone: "green" | "red"; hint?: ReactNode }) {
  const Arrow = isNegative(value) ? ArrowDown : ArrowUp
  return (
    <p className="text-[12.5px] leading-[18px]">
      <span className={cn("num inline-flex items-center gap-0.5 text-xs font-medium", tone === "green" ? "text-green" : "text-red")}>
        <Arrow className="size-3" strokeWidth={1.7} aria-hidden />
        <span className="sr-only">{isNegative(value) ? "down" : "up"} </span>
        {unsigned(value)}
      </span>
      {hint && <span className="text-ink-3"> {hint}</span>}
    </p>
  )
}

/** One KPI cell: label, big value, then a delta or a meter. */
export function Kpi({ label, value, delta, deltaTone = "green", hint, meter, meterTone = "accent", className }: KpiData & { className?: string }) {
  return (
    <div className={cn("bg-panel px-[18px] py-4", className)}>
      <p className="label-xs">{label}</p>
      <p className="kpi mt-1.5 text-ink">{value}</p>
      {meter != null ? (
        <div className="mt-2 flex items-center gap-2">
          <Meter value={meter} tone={meterTone} label={`${label} progress`} className="flex-1" />
          {hint && <span className="num shrink-0 text-[11.5px] leading-4 text-ink-3">{hint}</span>}
        </div>
      ) : delta ? (
        <div className="mt-0.5">
          <Delta value={delta} tone={deltaTone} hint={hint} />
        </div>
      ) : hint ? (
        <p className="mt-0.5 text-[12.5px] leading-[18px] text-ink-3">{hint}</p>
      ) : null}
    </div>
  )
}

/**
 * One bordered box split into cells by hairlines. The hairlines are the 1px gaps of a `bg-line` grid,
 * so they stay correct when the strip wraps to 2 columns on narrow screens.
 */
export function KpiStrip({ items, className }: { items: readonly KpiData[]; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 xl:grid-cols-4", className)}>
      {items.map((k) => (
        <Kpi key={k.label} {...k} />
      ))}
    </div>
  )
}

type StatCardProps = {
  label: string
  value: ReactNode
  icon: LucideIcon
  tone?: TileTone
  /** Line under the value: a Delta, or muted text. */
  hint?: ReactNode
  className?: string
}

/** Small card with a tinted 24px icon tile (Companies stat row). */
export function StatCard({ label, value, icon, tone = "neutral", hint, className }: StatCardProps) {
  return (
    <section className={cn("rounded-lg border border-line bg-panel px-4 py-3.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="label-xs">{label}</p>
        <IconTile icon={icon} tone={tone} size={24} />
      </div>
      <p className="kpi mt-1 text-ink">{value}</p>
      {hint && <div className="text-[11.5px] leading-4 text-ink-3">{hint}</div>}
    </section>
  )
}
