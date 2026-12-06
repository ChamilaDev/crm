// Inbox: folders, the open thread for each mail, and canned replies for the threads the mock data doesn't script.
import { contacts, inbox, openThread, type Contact, type Thread } from "@/data/mock-data"
import type { AvatarTone } from "@/lib/status"

export type Folder = "reply" | "sent" | "snoozed"
export type Tab = Folder | "all"
export type ReplyTone = "Friendly" | "Concise" | "Formal"
export const replyTones: ReplyTone[] = ["Friendly", "Concise", "Formal"]

export type MailItem = Thread & { folder: Folder }
export const initialMail = (): MailItem[] => inbox.map((t) => ({ ...t, folder: "reply" }))

export type Message = { from: string; initials: string; tone: AvatarTone; text: string; when: string }
export type ThreadContent = {
  subject: string
  participants: string
  earlier: Message[]
  fromEmail: string
  to: string
  body: string[]
  attachments: { name: string; size: string }[]
  suggestedReply: Record<ReplyTone, string>
}

export const contactFor = (t: Thread): Contact | undefined => contacts.find((c) => c.name === t.from)

/** t1 is fully scripted in the mock data; the others get a single message and short canned replies. */
export function threadContent(t: Thread): ThreadContent {
  const contact = contactFor(t)
  if (t.id === "t1") {
    return { ...openThread, fromEmail: contact?.email ?? "", to: "to you, Megan Abara", body: [...openThread.body] }
  }
  const first = t.from.split(" ")[0]
  return {
    subject: t.subject,
    participants: `${t.from}, you`,
    earlier: [],
    fromEmail: contact?.email ?? `${first.toLowerCase()}@example.com`,
    to: "to you",
    body: [`Hi Rhea,`, t.preview.replace(/…$/, "."), `Thanks,\n${first}`],
    attachments: [],
    suggestedReply: {
      Friendly: `Hi ${first}, thanks for reaching out. Let me pull that together and I’ll get back to you later today.`,
      Concise: `Thanks ${first}. On it, I’ll reply today.`,
      Formal: `Dear ${first}, thank you for your message. I will review this and respond in full later today.`,
    },
  }
}

/** The phrase Keel AI pulled from the calendar, highlighted inside the suggested reply. */
export const highlightPattern = /(Wed(?:nesday)? 9 Dec(?:ember)?, 15:00–15:30 UK(?: time)?)/
