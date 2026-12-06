import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Panel bg, 1px line, radius 12. */
export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("rounded-lg border border-line bg-panel", className)} {...props} />
}

type CardHeaderProps = {
  title: ReactNode
  description?: ReactNode
  /** Right-hand slot: a Segmented, a link, an icon button. */
  actions?: ReactNode
  className?: string
}

/** Padding 14px 16px 0. Title is H2 (15/22 600). */
export function CardHeader({ title, description, actions, className }: CardHeaderProps) {
  return (
    <header className={cn("flex items-start justify-between gap-3 px-4 pt-3.5", className)}>
      <div className="min-w-0">
        <h2 className="truncate">{title}</h2>
        {description && <p className="text-[12.5px] leading-[18px] text-ink-3">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  )
}

/** Padding 14px 16px 16px. */
export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("px-4 pt-3.5 pb-4", className)} {...props} />
}
