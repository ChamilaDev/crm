// Contact detail data (from reference/ContactDetail.dc.html). Daniel Osei has the full record;
// other contacts get a short timeline built from their row in mock-data.ts (see features/contacts/timeline.ts).
import type { Stage } from "@/lib/status"

export type TimelineItem = { id: string; month: string; time: string } & (
  | { kind: "email"; actor: string; subject: string; body: string; direction: "in" | "out" }
  | { kind: "stage"; deal: string; from: Stage; to: Stage; detail: string }
  | { kind: "meeting"; title: string; summary: string[]; nextStep?: string }
  | { kind: "call"; meta: string; text: string }
  | { kind: "note"; author: string; text: string; mention?: string }
  | { kind: "task"; author: string; text: string }
  /** A touch we only know the type and time of (generic contacts). `like` drives the icon and tab filter. */
  | { kind: "activity"; label: string; detail?: string; like: "email" | "call" | "meeting" | "note" | "deal" }
)

export type TimelineKind = TimelineItem["kind"]

export type ContactProfile = {
  location: string
  source?: string
  linkedin?: string
  lists: { label: string; color: string }[]
  relationship: { label: "Strong" | "Medium" | "Low"; text: string }
  upcoming?: { title: string; meta: string }
  tabCounts?: { emails: number; calls: number; meetings: number; notes: number; files: number }
  /** Closed deals not on the open pipeline. */
  pastDeals: { name: string; value: number; stage: Stage; date: string }[]
  timeline: TimelineItem[]
}

export const contactProfiles: Record<string, ContactProfile> = {
  "daniel-osei": {
    location: "London, UK · 08:14 local",
    source: "Webinar · Mar 2025",
    linkedin: "/in/danielosei",
    lists: [
      { label: "Enterprise · Q1 push", color: "var(--m1)" },
      { label: "Champions to nurture", color: "var(--m4)" },
    ],
    relationship: {
      label: "Strong",
      text: "Replies within 4 hours on average and joined 6 of 6 meetings. The open DPA questions are the only blocker before signature.",
    },
    upcoming: { title: "Legal review call · Brightwell × Loomhaus", meta: "Wed 9 Dec · 15:00–15:30 · Daniel, Megan Abara, Rhea" },
    tabCounts: { emails: 48, calls: 9, meetings: 6, notes: 12, files: 7 },
    pastDeals: [{ name: "Pilot · Design Ops", value: 24000, stage: "Won", date: "Mar 14, 2025" }],
    timeline: [
      {
        id: "do-1", month: "December", time: "2h ago", kind: "email", direction: "in", actor: "Daniel Osei", subject: "Re: Order form v3",
        body: "Thanks Rhea, the seat count looks right. Megan has two comments on the DPA, mainly data residency for the EU team. Could we do a quick call with her on Wednesday?",
      },
      { id: "do-2", month: "December", time: "Dec 2", kind: "stage", deal: "Enterprise rollout", from: "Proposal", to: "Negotiation", detail: "by Rhea Kapoor · value updated to $186,000" },
      {
        id: "do-3", month: "November", time: "Nov 28 · 45 min", kind: "meeting", title: "Pricing walkthrough",
        summary: ["Agreed on 320 seats with a 3-year term and a 12% multi-year discount.", "Tom (CFO) wants invoicing split across two cost centres."],
        nextStep: "send the revised order form by Dec 4.",
      },
      { id: "do-4", month: "November", time: "Nov 21", kind: "call", meta: "12 min · Connected", text: "Walked through the SSO setup. Their IT wants SCIM provisioning before rollout." },
      { id: "do-5", month: "November", time: "Nov 18", kind: "note", author: "Sam Okoro", text: "Daniel is presenting Loomhaus to their board on Dec 12. He asked for a one-page ROI summary.", mention: "@Rhea" },
    ],
  },
}

/** The reply Keel AI drafts for Daniel's last email. */
export const draftReply = {
  subject: "Re: Order form v3",
  body: "Hi Daniel,\n\nGreat to hear the seat count works. Wednesday at 15:00 suits me for a call with Megan. I’ll bring our DPA lead so we can settle data residency for the EU team in one go.\n\nBest,\nRhea",
}

/** Members of the saved contact views, where a view can't be derived from the contact row. */
export const contactViewMembers = {
  recentlyAdded: ["jonas-berg", "omar-haddad", "chloe-bennett", "lucas-moreau"],
}
