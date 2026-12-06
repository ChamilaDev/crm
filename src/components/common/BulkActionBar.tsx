import type { LucideIcon } from "lucide-react"
import { X } from "lucide-react"
import { cn } from "@/lib/utils"

export type BulkAction = { label: string; icon: LucideIcon; onClick: () => void; /** Icon only, label becomes aria-label. */ iconOnly?: boolean }

type BulkActionBarProps = {
  count: number
  noun?: string
  actions: BulkAction[]
  onClear: () => void
  className?: string
}

const action = "inline-flex h-7 items-center gap-1.5 rounded-[7px] px-2.5 text-[12.5px] font-medium text-panel transition-colors hover:bg-panel/12 [&_svg]:size-3.5"

/**
 * Floating bar at the bottom centre of the scrolling panel: ink background, panel text, radius 12, shadow-pop.
 * Positioned against the AppShell panel (which is `relative` and does not scroll), so it stays put while the page scrolls.
 */
export function BulkActionBar({ count, noun = "selected", actions, onClear, className }: BulkActionBarProps) {
  if (count === 0) return null
  return (
    <div className={cn("pointer-events-none absolute inset-x-0 bottom-7 z-20 flex justify-center px-4", className)}>
      <div role="toolbar" aria-label="Bulk actions" className="pointer-events-auto flex items-center gap-1 rounded-lg bg-ink py-1.5 pr-1.5 pl-3.5 text-panel shadow-pop max-sm:flex-wrap">
        <span className="num mr-2 text-[12.5px] font-medium" aria-live="polite">
          {count} {noun}
        </span>
        {actions.map(({ label, icon: Icon, onClick, iconOnly }) => (
          <button key={label} type="button" onClick={onClick} aria-label={iconOnly ? label : undefined} className={cn(action, iconOnly && "px-2")}>
            <Icon strokeWidth={1.7} aria-hidden />
            {!iconOnly && <span className="max-md:sr-only">{label}</span>}
          </button>
        ))}
        <span aria-hidden className="mx-1 h-[18px] w-px bg-panel/20" />
        <button type="button" onClick={onClear} aria-label="Clear selection" className={cn(action, "px-2")}>
          <X strokeWidth={1.7} aria-hidden />
        </button>
      </div>
    </div>
  )
}
