// Builds the contact-detail profile: Daniel's full record from contact-detail.ts, or a short
// generic one made only from facts in the contact's mock-data row.
import { contactProfiles, type ContactProfile, type TimelineItem } from "@/data/contact-detail"
import { companyById, deals, memberById, type Contact } from "@/data/mock-data"
import { usd } from "@/lib/format"

const likeFrom = (activity: string): Extract<TimelineItem, { kind: "activity" }>["like"] => {
  const a = activity.toLowerCase()
  if (a.includes("email") || a.includes("reply")) return "email"
  if (a.includes("call")) return "call"
  if (a.includes("meeting") || a.includes("kickoff") || a.includes("demo")) return "meeting"
  return "note"
}

const relationshipFor = (c: Contact): ContactProfile["relationship"] => {
  if (c.lastActivityAlert) return { label: "Low", text: `${c.lastActivity}. A short call or a warm intro usually restarts the conversation.` }
  if (c.score >= 80) return { label: "Strong", text: `Engaged and responsive, with a lead score of ${c.score}. Keep momentum with a clear next step.` }
  if (c.score >= 60) return { label: "Medium", text: `Some engagement so far, lead score ${c.score}. A short, specific follow-up should move this forward.` }
  return { label: "Low", text: `Little engagement yet, lead score ${c.score}. Try a different channel or share something useful first.` }
}

export function profileFor(c: Contact): ContactProfile {
  const full = contactProfiles[c.id]
  if (full) return full

  const company = companyById(c.companyId)
  const owner = memberById(c.owner)
  const deal = deals.find((d) => d.companyId === c.companyId)
  const [label, when] = c.lastActivity.split(" · ")

  const timeline: TimelineItem[] = [
    { id: `${c.id}-last`, month: "Recent", time: when ?? "", kind: "activity", label, like: likeFrom(c.lastActivity) },
    ...(deal
      ? [{ id: `${c.id}-deal`, month: "Recent", time: `Close ${deal.close}`, kind: "activity", label: `${deal.name} is in ${deal.stage}`, detail: `${usd(deal.value)} · owned by ${memberById(deal.owner).name}`, like: "deal" } satisfies TimelineItem]
      : []),
    { id: `${c.id}-created`, month: "Earlier", time: "", kind: "activity", label: `Added to Keel by ${owner.name}`, detail: `Lifecycle set to ${c.lifecycle}`, like: "note" },
  ]

  return { location: company.hq, lists: [], relationship: relationshipFor(c), pastDeals: [], timeline }
}
