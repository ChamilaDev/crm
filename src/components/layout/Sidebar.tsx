import { useEffect, useState, type ReactNode } from "react"
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom"
import {
  Building2, Check, ChevronDown, ChevronsUpDown, CircleHelp, Kanban, LogOut, Monitor, Moon, Plus, Search, SquareCheckBig,
  Sun, User, UserPlus, type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { Avatar } from "@/components/common/Avatar"
import { Kbd } from "@/components/common/Kbd"
import { Meter } from "@/components/common/Meter"
import { me, storage, workspace } from "@/data/mock-data"
import { num } from "@/lib/format"
import { signOut } from "@/lib/session"
import { useTheme, type ThemePreference } from "@/lib/theme"
import { cn } from "@/lib/utils"
import { favourites, primaryNav, sections, settingsNav, type NavItem, type NavSection } from "./nav"

type SidebarProps = {
  /** 56px icon rail with tooltips instead of the full 240px sidebar. */
  rail?: boolean
  onOpenSearch: () => void
  /** Called after a nav link is followed (closes the phone Sheet). */
  onNavigate?: () => void
}

const newRecordItems: { label: string; icon: LucideIcon }[] = [
  { label: "Contact", icon: UserPlus },
  { label: "Company", icon: Building2 },
  { label: "Deal", icon: Kanban },
  { label: "Task", icon: SquareCheckBig },
]

const createRecord = (label: string) => toast(`New ${label.toLowerCase()}`, { description: "This demo workspace doesn’t save new records." })

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))

/** Keel mark: accent square with a white hull. */
export function KeelMark({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("inline-flex size-[26px] shrink-0 items-center justify-center rounded-[7px] bg-brand text-on-accent", className)}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M4 7h16l-4.5 7h-7z" fill="currentColor" />
        <path d="M12 14v6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  )
}

/** Wraps a rail control in a right-side tooltip; passes children through in the full sidebar. */
function RailTip({ rail, label, children }: { rail: boolean; label: ReactNode; children: ReactNode }) {
  if (!rail) return <>{children}</>
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>{label}</TooltipContent>
    </Tooltip>
  )
}

const itemBase = "flex h-8 items-center gap-2.5 rounded-md text-[13px] font-medium transition-colors"
const itemIdle = "text-ink-2 hover:bg-press hover:text-ink"
const itemOn = "bg-panel text-ink shadow-xs ring-1 ring-line"

function NavRow({ item, rail, onNavigate }: { item: NavItem; rail: boolean; onNavigate?: () => void }) {
  const { to, label, icon: Icon, count, hot } = item
  const { pathname } = useLocation()
  // Settings links to Data management but stays active on every /settings page.
  const section = to.startsWith("/settings") && pathname.startsWith("/settings")
  return (
    <RailTip rail={rail} label={count != null ? `${label} · ${num(count)}` : label}>
      <NavLink
        to={to}
        end={to === "/"}
        onClick={onNavigate}
        aria-label={rail ? label : undefined}
        className={({ isActive }) => cn(itemBase, rail ? "relative w-9 justify-center self-center" : "px-[9px]", isActive || section ? itemOn : itemIdle)}
      >
        <Icon className="size-4 shrink-0" strokeWidth={1.7} aria-hidden />
        {!rail && <span className="truncate">{label}</span>}
        {!rail && count != null && (
          <span className={cn("num ml-auto text-[11px] font-medium", hot ? "rounded-[5px] bg-brand px-[5px] leading-[17px] text-on-accent" : "text-ink-3")}>
            {num(count)}
          </span>
        )}
        {rail && hot && <span aria-hidden className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-brand ring-2 ring-bg" />}
      </NavLink>
    </RailTip>
  )
}

function SectionHeader({ label, open, onToggle, controls }: { label: string; open: boolean; onToggle: () => void; controls: string }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-controls={controls}
      className="mt-3.5 flex h-7 items-center justify-between rounded-md px-[9px] text-[11.5px] font-medium text-ink-3 hover:text-ink-2"
    >
      {label}
      <ChevronDown className={cn("size-3 transition-transform", !open && "-rotate-90")} strokeWidth={1.7} aria-hidden />
    </button>
  )
}

