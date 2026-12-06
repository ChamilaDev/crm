import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { Handshake, Link2, Mail, MoreHorizontal, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { AiMark } from "@/components/common/AiCard"
import { Avatar } from "@/components/common/Avatar"
import { StatusTag } from "@/components/common/StatusTag"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { contacts, deals, memberById, taskDetail, type Task } from "@/data/mock-data"
import { usdCompact } from "@/lib/format"
import type { Tone } from "@/lib/status"
import { cn } from "@/lib/utils"
import { PriorityFlag, TaskCheck } from "./parts"

export type ChecklistItem = { label: string; done: boolean }
export type Comment = { member: string; when: string; text: string }

type TaskDetailProps = {
  task: Task
  checklist: ChecklistItem[]
  comments: Comment[]
  onToggleDone: (done: boolean) => void
  onChecklist: (items: ChecklistItem[]) => void
  onComment: (text: string) => void
  onDelete: () => void
  onClose: () => void
}

function statusOf(task: Task): { label: string; tone: Tone } {
  if (task.done) return { label: "Done", tone: "green" }
  if (task.id === taskDetail.id) return { label: taskDetail.status, tone: "red" }
  if (task.group === "Overdue") return { label: "Overdue", tone: "red" }
  return { label: task.due === "Today" ? "Due today" : `Due ${task.due}`, tone: "blue" }
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[34px] items-center">
      <dt className="w-24 shrink-0 text-[12.5px] text-ink-3">{label}</dt>
      <dd className="flex min-w-0 items-center gap-2 text-[12.5px]">{children}</dd>
    </div>
  )
}

/** Right panel for one task: fields, description, AI source, checklist and comments. */
export function TaskDetail({ task, checklist, comments, onToggleDone, onChecklist, onComment, onDelete, onClose }: TaskDetailProps) {
  const [comment, setComment] = useState("")
  const [newItem, setNewItem] = useState("")
  const isSeed = task.id === taskDetail.id
  const assignee = memberById(task.assignee)
  const contact = isSeed ? contacts.find((c) => c.id === taskDetail.contactId) : contacts.find((c) => c.companyId === task.companyId)
  const deal = task.dealId ? deals.find((d) => d.id === task.dealId) : undefined
  const status = statusOf(task)
  const doneCount = checklist.filter((c) => c.done).length

  const submitComment = (e: FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) return
    onComment(comment.trim())
    setComment("")
  }
  const addItem = (e: FormEvent) => {
    e.preventDefault()
    if (!newItem.trim()) return
    onChecklist([...checklist, { label: newItem.trim(), done: false }])
    setNewItem("")
  }

  return (
    <>
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-line pr-3 pl-5">
        <span className="num text-[11.5px] text-ink-3">{task.id}</span>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon-sm" aria-label="Copy link to task" onClick={() => toast("Link copied", { description: `${task.id} · ${task.title}` })}><Link2 /></Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onDelete} variant="destructive"><Trash2 /> Delete task</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon-sm" aria-label="Close task details" onClick={onClose}><X /></Button>
        </div>
      </div>

      <div className="flex flex-col gap-[18px] p-5">
        <div className="flex items-start gap-2.5">
          <TaskCheck task={task} checked={!!task.done} onChange={onToggleDone} className="mt-[3px] size-[18px]" />
          <h2 className={cn("text-[17px] leading-6", task.done && "text-ink-3 line-through")}>{task.title}</h2>
        </div>

        <dl className="flex flex-col gap-0.5">
          <Field label="Status"><StatusTag label={status.label} tone={status.tone} /></Field>
          <Field label="Priority"><PriorityFlag priority={task.priority} /></Field>
          <Field label="Due">{isSeed ? taskDetail.due : task.due}</Field>
          <Field label="Assignee"><Avatar initials={assignee.initials} tone={assignee.tone} size={20} />{assignee.name}</Field>
          {contact && (
            <Field label="Contact">
              <Avatar initials={contact.initials} tone={contact.tone} size={20} />
              <Link to={`/contacts/${contact.id}`} className="hover:underline">{contact.name}</Link>
            </Field>
          )}
          {deal && (
            <Field label="Deal">
              <StatusTag label={deal.name} variant="outline" className="num">
                <Handshake className="size-3" strokeWidth={1.7} aria-hidden />
                {deal.name} · {usdCompact(deal.value)}
              </StatusTag>
            </Field>
          )}
        </dl>

        <hr className="border-line" />

        <section>
          <h3 className="caps mb-2">Description</h3>
          <p className="text-[12.5px] text-ink-2">{isSeed ? taskDetail.description : "No description yet."}</p>
        </section>

        {task.byAi && (
          <div className="ai-border rounded-lg px-3.5 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <AiMark size={20} />
              <span className="text-[11.5px] font-medium text-accent-text">Created by Keel AI</span>
              <span className="text-[11.5px] text-ink-3">from {isSeed ? taskDetail.aiSource : "recent emails and calls"}</span>
            </div>
            <Button variant="secondary" size="sm" className="mt-2.5 w-full" onClick={() => toast("Draft ready in Inbox", { description: task.title })}>
              <Mail /> {isSeed ? "Draft the email with order form attached" : "Draft it for me"}
            </Button>
          </div>
        )}

        <section>
          <h3 className="caps mb-2">Checklist {checklist.length > 0 && <span className="num font-normal text-ink-3">{doneCount}/{checklist.length}</span>}</h3>
          <ul className="flex flex-col gap-2">
            {checklist.map((item, i) => {
              const id = `chk-${task.id}-${i}`
              return (
                <li key={id} className="flex items-center gap-2.5 text-[12.5px]">
                  <Checkbox id={id} checked={item.done} onCheckedChange={(v) => onChecklist(checklist.map((c, j) => (j === i ? { ...c, done: v === true } : c)))} />
                  <label htmlFor={id} className={cn("cursor-pointer", item.done && "text-ink-3 line-through")}>{item.label}</label>
                </li>
              )
            })}
          </ul>
          <form onSubmit={addItem} className={checklist.length ? "mt-2" : undefined}>
            <Input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Add an item…" aria-label="Add checklist item" className="h-8 shadow-none" />
          </form>
        </section>

        <hr className="border-line" />

        <section>
          <h3 className="caps mb-2.5">Comments</h3>
          <ul className="flex flex-col gap-2.5">
            {comments.map((c, i) => {
              const m = memberById(c.member)
              return (
                <li key={i} className="flex items-start gap-2.5">
                  <Avatar initials={m.initials} tone={m.tone} size={24} />
                  <div className="min-w-0 flex-1 rounded-md bg-sunken px-3 py-2.5">
                    <p className="text-[11.5px] leading-4"><span className="font-medium">{m.name}</span> <span className="text-ink-3">· {c.when}</span></p>
                    <p className="mt-1 text-[12.5px]">{c.text}</p>
                  </div>
                </li>
              )
            })}
          </ul>
          <form onSubmit={submitComment} className="mt-2.5 flex gap-2">
            <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment…" aria-label="Write a comment" className="shadow-none" />
            {comment.trim() && <Button type="submit">Comment</Button>}
          </form>
        </section>
      </div>
    </>
  )
}
