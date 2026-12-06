import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

export const ANY = "any"

type ChipSelectProps = {
  /** Muted prefix inside the chip, e.g. "Owner". */
  label: string
  value: string
  onChange: (value: string) => void
  options: readonly { value: string; label: string }[]
  /** Label of the "no filter" option ("Anyone", "Any"). Its value is ANY. */
  anyLabel?: string
  className?: string
}

/** A select that looks like a solid FilterChip: "Owner  Anyone ▾". Turns accent when a value is chosen. */
export function ChipSelect({ label, value, onChange, options, anyLabel = "Any", className }: ChipSelectProps) {
  const active = value !== ANY
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        size="sm"
        aria-label={label}
        className={cn(
          "h-7! gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium shadow-none",
          active ? "border-accent-line bg-accent-soft text-accent-text hover:bg-accent-soft" : "text-ink-2",
          className,
        )}
      >
        <span className={active ? "text-accent-text" : "text-ink-3"}>{label}</span>
        <span className="text-ink">
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent position="popper" align="start">
        <SelectItem value={ANY}>{anyLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
