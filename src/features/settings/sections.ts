import { Bell, CreditCard, Database, KeyRound, Layers, Mail, Settings, ShieldCheck, UserRound, UsersRound, Columns3, Zap, type LucideIcon } from "lucide-react"

export type SettingsSection = { id: string; label: string; icon: LucideIcon; count?: number }

/** Settings sub-nav. Only "data" is built; the rest show an empty state. */
export const settingsGroups: { label: string; items: SettingsSection[] }[] = [
  {
    label: "Account",
    items: [
      { id: "profile", label: "Profile", icon: UserRound },
      { id: "email", label: "Email & calendar", icon: Mail },
      { id: "notifications", label: "Notifications", icon: Bell },
    ],
  },
  {
    label: "Workspace",
    items: [
      { id: "general", label: "General", icon: Settings },
      { id: "members", label: "Members & teams", icon: UsersRound, count: 24 },
      { id: "pipelines", label: "Pipelines & stages", icon: Columns3 },
      { id: "objects", label: "Objects & fields", icon: Layers },
      { id: "billing", label: "Billing & plan", icon: CreditCard },
      { id: "security", label: "Security", icon: ShieldCheck },
      { id: "data", label: "Data management", icon: Database },
    ],
  },
  {
    label: "Developers",
    items: [
      { id: "integrations", label: "Integrations", icon: Zap, count: 11 },
      { id: "api", label: "API keys & webhooks", icon: KeyRound },
    ],
  },
]

export const settingsSections = settingsGroups.flatMap((g) => g.items)
export const sectionLabel = (id: string | undefined) => settingsSections.find((s) => s.id === id)?.label
