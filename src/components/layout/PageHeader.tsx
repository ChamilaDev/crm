import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { num } from "@/lib/format"
import { StatusTag } from "@/components/common/StatusTag"

type PageHeaderProps = {
  title: ReactNode
  /** Record count shown as an outline tag beside the title. */
  count?: number
  /** Small line above the title (Home shows the date here). */
  eyebrow?: ReactNode
  /** Anything else beside the title, e.g. the Deals pipeline selector. */
  titleAddon?: ReactNode
  description?: ReactNode
  /** Secondary buttons first, then one primary. */
  actions?: ReactNode
  className?: string
}

/** H1 22/30 + one muted line; actions on the right, aligned to the bottom. */
export function PageHeader({ title, count, eyebrow, titleAddon, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && <p className="text-[12.5px] leading-[18px] text-ink-3">{eyebrow}</p>}
        <div className="flex items-center gap-2">
          <h1 className="truncate">{title}</h1>
          {count != null && <StatusTag label={num(count)} variant="outline" className="num" />}
          {titleAddon}
        </div>
        {description && <p className="mt-1 text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
