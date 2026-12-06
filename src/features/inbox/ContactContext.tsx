import { useState } from "react"
import { Link } from "react-router-dom"
import { CalendarDays, Check, Flag, Phone, UserRound, X, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "@/components/common/Avatar"
import { IconTile, type TileTone } from "@/components/common/IconTile"
import { StageTag } from "@/components/common/StatusTag"
import { Button } from "@/components/ui/button"
import { companyById, deals, memberById, openThread } from "@/data/mock-data"
import { usdCompact } from "@/lib/format"
import { contactFor, type MailItem } from "./model"

const detectedIcon: Record<string, { icon: LucideIcon; tone: TileTone }> = {
  calendar: { icon: CalendarDays, tone: "accent" },
  flag: { icon: Flag, tone: "amber" },
  check: { icon: Check, tone: "green" },
}

/** Daniel's stats come from the design; other senders show what their contact record knows. */
const danielStats: [string, string][] = [["Local time", "08:14 · London"], ["Avg. reply time", "3h 50m"], ["Emails", "48 · 21 opened"], ["Last meeting", "Nov 28"]]

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-[12.5px]">
      <dt className="text-ink-3">{label}</dt>
      <dd className="num truncate text-right">{value}</dd>
    </div>
  )
}

/** Right pane: who sent it, the linked deal and the actions Keel AI found in the email. */
export function ContactContext({ thread, onClose }: { thread: MailItem; onClose?: () => void }) {
  const contact = contactFor(thread)
  const company = contact ? companyById(contact.companyId) : undefined
  const deal = deals.find((d) => d.id === thread.dealId) ?? (contact ? deals.find((d) => d.companyId === contact.companyId) : undefined)
  const [done, setDone] = useState<string[]>([])
  const detected = thread.id === "t1" ? openThread.detected : []

  const stats: [string, string][] =
    thread.id === "t1"
      ? danielStats
      : contact
        ? [["Lifecycle", contact.lifecycle], ["Lead score", String(contact.score)], ["Last activity", contact.lastActivity], ["Owner", memberById(contact.owner).name]]
        : []

  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex flex-col items-start gap-2.5">
        <div className="flex w-full items-start justify-between">
          <Avatar initials={thread.initials} tone={thread.tone} size={56} className="size-12 text-[16px]" />
          {onClose && <Button variant="ghost" size="icon-sm" aria-label="Close contact details" onClick={onClose}><X /></Button>}
        </div>
        <div>
          <p className="font-semibold">{thread.from}</p>
          {contact && <p className="text-[12.5px] text-ink-2">{contact.title} · {company?.name}</p>}
        </div>
        <div className="flex gap-1.5">
          {contact ? (
            <Button variant="secondary" size="sm" asChild><Link to={`/contacts/${contact.id}`}><UserRound /> Open</Link></Button>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => toast("Contact created", { description: thread.from })}><UserRound /> Add contact</Button>
          )}
          <Button variant="secondary" size="sm" aria-label={`Call ${thread.from}`} onClick={() => toast(`Calling ${thread.from}`, { description: contact?.phone ?? "Dialer opens in the desktop app." })}><Phone /></Button>
          <Button variant="secondary" size="sm" aria-label={`Schedule a meeting with ${thread.from}`} onClick={() => toast("Booking link copied", { description: `Send it to ${thread.from.split(" ")[0]} to pick a time.` })}><CalendarDays /></Button>
        </div>
      </div>

      {stats.length > 0 && (
        <>
          <hr className="border-line" />
          <dl className="flex flex-col gap-2.5">{stats.map(([l, v]) => <Row key={l} label={l} value={v} />)}</dl>
        </>
      )}

      {deal && (
        <section aria-labelledby="ctx-deal" className="rounded-lg border border-line bg-panel p-3 shadow-xs">
          <h3 id="ctx-deal" className="caps">Deal</h3>
          <div className="mt-2 flex items-center justify-between gap-2">
            <p className="truncate text-[12.5px] font-medium">{deal.name}</p>
            <span className="num text-[12.5px] font-medium">{usdCompact(deal.value)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <StageTag stage={deal.stage} className="h-5 text-[11px]" />
            <span className="text-[11.5px] text-ink-3">Close {deal.close}</span>
          </div>
        </section>
      )}

      {detected.length > 0 && (
        <section aria-labelledby="ctx-detected" className="rounded-lg border border-line bg-panel p-3 shadow-xs">
          <h3 id="ctx-detected" className="caps">Detected in this email</h3>
          <ul className="mt-2.5 flex flex-col gap-2">
            {detected.map((d) => {
              const { icon, tone } = detectedIcon[d.icon] ?? detectedIcon.check
              const isDone = d.action === "Logged" || done.includes(d.label)
              return (
                <li key={d.label} className="flex items-center gap-2 text-[12.5px]">
                  <IconTile icon={icon} tone={tone} size={24} className="size-[22px] rounded-md" />
                  <span className="min-w-0 flex-1">{d.label}</span>
                  {isDone ? (
                    <span className="text-[11.5px] text-ink-3">{d.action === "Logged" ? "Logged" : d.action === "Book" ? "Booked" : "Added"}</span>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 px-1.5"
                      onClick={() => {
                        setDone((x) => [...x, d.label])
                        toast.success(d.action === "Book" ? "Meeting booked" : "Added to the deal", { description: d.action === "Book" ? "Wed 9 Dec · 15:00–15:30 UK with Megan Abara" : d.label })
                      }}
                    >
                      {d.action}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
