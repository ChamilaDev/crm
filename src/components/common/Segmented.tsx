import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type SegmentedOption<T extends string> = { value: T; label: string; icon?: LucideIcon; /** Hide the text and use it as aria-label. */ iconOnly?: boolean }

type SegmentedProps<T extends string> = {
  options: readonly SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  /** Accessible name for the group, e.g. "Date range". */
  label: string
  className?: string
}

/** Track `bg-hover` + 1px line, radius 9, padding 2. Items h-26 radius 7. Active = panel + hairline ring. */
export function Segmented<T extends string>({ options, value, onChange, label, className }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex gap-0.5 rounded-[9px] border border-line bg-hover p-0.5", className)}>
      {options.map(({ value: v, label: l, icon: Icon, iconOnly }) => {
        const on = v === value
        return (
          <button
            key={v}
            type="button"
            aria-pressed={on}
            aria-label={iconOnly ? l : undefined}
            onClick={() => onChange(v)}
            className={cn(
              "inline-flex h-[26px] items-center gap-1.5 rounded-[7px] text-[12.5px] font-medium transition-colors",
              iconOnly ? "w-[30px] justify-center" : "px-2.5",
              on ? "bg-panel text-ink shadow-xs ring-1 ring-line" : "text-ink-2 hover:text-ink",
            )}
          >
            {Icon && <Icon className="size-3.5" strokeWidth={1.7} aria-hidden />}
            {!iconOnly && l}
          </button>
        )
      })}
    </div>
  )
}
