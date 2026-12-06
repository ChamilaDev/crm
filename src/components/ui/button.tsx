import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

/**
 * Keel button (DESIGN.md §4).
 * h-32 radius 8, 13px/500. `sm` = h-28 radius 7. Icon buttons are 32×32 (`icon`) or 28×28 (`icon-sm`).
 * Variants: primary (indigo + inner top highlight), secondary (panel + line-2 border + shadow-xs),
 * ghost (transparent, ink-2 → hover). `bordered` is the bordered icon button.
 * Focus uses the global accent :focus-visible outline from index.css.
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent text-[13px] leading-none font-medium whitespace-nowrap transition-colors select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:stroke-[1.7] [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        primary:
          "bg-brand text-on-accent shadow-xs inset-shadow-[0_1px_0_color-mix(in_srgb,var(--on-accent)_18%,transparent)] hover:bg-brand-hover",
        secondary:
          "border-line-2 bg-panel text-ink shadow-xs hover:bg-hover aria-expanded:bg-hover",
        ghost:
          "text-ink-2 hover:bg-hover hover:text-ink aria-expanded:bg-hover aria-expanded:text-ink",
        bordered:
          "border-line-2 bg-panel text-ink-2 hover:bg-hover hover:text-ink aria-expanded:bg-hover",
        destructive:
          "border-line-2 bg-panel text-red shadow-xs hover:bg-red-bg",
        link: "h-auto! px-0! text-accent-text underline-offset-4 hover:underline",
      },
      size: {
        default: "h-8 px-3 has-[>svg]:px-2.5",
        sm: "h-7 rounded-[7px] px-2.5 text-[12.5px] has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3.5",
        icon: "size-8",
        "icon-sm": "size-7 rounded-[7px] [&_svg:not([class*='size-'])]:size-3.5",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "primary",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
