import { Checkbox } from "@/components/ui/checkbox"
import type { Task } from "@/data/mock-data"
import { priorityColor, type Priority } from "@/lib/status"
import { cn } from "@/lib/utils"

/** Small pennant flag in the priority colour, followed by the word. */
export function PriorityFlag({ priority, className, showLabel = true }: { priority: Priority; className?: string; showLabel?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className="shrink-0">
        <path d="M1 9V1h6l-1.5 2.5L7 6H1" fill={priorityColor[priority]} />
      </svg>
      {showLabel ? priority : <span className="sr-only">{priority} priority</span>}
    </span>
  )
}

/** Round task checkbox. */
export function TaskCheck({ task, checked, onChange, className }: { task: Pick<Task, "title">; checked: boolean; onChange: (v: boolean) => void; className?: string }) {
  return (
    <Checkbox
      checked={checked}
      onCheckedChange={(v) => onChange(v === true)}
      aria-label={`Mark “${task.title}” ${checked ? "not done" : "done"}`}
      onClick={(e) => e.stopPropagation()}
      className={cn("rounded-full", className)}
    />
  )
}
