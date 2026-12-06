import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { toneClasses, type Tone } from "@/lib/status"

export type TileTone = Tone | "neutral"

const tileTone = (tone: TileTone) =>
  tone === "neutral"
    ? "border-line bg-hover text-ink-2"
    : tone === "accent"
      ? "border-accent-line bg-accent-soft text-accent-text"
      : cn("border-transparent", toneClasses[tone])

const sizeClass = {
  24: "size-6 rounded-[7px] [&_svg]:size-3",
  28: "size-7 rounded-md [&_svg]:size-3.5",
  40: "size-10 rounded-[10px] [&_svg]:size-[18px]",
} as const

/** Tinted square holding an icon. Used by StatCard, FeedItem and EmptyState. */
export function IconTile({ icon: Icon, tone = "neutral", size = 28, className }: { icon: LucideIcon; tone?: TileTone; size?: keyof typeof sizeClass; className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex shrink-0 items-center justify-center border", tileTone(tone), sizeClass[size], className)}>
      <Icon strokeWidth={1.7} />
    </span>
  )
}
