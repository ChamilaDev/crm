import { storage } from "@/data/mock-data"

export type Module = (typeof storage.modules)[number]

/** The three clean-up items behind storage.cleanup, and which module each one frees space in. */
export const cleanupItems = [
  { id: "dupes", label: "Duplicate email attachments", detail: "Same file attached to more than one email", size: 2.8, module: "Email attachments" },
  { id: "recordings", label: "Call recordings older than 18 months", detail: "Transcripts and AI summaries are kept", size: 2.1, module: "Call recordings" },
  // Deleted records sit in the recycle bin; most of that is files.
  { id: "bin", label: "Items already in the recycle bin", detail: "Deleted more than 7 days ago", size: 1.3, module: "Files & documents" },
] as const
export type CleanupId = (typeof cleanupItems)[number]["id"]

export const gb = (n: number) => `${n.toFixed(1)} GB`

/** Monthly growth across modules, from the "30-day growth" column. */
export const monthlyGrowth = storage.modules.reduce((s, m) => s + parseFloat(m.growth.replace("+", "")), 0)

/** "about 3 weeks left at current growth" */
export function runway(used: number): string {
  const weeks = ((storage.total - used) / monthlyGrowth) * 4.33
  if (weeks < 9) return `about ${Math.max(1, Math.round(weeks))} weeks left at current growth`
  return `about ${Math.round(weeks / 4.33)} months left at current growth`
}
