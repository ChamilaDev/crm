import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Keycap: 18px, line-2 border with a 2px bottom edge, 10.5px ink-3. */
export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-b-2 border-line-2 bg-panel px-1 font-sans text-[10.5px] font-medium text-ink-3",
        className,
      )}
      {...props}
    />
  )
}
