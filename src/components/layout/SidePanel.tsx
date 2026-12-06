import type { ReactNode } from "react"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { useLayoutMode } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"

type SidePanelProps = {
  /** Accessible name of the panel ("Task details"). */
  label: string
  /** Pixel width: 360 for Tasks and Meetings, 280 for Inbox. */
  width: number
  /** Below 1280px the panel lives in a Sheet: whether that Sheet is open. */
  open: boolean
  onOpenChange: (open: boolean) => void
  className?: string
  children: ReactNode
}

/**
 * The right-hand pane of a three-pane screen. At ≥1280px it is a fixed-width column with a hairline on the
 * left; below that it drops into a right Sheet (the panel's own header supplies the close button).
 */
export function SidePanel({ label, width, open, onOpenChange, className, children }: SidePanelProps) {
  const wide = useLayoutMode() === "wide"
  if (wide) {
    return (
      <aside aria-label={label} className={cn("flex min-h-0 shrink-0 flex-col overflow-y-auto border-l border-line", className)} style={{ width }}>
        {children}
      </aside>
    )
  }
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" showCloseButton={false} className={cn("gap-0 overflow-y-auto p-0", className)} style={{ width, maxWidth: "100vw" }}>
        <SheetTitle className="sr-only">{label}</SheetTitle>
        <SheetDescription className="sr-only">{label}</SheetDescription>
        {children}
      </SheetContent>
    </Sheet>
  )
}
