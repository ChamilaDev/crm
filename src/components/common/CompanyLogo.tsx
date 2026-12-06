import { cn } from "@/lib/utils"

type CompanyLogoProps = {
  name: string
  /** Brand colour from mock data (the one place a raw colour is allowed). */
  color: string
  size?: 20 | 24 | 30 | 40
  /** Set when the logo is the only thing naming the company. Decorative otherwise. */
  labelled?: boolean
  className?: string
}

const sizeClass = {
  20: "size-5 rounded-[5px] text-[10px]",
  24: "size-6 rounded-md text-[11px]",
  30: "size-[30px] rounded-md text-[13px]",
  40: "size-10 rounded-md text-base",
} as const

/** Rounded square in the company's brand colour with its initial in white. */
export function CompanyLogo({ name, color, size = 24, labelled, className }: CompanyLogoProps) {
  return (
    <span
      role={labelled ? "img" : undefined}
      aria-label={labelled ? name : undefined}
      aria-hidden={labelled ? undefined : true}
      style={{ background: color }}
      className={cn("inline-flex shrink-0 items-center justify-center font-bold text-on-accent select-none", sizeClass[size], className)}
    >
      {name.charAt(0)}
    </span>
  )
}
