import type { ComponentProps, ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { IconTile, type TileTone } from "./IconTile"

/** The list that holds FeedItems. */
export function Feed({ className, ...props }: ComponentProps<"ol">) {
  return <ol className={cn("flex flex-col", className)} {...props} />
}

type FeedItemProps = {
  icon: LucideIcon
  tone?: TileTone
  title: ReactNode
  /** Right-aligned meta, usually the time. */
  meta?: ReactNode
  children?: ReactNode
  className?: string
}

/** 28px tinted icon tile with a 1px connector line down to the next item (hidden on the last one). */
export function FeedItem({ icon, tone = "neutral", title, meta, children, className }: FeedItemProps) {
  return (
    <li
      className={cn(
        "relative flex gap-3 pb-[18px] last:pb-0",
        "before:absolute before:top-[30px] before:bottom-0 before:left-[13.5px] before:w-px before:bg-line last:before:hidden",
        className,
      )}
    >
      <IconTile icon={icon} tone={tone} size={28} />
      <div className="min-w-0 flex-1 pt-1">
        <div className="flex items-baseline justify-between gap-3">
          <div className="min-w-0 text-ink">{title}</div>
          {meta && <div className="num shrink-0 text-[11.5px] leading-4 text-ink-3">{meta}</div>}
        </div>
        {children && <div className="mt-1.5 text-ink-2">{children}</div>}
      </div>
    </li>
  )
}
