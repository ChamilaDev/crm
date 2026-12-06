import { useState } from "react"
import { Check, CheckSquare, Columns3, Download, FileText, Mail, Phone, Sparkles, Video, X, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "@/components/common/Avatar"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { ANY, ChipSelect } from "@/components/common/ChipSelect"
import { EmptyState } from "@/components/common/EmptyState"
import { Feed, FeedItem } from "@/components/common/FeedItem"
import { Money } from "@/components/common/Money"
import { Segmented } from "@/components/common/Segmented"
import { StageTag, StatusTag } from "@/components/common/StatusTag"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { activityCounts, activityWeek, memberById, mostActive, team } from "@/data/mock-data"
import { num } from "@/lib/format"
import { cn } from "@/lib/utils"
import { CallPlayer } from "./CallPlayer"
import { feed, type Activity, type ActivityType } from "./feed"

type Range = "today" | "week" | "month"
type Filter = "All" | ActivityType

const filterIcon: Record<Filter, LucideIcon | null> = { All: null, Emails: Mail, Calls: Phone, Meetings: Video, "Deal changes": Columns3, Notes: FileText, Tasks: CheckSquare }
const filters = Object.keys(activityCounts) as Filter[]

function Actor({ id }: { id: string }) {
  const m = memberById(id)
  return (
    <>
      <Avatar initials={m.initials} tone={m.tone} size={20} className="mr-1 inline-flex align-[-5px]" />
      <span className="font-medium">{m.name}</span>
    </>
  )
}

const muted = "text-ink-2"

function ActivityEntry({ a }: { a: Activity }) {
  const title = (content: React.ReactNode) => <p className="text-[12.5px] leading-5">{content}</p>
  switch (a.kind) {
    case "won":
      return (
        <FeedItem icon={Check} tone="green" meta={a.time} title={title(<><Actor id={a.member!} /> <span className={muted}>closed won</span> <span className="font-medium">{a.deal}</span> <span className={muted}>with</span> {a.company}</>)}>
          <div className="flex items-center gap-1.5">
            <StatusTag label="Won" />
            <Money value={a.value} className="text-[12.5px] font-medium text-ink" />
            <span className="text-[11.5px] text-ink-3">· {a.cycle}-day cycle</span>
          </div>
        </FeedItem>
      )
    case "email":
      return (
        <FeedItem
          icon={Mail}
          tone="blue"
          meta={a.time}
          title={title(<><Avatar initials={a.fromInitials} tone={a.fromTone} size={20} className="mr-1 inline-flex align-[-5px]" /><span className="font-medium">{a.from}</span> <span className={muted}>replied to</span> <span className="font-medium">{a.to}</span> <span className={muted}>· {a.subject}</span></>)}
        >
          <p className="-mt-0.5 text-[12.5px]">“{a.quote}”</p>
        </FeedItem>
      )
    case "call":
      return (
        <FeedItem icon={Phone} tone="violet" meta={a.time} title={title(<><Actor id={a.member!} /> <span className={muted}>called</span> <span className="font-medium">{a.contact}</span> <span className={muted}>· {a.company}</span></>)}>
          <CallPlayer start={a.elapsed} length={a.length} label={`call with ${a.contact}`} />
        </FeedItem>
      )
    case "stage":
      return (
        <FeedItem icon={Columns3} tone="accent" meta={a.time} title={title(<><Actor id={a.member!} /> <span className={muted}>moved</span> <span className="font-medium">{a.deal}</span> <span className={muted}>to</span> <StageTag stage={a.stage} className="h-5 align-[1px]" /></>)}>
          <p className="-mt-0.5 text-[11.5px] text-ink-3">{a.detail}</p>
        </FeedItem>
      )
    case "ai-tasks":
      return (
        <FeedItem icon={Sparkles} tone="amber" meta={a.time} title={title(<><span className="font-medium">Keel AI</span> <span className={muted}>created {a.tasks.length} tasks from</span> <span className="font-medium">{a.source}</span></>)}>
          <div className="flex flex-wrap gap-1.5">{a.tasks.map((t) => <StatusTag key={t} label={t} variant="outline" />)}</div>
        </FeedItem>
      )
    case "note":
      return (
        <FeedItem icon={FileText} meta={a.time} title={title(<><Actor id={a.member!} /> <span className={muted}>added a note on</span> <span className="font-medium">{a.record}</span></>)}>
          <p className="-mt-0.5 text-[12.5px]">{a.text}</p>
        </FeedItem>
      )
    case "lost":
      return (
        <FeedItem icon={X} tone="red" meta={a.time} title={title(<><Actor id={a.member!} /> <span className={muted}>marked</span> <span className="font-medium">{a.deal}</span> <span className={muted}>as lost · {a.company}</span></>)}>
          <p className="-mt-0.5 text-[11.5px] text-ink-3">{a.reason}</p>
        </FeedItem>
      )
  }
}

const dayLetters = ["M", "T", "W", "T", "F", "S", "S"]
const dayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

export function ActivitiesPage() {
  const [range, setRange] = useState<Range>("week")
  const [filter, setFilter] = useState<Filter>("All")
  const [member, setMember] = useState<string>(ANY)

  const unfiltered = filter === "All" && member === ANY
  const days = feed
    .filter((d) => range !== "today" || d.id === "today")
    .map((d) => ({ ...d, items: d.items.filter((a) => (filter === "All" || a.type === filter) && (member === ANY || a.member === member)) }))
    .filter((d) => d.items.length > 0)

  const stats: [string, string | number, string][] = [
    ["Emails sent", activityWeek.emails[0], String(activityWeek.emails[1])],
    ["Calls", activityWeek.calls[0], String(activityWeek.calls[1])],
    ["Meetings held", activityWeek.meetings[0], String(activityWeek.meetings[1])],
    ["Reply rate", activityWeek.replyRate[0], String(activityWeek.replyRate[1])],
  ]
  const maxDay = Math.max(...activityWeek.byDay)

  return (
    <div className="grid min-h-full xl:grid-cols-[minmax(0,1fr)_340px]">
      <main className="flex min-w-0 flex-col gap-4 px-7 pt-6 pb-10 max-md:px-4">
        <PageHeader
          title="Activities"
          description="Everything your team did, logged automatically from email, calendar and calls."
          actions={
            <>
              <Segmented<Range> label="Date range" value={range} onChange={setRange} options={[{ value: "today", label: "Today" }, { value: "week", label: "This week" }, { value: "month", label: "Month" }]} />
              <Button variant="secondary" onClick={() => toast("Export started", { description: "A CSV of this week’s activity will be emailed to you." })}><Download /> Export</Button>
            </>
          }
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <div role="group" aria-label="Activity type" className="flex flex-wrap gap-1.5">
            {filters.map((f) => {
              const Icon = filterIcon[f]
              const on = f === filter
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "inline-flex h-7 items-center gap-1.5 rounded-[7px] border px-2.5 text-[12.5px] font-medium transition-colors",
                    on ? "border-ink bg-ink text-panel" : "border-line-2 bg-panel text-ink-2 hover:bg-hover hover:text-ink",
                  )}
                >
                  {Icon && <Icon className="size-3.5" strokeWidth={1.7} aria-hidden />}
                  {f}
                  <span className={cn("num", on ? "opacity-70" : "text-ink-3")}>{num(activityCounts[f])}</span>
                </button>
              )
            })}
          </div>
          <span className="flex-1" />
          <ChipSelect label="Team member" value={member} onChange={setMember} anyLabel="Everyone" options={team.map((m) => ({ value: m.id, label: m.name }))} />
        </div>

        <Card className="px-5 pt-1 pb-2">
          {days.length === 0 ? (
            <EmptyState icon={filterIcon[filter] ?? Sparkles} title="No activity matches" description={`Nothing logged for ${filter === "All" ? "this filter" : filter.toLowerCase()}${member === ANY ? "" : ` by ${memberById(member).name}`} in this range.`} />
          ) : (
            days.map((d, i) => (
              <section key={d.id} aria-label={d.label} className={cn(i > 0 && "mt-1 border-t border-line")}>
                <div className="flex items-center justify-between pt-3.5 pb-3">
                  <h2 className="caps">{d.label}</h2>
                  <span className="text-[11.5px] text-ink-3">{unfiltered ? `${d.total} activities` : `${d.items.length} shown`}</span>
                </div>
                <Feed className="pb-2">{d.items.map((a) => <ActivityEntry key={a.id} a={a} />)}</Feed>
              </section>
            ))
          )}
        </Card>
      </main>

      <aside aria-label="Activity summary" className="flex flex-col gap-4 border-line bg-sunken p-5 max-xl:border-t xl:border-l">
        <Card>
          <CardHeader title="This week" actions={<span className="text-[11.5px] text-ink-3">vs last week</span>} />
          <CardBody>
            <dl className="grid grid-cols-2 gap-3.5">
              {stats.map(([label, value, delta]) => (
                <div key={label}>
                  <dt className="label-xs">{label}</dt>
                  <dd className="num text-[20px] leading-7 font-semibold">{typeof value === "number" ? num(value) : value}</dd>
                  <dd className={cn("num text-[11.5px] font-medium", delta.startsWith("−") ? "text-red" : "text-green")}>{delta}</dd>
                </div>
              ))}
            </dl>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="By day" />
          <CardBody>
            <div className="flex h-[120px] items-end gap-2.5">
              {activityWeek.byDay.map((v, i) => {
                const weekend = i >= 5
                return (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1.5" title={`${dayNames[i]}: ${v}`}>
                    <div className={cn("w-full rounded-[5px]", weekend ? "bg-line-2" : "bg-brand", !weekend && v !== maxDay && "opacity-85")} style={{ height: (v / maxDay) * 96 }} />
                    <span aria-hidden className="text-[11.5px] text-ink-3">{dayLetters[i]}</span>
                  </div>
                )
              })}
            </div>
            <table className="sr-only">
              <caption>Activities by day this week</caption>
              <tbody>{activityWeek.byDay.map((v, i) => <tr key={i}><th scope="row">{dayNames[i]}</th><td>{v}</td></tr>)}</tbody>
            </table>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Most active" />
          <CardBody>
            <ol className="flex flex-col gap-3">
              {mostActive.map(([id, count]) => {
                const m = memberById(id)
                return (
                  <li key={id} className="flex items-center gap-2.5">
                    <Avatar initials={m.initials} tone={m.tone} size={24} />
                    <span className="flex-1 text-[12.5px]">{m.name}</span>
                    <span className="num text-[12.5px] font-medium">{count}</span>
                  </li>
                )
              })}
            </ol>
          </CardBody>
        </Card>
      </aside>
    </div>
  )
}
