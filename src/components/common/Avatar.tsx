import { cn } from "@/lib/utils"
import { avatarStyle, type AvatarTone } from "@/lib/status"
import { num } from "@/lib/format"

export type AvatarSize = 20 | 24 | 32 | 56

const sizeClass: Record<AvatarSize, string> = {
  20: "size-5 text-[9px]",
  24: "size-6 text-[10px]",
  32: "size-8 text-xs",
  56: "size-14 text-[19px]",
}

type AvatarProps = {
  initials: string
  tone: AvatarTone
  /** Full name, used as the accessible label. */
  name?: string
  size?: AvatarSize
  square?: boolean
  className?: string
}

/** Circle with initials in one of the 8 soft avatar tones. */
export function Avatar({ initials, tone, name, size = 24, square, className }: AvatarProps) {
  return (
    <span
      role={name ? "img" : undefined}
      aria-label={name}
      aria-hidden={name ? undefined : true}
      title={name}
      style={avatarStyle(tone)}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-semibold select-none",
        sizeClass[size],
        square ? (size === 56 ? "rounded-[14px]" : "rounded-[7px]") : "rounded-full",
        className,
      )}
    >
      {initials}
    </span>
  )
}

type Person = { initials: string; tone: AvatarTone; name?: string }

/** Overlapping avatars (−4px) with a 2px panel ring. Extra people collapse into a +N bubble. */
export function AvatarStack({ people, size = 24, max = 4, className }: { people: Person[]; size?: AvatarSize; max?: number; className?: string }) {
  const shown = people.slice(0, max)
  const extra = people.length - shown.length
  const label = people.map((p) => p.name).filter(Boolean).join(", ")
  return (
    <span role={label ? "img" : undefined} aria-label={label || undefined} className={cn("inline-flex items-center", className)}>
      {shown.map((p, i) => (
        <Avatar key={`${p.initials}-${i}`} {...p} name={undefined} size={size} className={cn("ring-2 ring-panel", i > 0 && "-ml-1")} />
      ))}
      {extra > 0 && (
        <span
          aria-hidden
          className={cn("-ml-1 inline-flex shrink-0 items-center justify-center rounded-full bg-hover font-semibold text-ink-2 ring-2 ring-panel num", sizeClass[size])}
        >
          +{num(extra)}
        </span>
      )}
    </span>
  )
}
