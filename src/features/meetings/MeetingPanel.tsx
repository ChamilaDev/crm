import { useState } from "react"
import { Link } from "react-router-dom"
import { Building2, Columns3, FileText, Mic, MoreHorizontal, Pencil, Video, X } from "lucide-react"
import { toast } from "sonner"
import { AiMark } from "@/components/common/AiCard"
import { Avatar } from "@/components/common/Avatar"
import { StatusTag } from "@/components/common/StatusTag"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { contacts, me, selectedMeeting, team, type Meeting } from "@/data/mock-data"
import type { AvatarTone } from "@/lib/status"
import { usdCompact } from "@/lib/format"
import { clock, dayLabel, kindLabel, linkedRecords, minutes } from "./model"

type Guest = { name: string; initials: string; tone: AvatarTone; sub: string; rsvp?: string }

const initialsOf = (name: string) => name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase()

/** Guests from the "who" line: known contacts get their record, "Internal" means the sales team. */
function guestsFor(m: Meeting): Guest[] {
  const organiser: Guest = { name: me.name, initials: me.initials, tone: me.tone, sub: "Organiser" }
  if (m.who === "Internal") return [organiser, ...team.filter((t) => t.id !== me.id).slice(0, 3).map((t) => ({ name: t.name, initials: t.initials, tone: t.tone, sub: t.role }))]
  const names = m.who.split(/,\s*/).map((n) => n.replace(/\s*\+\d+$/, ""))
  const guests = names.map((name): Guest => {
    const c = contacts.find((x) => x.name === name)
    return c ? { name, initials: c.initials, tone: c.tone, sub: c.title } : { name, initials: initialsOf(name), tone: 6, sub: "Guest" }
  })
  return [...guests, organiser]
}

export function MeetingPanel({ meeting, onClose }: { meeting: Meeting; onClose: () => void }) {
  const isSeed = meeting.id === "m10"
  const [record, setRecord] = useState(isSeed)
  const guests: Guest[] = isSeed ? selectedMeeting.guests : guestsFor(meeting)
  const { company, deal } = linkedRecords(meeting)
  const plus = meeting.who.match(/\+(\d+)$/)?.[1]
  const guestCount = guests.length + (plus ? Number(plus) : 0)
  const title = isSeed ? selectedMeeting.title : meeting.title
  const time = isSeed ? selectedMeeting.time : `${clock(meeting.start)} – ${clock(meeting.start + meeting.duration)} · ${minutes(meeting)} min · ${meeting.kind === "internal" ? "Room 2" : "Google Meet"}`

  return (
    <>
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-line pr-3 pl-5">
        <StatusTag label="Selected" tone="accent" className="num">{isSeed ? selectedMeeting.when : `${dayLabel(meeting)} · ${clock(meeting.start)}`}</StatusTag>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon-sm" aria-label="Edit meeting" onClick={() => toast("Edit meeting", { description: "Calendar editing syncs from Google in the full product." })}><Pencil /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="More actions" onClick={() => toast("Meeting options", { description: "Duplicate, reschedule and cancel aren’t in this demo." })}><MoreHorizontal /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Close meeting details" onClick={onClose}><X /></Button>
        </div>
      </div>

      <div className="flex flex-col gap-[18px] p-5">
        <div>
          <h2 className="text-[17px] leading-6">{title}</h2>
          <p className="num mt-1 text-[12.5px] text-ink-2">{time}</p>
          {!isSeed && <StatusTag label={kindLabel[meeting.kind]} variant="outline" className="mt-2 h-5 text-[11px]" />}
        </div>

        {meeting.kind !== "internal" && (
          <Button className="h-9" onClick={() => toast("Opening Google Meet", { description: title })}><Video /> Join Google Meet</Button>
        )}

        <section aria-labelledby="mt-guests">
          <h3 id="mt-guests" className="caps mb-2.5">Guests · <span className="num">{guestCount}</span></h3>
          <ul className="flex flex-col gap-2.5">
            {guests.map((g) => (
              <li key={g.name} className="flex items-center gap-2.5">
                <Avatar initials={g.initials} tone={g.tone} size={24} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium">{g.name}</p>
                  <p className="truncate text-[11.5px] leading-4 text-ink-3">{g.sub}</p>
                </div>
                {g.rsvp && <StatusTag label={g.rsvp} tone={g.rsvp === "Yes" ? "green" : g.rsvp === "No" ? "red" : "amber"} dot={false} className="h-5 text-[11px]" />}
              </li>
            ))}
            {plus && <li className="pl-[34px] text-[11.5px] text-ink-3">+{plus} more from {company?.name ?? "their team"}</li>}
          </ul>
        </section>

        {isSeed && (
          <>
            <hr className="border-line" />
            <section aria-labelledby="mt-prep" className="ai-border rounded-lg p-3.5">
              <div className="flex items-center gap-2">
                <AiMark size={20} />
                <h3 id="mt-prep">Prep brief</h3>
              </div>
              <p className="mt-2 text-[12.5px] text-ink-2">
                Megan flagged two DPA clauses: <b className="font-semibold text-ink">EU data residency</b> (§4.2) and <b className="font-semibold text-ink">sub-processor notice</b> (§7). Both are covered by the EU hosting add-on.
              </p>
              <div className="mt-3 flex flex-col gap-1.5">
                <p className="text-[11.5px] font-medium">Goal for this call</p>
                <p className="text-[12.5px]">{selectedMeeting.goal}</p>
              </div>
            </section>
          </>
        )}

        {(isSeed || deal || company) && (
          <section aria-labelledby="mt-linked">
            <h3 id="mt-linked" className="caps mb-2.5">Linked</h3>
            <ul className="flex flex-col gap-2">
              {deal && (
                <li>
                  <Link to="/deals" className="flex items-center gap-2.5 rounded-md bg-sunken px-3 py-2.5 hover:bg-hover">
                    <Columns3 className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />
                    <span className="flex-1 truncate text-[12.5px]">{deal.name}</span>
                    <span className="num text-[12.5px] font-medium">{usdCompact(deal.value)}</span>
                  </Link>
                </li>
              )}
              {!deal && company && (
                <li>
                  <Link to={`/companies?company=${company.id}`} className="flex items-center gap-2.5 rounded-md bg-sunken px-3 py-2.5 hover:bg-hover">
                    <Building2 className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />
                    <span className="flex-1 truncate text-[12.5px]">{company.name}</span>
                  </Link>
                </li>
              )}
              {isSeed && (
                <li>
                  <button type="button" onClick={() => toast("Downloading", { description: "DPA_redlines_MA.pdf" })} className="flex w-full items-center gap-2.5 rounded-md bg-sunken px-3 py-2.5 text-left hover:bg-hover">
                    <FileText className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />
                    <span className="flex-1 truncate text-[12.5px]">DPA_redlines_MA.pdf</span>
                    <span className="text-[11.5px] text-ink-3">412 KB</span>
                  </button>
                </li>
              )}
            </ul>
          </section>
        )}

        <div className="flex items-center justify-between gap-3 rounded-md bg-sunken px-3 py-2.5">
          <div className="flex items-center gap-2.5">
            <Mic className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />
            <div>
              <label htmlFor={`rec-${meeting.id}`} className="text-[12.5px] font-medium">Record &amp; summarise</label>
              <p className="text-[11.5px] leading-4 text-ink-3">Notes land on the deal automatically</p>
            </div>
          </div>
          <Switch id={`rec-${meeting.id}`} checked={record} onCheckedChange={setRecord} />
        </div>
      </div>
    </>
  )
}
