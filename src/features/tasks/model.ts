import { CalendarDays, FileText, Mail, Phone, StickyNote, type LucideIcon } from "lucide-react"
import type { Task, TaskType } from "@/data/mock-data"

export const typeIcon: Record<TaskType, LucideIcon> = { mail: Mail, phone: Phone, calendar: CalendarDays, note: StickyNote, file: FileText }
export const typeLabel: Record<TaskType, string> = { mail: "Email", phone: "Call", calendar: "Meeting", note: "Note", file: "Document" }

export const groups = ["Overdue", "Today", "Tomorrow", "This week"] as const
export type Group = Task["group"]

/** "Call Liam Friday 3pm about pricing" → a phone task. */
export function guessType(text: string): TaskType {
  const t = text.toLowerCase()
  if (/\b(call|ring|phone)\b/.test(t)) return "phone"
  if (/\b(email|send|reply|share)\b/.test(t)) return "mail"
  if (/\b(book|meet|meeting|schedule|demo)\b/.test(t)) return "calendar"
  if (/\b(deck|doc|draft|build|write)\b/.test(t)) return "file"
  return "note"
}
