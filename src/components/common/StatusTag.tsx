import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { toneClasses, toneFor, type Stage, type Tone } from "@/lib/status"

type StatusTagProps = {
  /** The status word. Its tone comes from `toneFor()` unless `tone` is given. */
  label: string
  tone?: Tone
  /** `outline` is for neutral labels (counts, plain tags). */
  variant?: "soft" | "outline"
  dot?: boolean
  /** Optional content shown instead of the label text (the label still drives the tone). */
  children?: ReactNode
  className?: string
}

/** Soft tinted pill: h-22, radius 6, 12px/500, 6px dot. */
export function StatusTag({ label, tone, variant = "soft", dot = variant === "soft", children, className }: StatusTagProps) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-sm px-2 text-xs font-medium whitespace-nowrap",
        variant === "soft" ? toneClasses[tone ?? toneFor(label)] : "border border-line-2 text-ink-2",
        className,
      )}
    >
      {dot && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" />}
      {children ?? label}
    </span>
  )
}

/** A deal stage, always in its stage tone. */
export function StageTag({ stage, className }: { stage: Stage; className?: string }) {
  return <StatusTag label={stage} className={className} />
}
