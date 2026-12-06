import { useState, type KeyboardEvent, type ReactNode } from "react"
import { AtSign, CalendarCheck, Mail, Paperclip, Phone, Sparkles, StickyNote } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Segmented } from "@/components/common/Segmented"
import { me, team } from "@/data/mock-data"

export type ComposerMode = "note" | "email" | "call" | "task"
export type EmailDraft = { subject: string; body: string }
export type NewTask = { title: string; due: string; assignee: string }
export type ComposerOutput =
  | { kind: "note"; text: string }
  | { kind: "email"; subject: string; body: string }
  | { kind: "call"; outcome: string; minutes: number; text: string }

type ComposerProps = {
  contactName: string
  contactEmail: string
  mode: ComposerMode
  onModeChange: (m: ComposerMode) => void
  email: EmailDraft
  onEmailChange: (d: EmailDraft) => void
  onDraftEmail: () => void
  onSave: (out: ComposerOutput) => void
  onCreateTask: (t: NewTask) => void
}

const bare = "min-h-[76px] resize-none rounded-none border-0 bg-transparent px-3.5 py-3 shadow-none focus-visible:ring-0"
const outcomes = ["Connected", "Left voicemail", "No answer"] as const
const dues = ["Today", "Tomorrow", "Dec 11", "Next week"] as const

function Footer({ tools, submit }: { tools?: ReactNode; submit: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-line px-2.5 py-2">
      <div className="flex items-center gap-0.5">{tools}</div>
      {submit}
    </div>
  )
}

const attach = () => toast("Attachments", { description: "File uploads aren’t available in the demo." })

