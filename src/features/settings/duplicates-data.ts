import type { AvatarTone } from "@/lib/status"

export type Side = { name: string; email: string; initials: string; tone: AvatarTone }
export type DuplicatePair = { id: string; a: Side; b: Side; match: number; reason: string }

/** A short sample of the 38 suggested duplicates. */
export const duplicatePairs: DuplicatePair[] = [
  { id: "dp1", a: { name: "Daniel Osei", email: "daniel.osei@brightwell.health", initials: "DO", tone: 1 }, b: { name: "Dan Osei", email: "d.osei@brightwell.health", initials: "DO", tone: 1 }, match: 96, reason: "Same phone and company" },
  { id: "dp2", a: { name: "Grace Kim", email: "grace.kim@tidewater.energy", initials: "GK", tone: 1 }, b: { name: "Grace Kim", email: "gkim@tidewater.energy", initials: "GK", tone: 1 }, match: 93, reason: "Same name and domain" },
  { id: "dp3", a: { name: "Hana Sato", email: "hana@atlas.studio", initials: "HS", tone: 4 }, b: { name: "Hana Satō", email: "hana.sato@gmail.com", initials: "HS", tone: 4 }, match: 88, reason: "Same LinkedIn profile" },
  { id: "dp4", a: { name: "Liam Carter", email: "liam.carter@cobaltfreight.com", initials: "LC", tone: 2 }, b: { name: "William Carter", email: "liam.carter@cobalt-freight.com", initials: "WC", tone: 2 }, match: 84, reason: "Similar email" },
  { id: "dp5", a: { name: "Lucas Moreau", email: "lucas@solacehotels.com", initials: "LM", tone: 7 }, b: { name: "Lucas Moreau", email: "reservations@solacehotels.com", initials: "LM", tone: 7 }, match: 71, reason: "Same name and company" },
]
