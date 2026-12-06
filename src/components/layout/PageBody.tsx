import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Standard page body inside the panel: padding 24px 28px 40px, vertical gap 20px. */
export function PageBody({ className, ...props }: ComponentProps<"main">) {
  return <main className={cn("flex flex-col gap-5 px-7 pt-6 pb-10 max-md:px-4", className)} {...props} />
}
