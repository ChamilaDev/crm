import { companies, deals, week, type Meeting, type MeetingKind } from "@/data/mock-data"

export const HOUR = 56
export const hours = Array.from({ length: week.endHour - week.startHour }, (_, i) => week.startHour + i)

export const kindLabel: Record<MeetingKind, string> = { customer: "Customer", renewal: "Renewal", internal: "Internal", intro: "Intro" }

/** 9.5 → "09:30" */
export const clock = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`
export const span = (m: Meeting) => `${clock(m.start)}–${clock(m.start + m.duration)}`
export const minutes = (m: Meeting) => Math.round(m.duration * 60)
export const dayLabel = (m: Meeting) => `${week.days[m.day][0]} ${week.days[m.day][1]} Dec`

/** Short events (30 min or less) show the title only. */
export const isShort = (m: Meeting) => m.duration <= 0.5

/** "Cobalt Freight · technical demo" → Cobalt Freight and its open deal, if any. */
export function linkedRecords(m: Meeting) {
  const company = companies.find((c) => m.title.toLowerCase().includes(c.name.split(" ")[0].toLowerCase()))
  const deal = company ? deals.find((d) => d.companyId === company.id) : undefined
  return { company, deal }
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]

/** Week label for an offset from the week of Mon 7 Dec 2026, e.g. "14 – 18 December 2026". */
export function weekLabel(offset: number): string {
  if (offset === 0) return week.label
  const mon = new Date(2026, 11, 7 + offset * 7)
  const fri = new Date(2026, 11, 11 + offset * 7)
  const sameMonth = mon.getMonth() === fri.getMonth()
  const sameYear = mon.getFullYear() === fri.getFullYear()
  const left = sameMonth ? `${mon.getDate()}` : `${mon.getDate()} ${MONTHS[mon.getMonth()]}${sameYear ? "" : ` ${mon.getFullYear()}`}`
  return `${left} – ${fri.getDate()} ${MONTHS[fri.getMonth()]} ${fri.getFullYear()}`
}
