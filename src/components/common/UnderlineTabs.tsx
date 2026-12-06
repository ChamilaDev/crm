import { useRef, type KeyboardEvent, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import { num } from "@/lib/format"

export type UnderlineTab<T extends string> = { value: T; label: string; count?: number }

type UnderlineTabsProps<T extends string> = {
  tabs: readonly UnderlineTab<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  /** Extra content after the tabs, e.g. a "+ New view" button. */
  trailing?: ReactNode
  className?: string
}

/** 13px/500 ink-3 tabs on a hairline; active = ink with a 2px ink underline. Optional count pills. */
export function UnderlineTabs<T extends string>({ tabs, value, onChange, label, trailing, className }: UnderlineTabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0
    if (!dir) return
    e.preventDefault()
    const next = (i + dir + tabs.length) % tabs.length
    refs.current[next]?.focus()
    onChange(tabs[next].value)
  }

  return (
    <div className={cn("flex items-center gap-5 border-b border-line", className)}>
      <div role="tablist" aria-label={label} className="flex gap-5">
        {tabs.map((t, i) => {
          const on = t.value === value
          return (
            <button
              key={t.value}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              role="tab"
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(t.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                "-mb-px inline-flex items-center gap-1.5 border-b-2 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors",
                on ? "border-ink text-ink" : "border-transparent text-ink-3 hover:text-ink-2",
              )}
            >
              {t.label}
              {t.count != null && <span className="num rounded-[5px] bg-hover px-[5px] text-[11px] leading-[17px] text-ink-3">{num(t.count)}</span>}
            </button>
          )
        })}
      </div>
      {trailing}
    </div>
  )
}