export function Composer({ contactName, contactEmail, mode, onModeChange, email, onEmailChange, onDraftEmail, onSave, onCreateTask }: ComposerProps) {
  const first = contactName.split(" ")[0]
  const [note, setNote] = useState("")
  const [call, setCall] = useState<{ outcome: string; minutes: string; text: string }>({ outcome: "Connected", minutes: "15", text: "" })
  const [task, setTask] = useState<NewTask>({ title: "", due: "Tomorrow", assignee: me.id })

  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault()
    if (mode === "note" && note.trim()) {
      onSave({ kind: "note", text: note.trim() })
      setNote("")
    } else if (mode === "email" && email.body.trim()) {
      onSave({ kind: "email", subject: email.subject.trim() || "(no subject)", body: email.body.trim() })
      onEmailChange({ subject: "", body: "" })
    } else if (mode === "call") {
      onSave({ kind: "call", outcome: call.outcome, minutes: Number(call.minutes) || 0, text: call.text.trim() })
      setCall({ outcome: "Connected", minutes: "15", text: "" })
    } else if (mode === "task" && task.title.trim()) {
      onCreateTask({ ...task, title: task.title.trim() })
      setTask((t) => ({ ...t, title: "" }))
    }
  }

  // ⌘/Ctrl + Enter submits from any field.
  const onKeyDown = (e: KeyboardEvent<HTMLFormElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit(e)
  }

  return (
    <form onSubmit={submit} onKeyDown={onKeyDown} className="rounded-lg border border-line bg-panel shadow-xs" aria-label="Add to timeline">
      <div className="border-b border-line px-2.5 py-2">
        <Segmented<ComposerMode>
          label="Composer type"
          value={mode}
          onChange={onModeChange}
          options={[
            { value: "note", label: "Note", icon: StickyNote },
            { value: "email", label: "Email", icon: Mail },
            { value: "call", label: "Log call", icon: Phone },
            { value: "task", label: "Task", icon: CalendarCheck },
          ]}
        />
      </div>

      {mode === "note" && (
        <>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write a note, @mention a teammate…" aria-label="Note" className={bare} />
          <Footer
            tools={
              <>
                <Button type="button" variant="ghost" size="icon" aria-label="Mention a teammate" onClick={() => setNote((n) => `${n}${n && !n.endsWith(" ") ? " " : ""}@`)}><AtSign /></Button>
                <Button type="button" variant="ghost" size="icon" aria-label="Attach a file" onClick={attach}><Paperclip /></Button>
                <Button type="button" variant="ghost" size="icon" aria-label="Tidy up with Keel AI" onClick={() => toast("Keel AI", { description: "Write a few words first, then let Keel AI tidy them up." })}><Sparkles /></Button>
              </>
            }
            submit={<Button type="submit" size="sm" disabled={!note.trim()}>Save note</Button>}
          />
        </>
      )}

      {mode === "email" && (
        <>
          <div className="flex items-center gap-2 border-b border-line px-3.5 py-2 text-[12.5px]">
            <span className="text-ink-3">To</span>
            <span className="truncate">{contactName} <span className="text-ink-3">&lt;{contactEmail}&gt;</span></span>
          </div>
          <Input
            value={email.subject}
            onChange={(e) => onEmailChange({ ...email, subject: e.target.value })}
            placeholder="Subject"
            aria-label="Subject"
            className="h-9 rounded-none border-0 border-b border-line px-3.5 shadow-none focus-visible:ring-0"
          />
          <Textarea value={email.body} onChange={(e) => onEmailChange({ ...email, body: e.target.value })} placeholder={`Write to ${first}…`} aria-label="Email body" className={`${bare} min-h-[120px]`} />
          <Footer
            tools={
              <>
                <Button type="button" variant="ghost" size="icon" aria-label="Attach a file" onClick={attach}><Paperclip /></Button>
                <Button type="button" variant="ghost" size="sm" onClick={onDraftEmail}><Sparkles /> Draft with Keel AI</Button>
              </>
            }
            submit={<Button type="submit" size="sm" disabled={!email.body.trim()}>Send email</Button>}
          />
        </>
      )}

      {mode === "call" && (
        <>
          <div className="flex flex-wrap items-end gap-3 px-3.5 pt-3">
            <div className="flex flex-col gap-1">
              <span className="label-xs" id="call-outcome">Outcome</span>
              <Select value={call.outcome} onValueChange={(v) => setCall((c) => ({ ...c, outcome: v }))}>
                <SelectTrigger size="sm" aria-labelledby="call-outcome" className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>{outcomes.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <label className="flex flex-col gap-1">
              <span className="label-xs">Duration (min)</span>
              <Input type="number" min={0} inputMode="numeric" value={call.minutes} onChange={(e) => setCall((c) => ({ ...c, minutes: e.target.value }))} className="num h-8 w-24" />
            </label>
          </div>
          <Textarea value={call.text} onChange={(e) => setCall((c) => ({ ...c, text: e.target.value }))} placeholder="What did you talk about? Any next steps?" aria-label="Call notes" className={bare} />
          <Footer submit={<Button type="submit" size="sm">Log call</Button>} />
        </>
      )}

      {mode === "task" && (
        <>
          <div className="flex flex-col gap-3 px-3.5 py-3">
            <Input value={task.title} onChange={(e) => setTask((t) => ({ ...t, title: e.target.value }))} placeholder={`Follow up with ${first} about…`} aria-label="Task title" />
            <div className="flex flex-wrap gap-3">
              <div className="flex flex-col gap-1">
                <span className="label-xs" id="task-due">Due</span>
                <Select value={task.due} onValueChange={(v) => setTask((t) => ({ ...t, due: v }))}>
                  <SelectTrigger size="sm" aria-labelledby="task-due" className="w-36"><SelectValue /></SelectTrigger>
                  <SelectContent>{dues.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1">
                <span className="label-xs" id="task-assignee">Assignee</span>
                <Select value={task.assignee} onValueChange={(v) => setTask((t) => ({ ...t, assignee: v }))}>
                  <SelectTrigger size="sm" aria-labelledby="task-assignee" className="w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>{team.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <Footer submit={<Button type="submit" size="sm" disabled={!task.title.trim()}>Create task</Button>} />
        </>
      )}
    </form>
  )
}
