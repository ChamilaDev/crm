import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { StatusTag } from "@/components/common/StatusTag"
import { tasks, workspace } from "@/data/mock-data"
import { cn } from "@/lib/utils"

/** The five tasks shown on Home, in the design's order. */
const homeTaskIds = ["TSK-1182", "TSK-1190", "TSK-1191", "TSK-1187", "TSK-1194"]
const homeTasks = homeTaskIds.map((id) => tasks.find((t) => t.id === id)!)
const overdue = tasks.filter((t) => t.group === "Overdue" && !t.done).length

export function MyTasks() {
  const [done, setDone] = useState<Record<string, boolean>>(() => Object.fromEntries(homeTasks.map((t) => [t.id, !!t.done])))

  return (
    <Card className="lg:col-span-6">
      <CardHeader
        title="My tasks"
        description={`${workspace.counts.tasks} due today · ${overdue} overdue`}
        actions={
          <Button variant="ghost" size="sm" asChild>
            <Link to="/tasks">All tasks <ChevronRight /></Link>
          </Button>
        }
      />
      <CardBody className="pt-2.5">
        <ul className="flex flex-col gap-0.5">
          {homeTasks.map((t) => {
            const isDone = done[t.id]
            const id = `home-task-${t.id}`
            return (
              <li key={t.id} className="flex h-10 items-center gap-2.5">
                <Checkbox id={id} checked={isDone} onCheckedChange={(v) => setDone((d) => ({ ...d, [t.id]: v === true }))} />
                <label htmlFor={id} className={cn("min-w-0 flex-1 cursor-pointer truncate text-[12.5px] leading-[18px]", isDone && "text-ink-3 line-through")}>
                  {t.title}
                </label>
                {isDone ? (
                  <span className="text-[11.5px] text-ink-3">Done</span>
                ) : t.group === "Overdue" ? (
                  <StatusTag label="Overdue" className="h-5 text-[11px]" />
                ) : (
                  <span className="text-[11.5px] text-ink-3">{t.group}</span>
                )}
              </li>
            )
          })}
        </ul>
      </CardBody>
    </Card>
  )
}
