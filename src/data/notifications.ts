// Top-bar notifications. Each one points at an event that already exists in mock-data.ts.
import type { Tone } from "@/lib/status"

export type Notification = {
  id: string
  kind: "email" | "meeting" | "workflow" | "ai"
  tone: Tone
  title: string
  body: string
  time: string
  to: string
  unread?: boolean
}

export const notifications: Notification[] = [
  { id: "n1", kind: "email", tone: "blue", title: "Daniel Osei replied", body: "Re: Legal review · Brightwell Health", time: "2h ago", to: "/inbox", unread: true },
  { id: "n2", kind: "meeting", tone: "accent", title: "Pinecrest · CIO deep-dive at 10:30", body: "Amara is bringing their CIO. Prep notes are ready.", time: "Today", to: "/meetings", unread: true },
  { id: "n3", kind: "workflow", tone: "red", title: "Workflow run failed", body: "Hand off won deals · Elmstead: Slack auth expired", time: "Yesterday", to: "/workflows/hand-off-won-deals", unread: true },
  { id: "n4", kind: "ai", tone: "green", title: "Upsell signal at Atlas Studio", body: "Seat usage hit 97% this month.", time: "Yesterday", to: "/companies" },
]