export function Sidebar({ rail = false, onOpenSearch, onNavigate }: SidebarProps) {
  const navigate = useNavigate()
  const { preference, setTheme } = useTheme()
  const [open, setOpen] = useState<Record<NavSection | "Favourites", boolean>>({ Records: true, Work: true, Insight: true, Favourites: true })
  const [newOpen, setNewOpen] = useState(false)

  // "C" opens the New record menu from anywhere outside a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "c" || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      if (document.querySelector("[role=dialog], [role=menu]")) return
      e.preventDefault()
      setNewOpen(true)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const toggle = (k: NavSection | "Favourites") => setOpen((o) => ({ ...o, [k]: !o[k] }))
  const top = primaryNav.filter((n) => !n.section)

  return (
    <nav aria-label="Main" className={cn("flex h-full flex-col gap-0.5 overflow-y-auto pt-3 pb-2.5 text-ink-2", rail ? "w-14 items-stretch px-2.5" : "w-60 px-2.5")}>
      {/* Workspace switcher */}
      <DropdownMenu>
        <RailTip rail={rail} label={`${workspace.name} · Keel ${workspace.plan}`}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={rail ? `Workspace: ${workspace.name}` : undefined}
              className={cn("flex h-10 shrink-0 items-center gap-[9px] rounded-[9px] text-left hover:bg-press", rail ? "justify-center" : "px-2")}
            >
              <KeelMark />
              {!rail && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] leading-[17px] font-semibold text-ink">{workspace.name}</span>
                    <span className="block truncate text-[11.5px] leading-4 text-ink-3">Keel · {workspace.plan}</span>
                  </span>
                  <ChevronsUpDown className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
        </RailTip>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel className="text-ink-3">Workspaces</DropdownMenuLabel>
          <DropdownMenuItem>
            <KeelMark className="size-5 rounded-[5px] [&_svg]:size-3" />
            {workspace.name}
            <Check className="ml-auto size-3.5" strokeWidth={1.7} />
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => toast("Workspaces", { description: "Creating workspaces isn’t part of the demo." })}>
            <Plus strokeWidth={1.7} /> Create workspace
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* New record + search */}
      <div className={cn("mt-1.5 mb-2.5 flex gap-1.5", rail && "flex-col items-center")}>
        <DropdownMenu open={newOpen} onOpenChange={setNewOpen}>
          <RailTip rail={rail} label={<span className="flex items-center gap-1.5">New record <Kbd>C</Kbd></span>}>
            <DropdownMenuTrigger asChild>
              {rail ? (
                <Button variant="secondary" size="icon" aria-label="New record" aria-keyshortcuts="C">
                  <Plus />
                </Button>
              ) : (
                <Button variant="secondary" className="flex-1 justify-start px-2.5 text-ink-2" aria-keyshortcuts="C">
                  <Plus /> New record
                  <Kbd className="ml-auto">C</Kbd>
                </Button>
              )}
            </DropdownMenuTrigger>
          </RailTip>
          <DropdownMenuContent align="start" side={rail ? "right" : "bottom"} className="w-48">
            {newRecordItems.map(({ label, icon: Icon }) => (
              <DropdownMenuItem key={label} onSelect={() => createRecord(label)}>
                <Icon strokeWidth={1.7} /> {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <RailTip rail={rail} label="Search">
          <Button variant="bordered" size="icon" aria-label="Search" onClick={onOpenSearch}>
            <Search />
          </Button>
        </RailTip>
      </div>

      {top.map((item) => (
        <NavRow key={item.to} item={item} rail={rail} onNavigate={onNavigate} />
      ))}

      {sections.map((s) => {
        const items = primaryNav.filter((n) => n.section === s)
        const id = `nav-${s.toLowerCase()}`
        return (
          <div key={s} className="flex flex-col gap-0.5">
            {rail ? (
              <hr className="mx-2 my-2.5 border-line-2" />
            ) : (
              <SectionHeader label={s} open={open[s]} onToggle={() => toggle(s)} controls={id} />
            )}
            {(rail || open[s]) && (
              <div id={id} className="flex flex-col gap-0.5">
                {items.map((item) => (
                  <NavRow key={item.to} item={item} rail={rail} onNavigate={onNavigate} />
                ))}
              </div>
            )}
          </div>
        )
      })}

      {/* Favourites */}
      <div className="flex flex-col gap-0.5">
        {rail ? (
          <hr className="mx-2 my-2.5 border-line-2" />
        ) : (
          <SectionHeader label="Favourites" open={open.Favourites} onToggle={() => toggle("Favourites")} controls="nav-favourites" />
        )}
        {(rail || open.Favourites) && (
          <div id="nav-favourites" className="flex flex-col gap-0.5">
            {favourites.map((f) => (
              <RailTip key={f.label} rail={rail} label={f.label}>
                <Link
                  to={f.to}
                  onClick={onNavigate}
                  aria-label={rail ? f.label : undefined}
                  className={cn(itemBase, itemIdle, rail ? "w-9 justify-center self-center" : "px-[9px]")}
                >
                  <span aria-hidden className="mx-[3px] size-[9px] shrink-0 rounded-[3px]" style={{ background: f.color }} />
                  {!rail && <span className="truncate">{f.label}</span>}
                </Link>
              </RailTip>
            ))}
          </div>
        )}
      </div>

      <div className="min-h-4 flex-1" />

      <NavRow item={settingsNav} rail={rail} onNavigate={onNavigate} />
      <RailTip rail={rail} label="Help & feedback">
        <button
          type="button"
          aria-label={rail ? "Help & feedback" : undefined}
          onClick={() => toast("Help & feedback", { description: "The help centre isn’t part of the demo." })}
          className={cn(itemBase, itemIdle, rail ? "w-9 justify-center self-center" : "px-[9px]")}
        >
          <CircleHelp className="size-4 shrink-0" strokeWidth={1.7} aria-hidden />
          {!rail && "Help & feedback"}
        </button>
      </RailTip>

      {/* Storage */}
      {!rail && (
        <Link
          to="/settings/data"
          onClick={onNavigate}
          className="my-2 block rounded-lg border border-line bg-panel p-3 shadow-xs transition-colors hover:border-line-2"
        >
          <div className="flex items-center justify-between">
            <p className="text-[12.5px] leading-[18px] font-semibold text-ink">Storage</p>
            <p className="num text-[11.5px] leading-4 text-ink-3">{storage.used} / {storage.total} GB</p>
          </div>
          <Meter value={storage.pct} tone="amber" label="Storage used" className="mt-2" />
          <p className="mt-2 text-[11.5px] leading-4 text-ink-2">You’re at {storage.pct}%. Clean up or upgrade.</p>
        </Link>
      )}

      {/* User */}
      <DropdownMenu>
        <RailTip rail={rail} label={me.name}>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={rail ? `Account: ${me.name}` : undefined}
              className={cn("flex h-11 shrink-0 items-center gap-[9px] rounded-[9px] text-left hover:bg-press", rail ? "justify-center" : "px-2")}
            >
              <Avatar initials={me.initials} tone={me.tone} size={32} />
              {!rail && (
                <>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] leading-[18px] font-medium text-ink">{me.name}</span>
                    <span className="block truncate text-[11.5px] leading-4 text-ink-3">{me.email}</span>
                  </span>
                  <ChevronsUpDown className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />
                </>
              )}
            </button>
          </DropdownMenuTrigger>
        </RailTip>
        <DropdownMenuContent align="start" side={rail ? "right" : "top"} className="w-56">
          <DropdownMenuLabel className="font-normal">
            <span className="block text-[13px] font-medium text-ink">{me.name}</span>
            <span className="block text-xs text-ink-3">{me.role}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => toast("Profile", { description: "Profile settings aren’t part of the demo." })}>
            <User strokeWidth={1.7} /> Profile
          </DropdownMenuItem>
          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <Sun strokeWidth={1.7} /> Theme
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-40">
              <DropdownMenuRadioGroup value={preference} onValueChange={(v) => setTheme(v as ThemePreference)}>
                <DropdownMenuRadioItem value="light"><Sun strokeWidth={1.7} /> Light</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="dark"><Moon strokeWidth={1.7} /> Dark</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="system"><Monitor strokeWidth={1.7} /> System</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => { signOut(); navigate("/login") }}>
            <LogOut strokeWidth={1.7} /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  )
}
