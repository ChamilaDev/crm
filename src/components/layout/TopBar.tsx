import { Fragment, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { Bell, CalendarDays, Mail, Moon, PanelLeft, Search, Sparkles, Sun, Workflow, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { IconTile } from "@/components/common/IconTile"
import { Kbd } from "@/components/common/Kbd"
import { notifications as initial, type Notification } from "@/data/notifications"
import { useTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { breadcrumbFor } from "./nav"

const kindIcon: Record<Notification["kind"], LucideIcon> = { email: Mail, meeting: CalendarDays, workflow: Workflow, ai: Sparkles }

type TopBarProps = {
  onToggleSidebar: () => void
  /** Whether the sidebar is currently expanded (for aria-expanded). */
  sidebarExpanded: boolean
  onOpenSearch: () => void
}

function Notifications() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState(initial)
  const unread = items.filter((n) => n.unread).length

  const openItem = (n: Notification) => {
    setItems((xs) => xs.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))
    setOpen(false)
    navigate(n.to)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
          <Bell />
          {unread > 0 && <span aria-hidden className="absolute top-[7px] right-2 size-[7px] rounded-full bg-brand ring-2 ring-panel" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={6} className="w-[360px] gap-0 p-0">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="text-[13.5px]">Notifications</h2>
          <Button variant="ghost" size="sm" disabled={!unread} onClick={() => setItems((xs) => xs.map((x) => ({ ...x, unread: false })))}>
            Mark all as read
          </Button>
        </div>
        <ul className="p-1.5">
          {items.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => openItem(n)}
                className="flex w-full items-start gap-3 rounded-md px-2.5 py-2.5 text-left hover:bg-hover"
              >
                <IconTile icon={kindIcon[n.kind]} tone={n.tone} size={28} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className={cn("truncate text-[13px]", n.unread ? "font-medium text-ink" : "text-ink-2")}>{n.title}</span>
                    <span className="shrink-0 text-[11.5px] text-ink-3">{n.time}</span>
                  </span>
                  <span className="mt-0.5 block text-[12.5px] leading-[18px] text-ink-3">{n.body}</span>
                </span>
                <span aria-hidden className={cn("mt-2 size-1.5 shrink-0 rounded-full", n.unread ? "bg-brand" : "bg-transparent")} />
                {n.unread && <span className="sr-only">Unread</span>}
              </button>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

/** 52px bar inside the panel: sidebar toggle, breadcrumb, search, theme, notifications. */
export function TopBar({ onToggleSidebar, sidebarExpanded, onOpenSearch }: TopBarProps) {
  const { pathname } = useLocation()
  const { resolved, toggleTheme } = useTheme()
  const crumbs = breadcrumbFor(pathname)
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform)

  return (
    <header className="flex h-[52px] shrink-0 items-center gap-2.5 border-b border-line pr-4 pl-3 max-md:pr-2">
      <Button variant="ghost" size="icon" aria-label="Toggle sidebar" aria-expanded={sidebarExpanded} onClick={onToggleSidebar}>
        <PanelLeft />
      </Button>

      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex items-center gap-1.5 text-[13px] text-ink-3">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1
            return (
              <Fragment key={`${c}-${i}`}>
                {i > 0 && <li aria-hidden className="text-ink-4">/</li>}
                <li className={cn("truncate", last ? "font-medium text-ink" : "max-sm:hidden")} aria-current={last ? "page" : undefined}>
                  {c}
                </li>
              </Fragment>
            )
          })}
        </ol>
      </nav>

      <div className="flex-1" />

      <button
        type="button"
        onClick={onOpenSearch}
        aria-keyshortcuts={isMac ? "Meta+K" : "Control+K"}
        className="flex h-8 w-[260px] items-center gap-2 rounded-md border border-line bg-sunken pr-2 pl-2.5 text-[13px] text-ink-3 transition-colors hover:border-line-2 max-lg:w-[200px] max-md:hidden"
      >
        <Search className="size-3.5" strokeWidth={1.7} aria-hidden />
        <span className="flex-1 text-left">Search or jump to…</span>
        <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
        <Kbd>K</Kbd>
      </button>
      <Button variant="ghost" size="icon" className="md:hidden" aria-label="Search" onClick={onOpenSearch}>
        <Search />
      </Button>

      <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}>
        {resolved === "dark" ? <Sun /> : <Moon />}
      </Button>
      <Notifications />
    </header>
  )
}
