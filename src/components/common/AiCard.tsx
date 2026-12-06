import type { ComponentProps, ReactNode } from "react"
import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

/** 24px accent square (radius 7) with a white sparkle. */
export function AiMark({ size = 24, className }: { size?: 20 | 24; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center bg-brand text-on-accent",
        size === 24 ? "size-6 rounded-[7px] [&_svg]:size-3.5" : "size-5 rounded-md [&_svg]:size-3",
        className,
      )}
    >
      <Sparkles strokeWidth={1.7} />
    </span>
  )
}

type AiCardProps = Omit<ComponentProps<"section">, "title"> & {
  title?: ReactNode
  description?: ReactNode
  actions?: ReactNode
}

/** Panel card with the 1px indigo→line gradient border. Optional header with the AI mark. */
export function AiCard({ title, description, actions, className, children, ...props }: AiCardProps) {
  return (
    <section className={cn("ai-border rounded-lg", className)} {...props}>
      {title && (
        <header className="flex items-start justify-between gap-3 px-4 pt-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <AiMark />
            <div className="min-w-0">
              <h2 className="truncate">{title}</h2>
              {description && <p className="text-[12.5px] leading-[18px] text-ink-3">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn("px-4 pb-4", title ? "pt-3.5" : "pt-4")}>{children}</div>
    </section>
  )
}
