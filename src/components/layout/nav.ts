// Sidebar navigation, breadcrumbs and command-palette pages share this one map.
import {
  Activity, Building2, CalendarDays, ChartColumn, House, Inbox, Kanban, Settings, Sparkles, SquareCheckBig,
  Users, Workflow, type LucideIcon,
} from "lucide-react"
import { contacts, me, workflow, workspace } from "@/data/mock-data"
import { sectionLabel } from "@/features/settings/sections"

export type NavSection = "Records" | "Work" | "Insight"

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  count?: number
  /** Accent count badge (Inbox). */
  hot?: boolean
  section?: NavSection
}

const c = workspace.counts

export const primaryNav: NavItem[] = [
  { to: "/", label: "Home", icon: House },
  { to: "/inbox", label: "Inbox", icon: Inbox, count: c.inbox, hot: true },
  { to: "/assistant", label: "Keel AI", icon: Sparkles },
  { to: "/contacts", label: "Contacts", icon: Users, count: c.contacts, section: "Records" },
  { to: "/companies", label: "Companies", icon: Building2, count: c.companies, section: "Records" },
  { to: "/deals", label: "Deals", icon: Kanban, count: c.deals, section: "Records" },
  { to: "/tasks", label: "Tasks", icon: SquareCheckBig, count: c.tasks, section: "Work" },
  { to: "/meetings", label: "Meetings", icon: CalendarDays, section: "Work" },
  { to: "/activities", label: "Activities", icon: Activity, section: "Insight" },
  { to: "/workflows", label: "Workflows", icon: Workflow, section: "Insight" },
  { to: "/analytics", label: "Analytics", icon: ChartColumn, section: "Insight" },
]

export const sections: NavSection[] = ["Records", "Work", "Insight"]

export const favourites = [
  { to: "/companies", label: "Enterprise · Q1 push", color: "var(--m1)" },
  { to: "/deals", label: "Renewals due in 60d", color: "var(--m3)" },
  { to: "/contacts", label: "Champions to nurture", color: "var(--m4)" },
] as const

export const settingsNav: NavItem = { to: "/settings/data", label: "Settings", icon: Settings }

/** Pages offered by the ⌘K palette. */
export const pageLinks: NavItem[] = [...primaryNav, settingsNav]

const firstName = me.name.split(" ")[0]
const workflowCrumb = (id: string) => (id === workflow.id ? "Hand off won deals" : "Workflow")

/** Breadcrumb trail for a path. The last entry is the current page. */
export function breadcrumbFor(pathname: string): string[] {
  const parts = pathname.split("/").filter(Boolean)
  const [first, second] = parts
  if (!first) return [`${firstName}’s workspace`, "Home"]

  switch (first) {
    case "contacts":
      return second ? ["Records", "Contacts", contacts.find((x) => x.id === second)?.name ?? "Contact"] : ["Records", "Contacts"]
    case "workflows":
      return second ? ["Insight", "Workflows", workflowCrumb(second)] : ["Insight", "Workflows"]
    case "settings":
      return ["Settings", sectionLabel(second) ?? "Data management"]
    default: {
      const item = primaryNav.find((n) => n.to === `/${first}`)
      if (!item) return ["Not found"]
      return item.section ? [item.section, item.label] : [item.label]
    }
  }
}
