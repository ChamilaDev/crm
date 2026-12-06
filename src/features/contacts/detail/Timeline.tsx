import { ArrowRightLeft, CalendarDays, Kanban, Mail, PenLine, Phone, Reply, SquareCheckBig, StickyNote, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AiMark } from "@/components/common/AiCard"
import { Feed, FeedItem } from "@/components/common/FeedItem"
import type { TileTone } from "@/components/common/IconTile"
import { StageTag } from "@/components/common/StatusTag"
import type { TimelineItem } from "@/data/contact-detail"

const likeIcon: Record<Extract<TimelineItem, { kind: "activity" }>["like"], { icon: LucideIcon; tone: TileTone }> = {
  email: { icon: Mail, tone: "blue" },
  call: { icon: Phone, tone: "neutral" },
  meeting: { icon: CalendarDays, tone: "violet" },
  note: { icon: StickyNote, tone: "neutral" },
  deal: { icon: Kanban, tone: "accent" },
}

type TimelineProps = {
  items: TimelineItem[]
  onReply: (subject: string) => void
  onDraftReply: () => void
}

function Entry({ item, onReply, onDraftReply }: { item: TimelineItem } & Omit<TimelineProps, "items">) {
  const meta = item.time || undefined
  switch (item.kind) {
    case "email":
      return (
        <FeedItem
          icon={Mail}
          tone="blue"
          meta={meta}
          title={
            <p className="text-[12.5px] leading-[18px]">
              <b className="font-medium">{item.actor}</b> <span className="text-ink-2">{item.direction === "in" ? "replied to" : "sent"}</span>{" "}
              <b className="font-medium">{item.subject}</b>
            </p>
          }
        >
          <div className="rounded-[10px] border border-line bg-sunken px-3.5 py-3">
            <p className="text-[12.5px] leading-[18px] whitespace-pre-line text-ink">{item.body}</p>
            {item.direction === "in" && (
              <div className="mt-2.5 flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => onReply(item.subject)}><Reply /> Reply</Button>
                <Button variant="ghost" size="sm" onClick={onDraftReply}><PenLine /> Draft reply</Button>
              </div>
            )}
          </div>
        </FeedItem>
      )
    case "stage":
      return (
        <FeedItem
          icon={ArrowRightLeft}
          tone="green"
          meta={meta}
          title={
            <p className="flex flex-wrap items-center gap-1 text-[12.5px] leading-[18px]">
              <b className="font-medium">{item.deal}</b> <span className="text-ink-2">moved from</span> {item.from} <span className="text-ink-2">→</span>
              <StageTag stage={item.to} className="h-5" />
            </p>
          }
        >
          <p className="-mt-1 text-[11.5px] leading-4 text-ink-3">{item.detail}</p>
        </FeedItem>
      )
    case "meeting":
      return (
        <FeedItem icon={CalendarDays} tone="violet" meta={meta} title={<p className="text-[12.5px] leading-[18px]"><b className="font-medium">Meeting</b> <span className="text-ink-2">· {item.title}</span></p>}>
          <div className="ai-border rounded-[10px] px-3.5 py-3">
            <p className="flex items-center gap-2 text-[11.5px] font-medium text-accent-text"><AiMark size={20} className="size-[18px] rounded-[5px]" /> AI summary</p>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-[18px] text-[12.5px] leading-[18px] text-ink">
              {item.summary.map((s) => <li key={s}>{s}</li>)}
              {item.nextStep && <li><span className="font-medium">Next step:</span> {item.nextStep}</li>}
            </ul>
          </div>
        </FeedItem>
      )
    case "call":
      return (
        <FeedItem icon={Phone} meta={meta} title={<p className="text-[12.5px] leading-[18px]"><b className="font-medium">Call</b> <span className="text-ink-2">· {item.meta}</span></p>}>
          {item.text && <p className="-mt-1 text-[12.5px] leading-[18px]">{item.text}</p>}
        </FeedItem>
      )
    case "note":
      return (
        <FeedItem icon={StickyNote} tone="amber" meta={meta} title={<p className="text-[12.5px] leading-[18px]"><b className="font-medium">{item.author}</b> <span className="text-ink-2">added a note</span></p>}>
          <p className="-mt-1 text-[12.5px] leading-[18px] whitespace-pre-line">
            {item.text}
            {item.mention && <> <span className="font-medium text-accent-text">{item.mention}</span></>}
          </p>
        </FeedItem>
      )
    case "task":
      return (
        <FeedItem icon={SquareCheckBig} tone="accent" meta={meta} title={<p className="text-[12.5px] leading-[18px]"><b className="font-medium">{item.author}</b> <span className="text-ink-2">created a task</span></p>}>
          <p className="-mt-1 text-[12.5px] leading-[18px]">{item.text}</p>
        </FeedItem>
      )
    case "activity": {
      const { icon, tone } = likeIcon[item.like]
      return (
        <FeedItem icon={icon} tone={tone} meta={meta} title={<p className="text-[12.5px] leading-[18px] font-medium">{item.label}</p>}>
          {item.detail && <p className="-mt-1 text-[11.5px] leading-4 text-ink-3">{item.detail}</p>}
        </FeedItem>
      )
    }
  }
}

/** Activity feed grouped by month. */
export function Timeline({ items, onReply, onDraftReply }: TimelineProps) {
  const months = [...new Set(items.map((i) => i.month))]
  return (
    <div className="flex flex-col gap-5">
      {months.map((m) => (
        <section key={m} aria-label={m} className="flex flex-col gap-3">
          <h2 className="caps">{m}</h2>
          <Feed>
            {items.filter((i) => i.month === m).map((i) => (
              <Entry key={i.id} item={i} onReply={onReply} onDraftReply={onDraftReply} />
            ))}
          </Feed>
        </section>
      ))}
    </div>
  )
}
