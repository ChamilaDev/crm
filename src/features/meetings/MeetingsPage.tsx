import { useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight, Link2, Plus } from "lucide-react"
import { toast } from "sonner"
import { EmptyState } from "@/components/common/EmptyState"
import { Legend } from "@/components/common/Legend"
import { Segmented } from "@/components/common/Segmented"
import { PageHeader } from "@/components/layout/PageHeader"
import { SidePanel } from "@/components/layout/SidePanel"
import { Button } from "@/components/ui/button"
import { meetingColor, meetings, week, type Meeting, type MeetingKind } from "@/data/mock-data"
import { useLayoutMode } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { MeetingPanel } from "./MeetingPanel"
import { HOUR, clock, hours, isShort, kindLabel, span, weekLabel } from "./model"

type View = "day" | "week" | "month" | "list"

const legendKinds: MeetingKind[] = ["customer", "renewal", "internal", "intro"]

function EventBlock({ m, selected, onSelect }: { m: Meeting; selected: boolean; onSelect: () => void }) {
  const short = isShort(m)
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={`${m.title}, ${week.days[m.day][0]} ${span(m)}, ${m.who}, ${kindLabel[m.kind]}`}
      className={cn(
        "absolute right-1.5 left-1 overflow-hidden rounded-md border text-left transition-colors",
        short ? "py-1 pr-2 pl-[11px]" : "pt-1.5 pr-2 pb-1 pl-[11px]",
        selected ? "border-brand bg-brand text-on-accent shadow-pop" : "border-line-2 bg-panel shadow-xs hover:bg-hover",
      )}
      style={{ top: (m.start - week.startHour) * HOUR + 2, height: m.duration * HOUR - 4 }}
    >
      <span aria-hidden className={cn("absolute top-1 bottom-1 left-[3px] w-[3px] rounded-[2px]", selected && "bg-on-accent")} style={selected ? undefined : { background: meetingColor[m.kind] }} />
      <span className="block truncate text-[11.5px] leading-4 font-semibold">{m.title}</span>
      {!short && <span className={cn("num block truncate text-[11.5px] leading-4", selected ? "text-on-accent/80" : "text-ink-2")}>{span(m)} · {m.who}</span>}
    </button>
  )
}

