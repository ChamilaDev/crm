import type { ComponentProps, ReactNode } from "react"
import { ChevronDown, Plus, X } from "lucide-react"
import { cn } from "@/lib/utils"

type FilterChipProps = Omit<ComponentProps<"button">, "value" | "children"> & {
  label: string
  /** Current value, shown in ink after the label ("Owner: Rhea"). */
  value?: ReactNode
  /**
   * `add`    dashed border with a plus ("Add filter")
   * `solid`  a filter you can open ("Owner ▾")
   * `active` an applied filter: accent tint + ✕ to remove
   */
  variant?: "add" | "solid" | "active"
  onRemove?: () => void
}

const base = "inline-flex h-7 items-center gap-1.5 rounded-[7px] border px-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors"

/**
 * h-28 radius 7 filter chip. Extra props and `ref` go to the main button, so it can be a Radix trigger
 * (`<DropdownMenuTrigger asChild><FilterChip … /></DropdownMenuTrigger>`) while the ✕ stays separate.
 */
export function FilterChip({ label, value, variant = "solid", onRemove, className, ...buttonProps }: FilterChipProps) {
  if (variant === "active") {
    return (
      <span className={cn(base, "gap-0 border-accent-line bg-accent-soft pr-1 text-accent-text", className)}>
        <button type="button" {...buttonProps} className="inline-flex h-full items-center gap-1 rounded-l-[7px] pr-1.5">
          {label}
          {value != null && <span className="font-medium text-ink">{value}</span>}
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${label} filter`}
          className="inline-flex size-5 items-center justify-center rounded-[5px] hover:bg-accent-line"
        >
          <X className="size-3" strokeWidth={1.7} />
        </button>
      </span>
    )
  }

  return (
    <button
      type="button"
      {...buttonProps}
      className={cn(
        base,
        "text-ink-2 hover:bg-hover hover:text-ink",
        variant === "add" ? "border-dashed border-line-2" : "border-line-2 bg-panel",
        className,
      )}
    >
      {variant === "add" && <Plus className="size-3.5" strokeWidth={1.7} aria-hidden />}
      {label}
      {value != null && <span className="text-ink">{value}</span>}
      {variant === "solid" && <ChevronDown className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />}
    </button>
  )
}
