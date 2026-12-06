import { Link } from "react-router-dom"
import { ChevronRight, Video } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { AvatarStack } from "@/components/common/Avatar"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { memberById, todayMeetings } from "@/data/mock-data"
import { cn } from "@/lib/utils"

/** "10:30 – 11:15" → minutes */
const minutes = (range: string) => {
  const [a, b] = range.split("–").map((t) => t.trim().split(":").map(Number))
  return b[0] * 60 + b[1] - (a[0] * 60 + a[1])
}
const total = todayMeetings.reduce((s, m) => s + minutes(m.time), 0)
const duration = `${Math.floor(total / 60)}h ${total % 60}m`

export function TodayMeetings() {
  return (
    <Card className="lg:col-span-5">
      <CardHeader
        title="Today"
        description={`${todayMeetings.length} meetings · ${duration}`}
        actions={
          <Button variant="ghost" size="sm" asChild>
            <Link to="/meetings">Calendar <ChevronRight /></Link>
          </Button>
        }
      />
      <CardBody>
        <ul className="flex flex-col gap-2">
          {todayMeetings.map((m) => (
            <li
              key={m.title}
              aria-current={m.current ? "true" : undefined}
              className={cn("flex items-center gap-3 rounded-[10px] border px-3 py-2.5", m.current ? "border-accent-line bg-accent-soft" : "border-line")}
            >
              <span aria-hidden className="w-[3px] self-stretch rounded-[2px]" style={{ background: m.color }} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] leading-[18px] font-medium">
                  {m.title}
                  {m.current && <span className="sr-only"> (up next)</span>}
                </p>
                <p className="num text-[11.5px] leading-4 text-ink-2">{m.time} · {m.where}</p>
              </div>
              {m.current ? (
                <Button size="sm" onClick={() => toast(`Joining ${m.title}`, { description: `${m.where} links don’t open in the demo.` })}>
                  <Video /> Join
                </Button>
              ) : (
                <AvatarStack people={m.people.map(memberById)} size={20} />
              )}
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  )
}