function WeekGrid({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-line">
      <div className="grid min-w-[680px] grid-cols-[56px_repeat(5,minmax(0,1fr))]">
        <div className="border-b border-line bg-sunken" />
        {week.days.map(([d, n]) => (
          <div key={d} className="flex h-[52px] items-center gap-2 border-b border-l border-line bg-sunken px-3">
            <span className="text-[12.5px] text-ink-3">{d}</span>
            <span className="num text-[18px] font-semibold">{n}</span>
          </div>
        ))}

        <div aria-hidden>
          {hours.map((h, i) => (
            <div key={h} className="relative" style={{ height: HOUR }}>
              <span className={cn("num absolute right-2 text-[11.5px] text-ink-3", i === 0 ? "top-1" : "-top-2")}>{clock(h)}</span>
            </div>
          ))}
        </div>
        {week.days.map(([d, n], day) => (
          <div key={d} role="group" aria-label={`${d} ${n} December`} className="relative border-l border-line">
            {hours.map((h, i) => <div key={h} className={cn(i > 0 && "border-t border-line")} style={{ height: HOUR }} />)}
            {meetings.filter((m) => m.day === day).map((m) => (
              <EventBlock key={m.id} m={m} selected={m.id === selectedId} onSelect={() => onSelect(m.id)} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function MeetingList({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string) => void }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line">
      {week.days.map(([d, n], day) => {
        const items = meetings.filter((m) => m.day === day).sort((a, b) => a.start - b.start)
        return (
          <section key={d} aria-label={`${d} ${n} December`}>
            <h2 className="-mt-px flex h-10 items-center gap-2 border-y border-line bg-sunken px-4 text-[12.5px] font-semibold">
              {d} {n} Dec <span className="num text-[11.5px] font-normal text-ink-3">{items.length}</span>
            </h2>
            <ul>
              {items.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(m.id)}
                    aria-current={m.id === selectedId || undefined}
                    className={cn("flex h-12 w-full items-center gap-3 border-b border-line px-4 text-left hover:bg-hover", m.id === selectedId && "bg-accent-soft hover:bg-accent-soft")}
                  >
                    <span className="num w-24 shrink-0 text-[12.5px] text-ink-2">{span(m)}</span>
                    <span aria-hidden className="h-6 w-[3px] shrink-0 rounded-[2px]" style={{ background: meetingColor[m.kind] }} />
                    <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium">{m.title}</span>
                    <span className="w-44 truncate text-[12.5px] text-ink-2 max-md:hidden">{m.who}</span>
                    <span className="w-16 text-[11.5px] text-ink-3 max-sm:hidden">{kindLabel[m.kind]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export function MeetingsPage() {
  const wide = useLayoutMode() === "wide"
  const [view, setView] = useState<View>("week")
  const [offset, setOffset] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(meetings.find((m) => m.selected)?.id ?? null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const selected = meetings.find((m) => m.id === selectedId) ?? null

  const select = (id: string) => {
    setSelectedId(id)
    setSheetOpen(true)
  }

  return (
    <div className="flex min-h-full">
      <main className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-6 pb-10 max-md:px-4">
        <PageHeader
          title="Meetings"
          description={`${meetings.length} meetings next week · 11 with customers · 9h 45m on calls`}
          actions={
            <>
              <Button variant="secondary" onClick={() => toast.success("Booking link copied", { description: "Guests can pick any free 30-minute slot." })}><Link2 /> Booking link</Button>
              <Button onClick={() => toast("Schedule a meeting", { description: "Scheduling syncs with Google Calendar in the full product." })}><Plus /> Schedule</Button>
            </>
          }
        />

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => setOffset(0)}>Today</Button>
          <div className="flex">
            <Button variant="ghost" size="icon-sm" aria-label="Previous week" onClick={() => setOffset((o) => o - 1)}><ChevronLeft /></Button>
            <Button variant="ghost" size="icon-sm" aria-label="Next week" onClick={() => setOffset((o) => o + 1)}><ChevronRight /></Button>
          </div>
          <h2 aria-live="polite" className="num">{weekLabel(offset)}</h2>
          <span className="flex-1" />
          <div className="flex flex-wrap items-center gap-3">
            {legendKinds.map((k) => <Legend key={k} color={meetingColor[k]} label={kindLabel[k]} />)}
          </div>
          <Segmented<View>
            label="Calendar view"
            value={view}
            onChange={setView}
            className="ml-2"
            options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "list", label: "List" }]}
          />
        </div>

        {view === "week" && <WeekGrid selectedId={selectedId} onSelect={select} />}
        {view === "list" && <MeetingList selectedId={selectedId} onSelect={select} />}
        {(view === "day" || view === "month") && (
          <EmptyState
            icon={CalendarDays}
            title={`${view === "day" ? "Day" : "Month"} view isn’t in this demo`}
            description="Week and List show the same meetings."
            action={<Button variant="secondary" onClick={() => setView("week")}>Back to Week</Button>}
            className="rounded-lg border border-line"
          />
        )}
      </main>

      {selected ? (
        <SidePanel label="Meeting details" width={340} open={sheetOpen} onOpenChange={setSheetOpen} className="bg-panel">
          <MeetingPanel key={selected.id} meeting={selected} onClose={() => (wide ? setSelectedId(null) : setSheetOpen(false))} />
        </SidePanel>
      ) : (
        wide && (
          <aside aria-label="Meeting details" className="flex w-[340px] shrink-0 items-center border-l border-line">
            <EmptyState icon={CalendarDays} title="No meeting selected" description="Pick a meeting to see guests, prep notes and linked records." />
          </aside>
        )
      )}
    </div>
  )
}
