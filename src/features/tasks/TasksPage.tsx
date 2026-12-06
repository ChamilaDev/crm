import { useEffect, useRef, useState, type FormEvent } from "react"
import { CalendarDays, ChevronDown, Columns3, CornerDownLeft, List, ListTree, Plus } from "lucide-react"
import { toast } from "sonner"
import { ANY, ChipSelect } from "@/components/common/ChipSelect"
import { Avatar } from "@/components/common/Avatar"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { EmptyState } from "@/components/common/EmptyState"
import { Kbd } from "@/components/common/Kbd"
import { Segmented } from "@/components/common/Segmented"
import { PageHeader } from "@/components/layout/PageHeader"
import { SidePanel } from "@/components/layout/SidePanel"
import { Button } from "@/components/ui/button"
import { companyById, contacts, me, memberById, taskDetail, tasks as seedTasks, workspace, type Task, type TaskType } from "@/data/mock-data"
import { priorityColor, type Priority } from "@/lib/status"
import { useLayoutMode } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { TaskDetail, type ChecklistItem, type Comment } from "./TaskDetail"
import { groups, guessType, typeIcon, typeLabel, type Group } from "./model"
import { PriorityFlag, TaskCheck } from "./parts"

type View = "list" | "board" | "calendar"
type Scope = "mine" | "created" | "team"

const priorities = Object.keys(priorityColor) as Priority[]
const types = Object.keys(typeIcon) as TaskType[]

/** Typing target: don't steal T while someone is writing. */
const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName) || el.getAttribute("role") === "combobox")

let nextId = 1200

type RowProps = { task: Task; selected: boolean; onSelect: () => void; onToggle: (v: boolean) => void }

function TaskRow({ task, selected, onSelect, onToggle }: RowProps) {
  const Icon = typeIcon[task.type]
  const company = task.companyId ? companyById(task.companyId) : undefined
  const owner = memberById(task.assignee)
  const late = task.group === "Overdue" && !task.done
  return (
    <li
      onClick={onSelect}
      className={cn("flex h-[52px] cursor-pointer items-center gap-3 border-b border-line px-4 hover:bg-hover", selected && "bg-accent-soft hover:bg-accent-soft")}
    >
      <TaskCheck task={task} checked={!!task.done} onChange={onToggle} />
      <Icon className="size-3.5 shrink-0 text-ink-3" strokeWidth={1.7} aria-label={typeLabel[task.type]} />
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onSelect() }}
        aria-current={selected || undefined}
        className={cn("min-w-0 flex-1 truncate text-left text-[12.5px] font-medium", task.done && "font-normal text-ink-3 line-through")}
      >
        {task.title}
      </button>
      <span className="flex w-40 items-center gap-1.5 text-[11.5px] text-ink-2 max-lg:hidden">
        {company && <><CompanyLogo name={company.name} color={company.color} size={20} className="size-[18px] rounded-[5px] text-[9px]" /><span className="truncate">{company.name}</span></>}
      </span>
      <PriorityFlag priority={task.priority} className="w-20 text-[11.5px] text-ink-2 max-sm:w-auto" />
      <span className={cn("w-14 text-[11.5px] max-sm:hidden", late ? "font-medium text-red" : "text-ink-2")}>{task.due}</span>
      <Avatar initials={owner.initials} tone={owner.tone} name={owner.name} size={20} />
    </li>
  )
}

function TaskCard({ task, selected, onSelect, onToggle }: RowProps) {
  const company = task.companyId ? companyById(task.companyId) : undefined
  const owner = memberById(task.assignee)
  return (
    <li
      onClick={onSelect}
      className={cn("flex cursor-pointer flex-col gap-2 rounded-[10px] border border-line bg-panel p-3 shadow-xs hover:border-line-2", selected && "border-accent-line bg-accent-soft")}
    >
      <div className="flex items-start gap-2">
        <TaskCheck task={task} checked={!!task.done} onChange={onToggle} className="mt-px" />
        <button type="button" onClick={(e) => { e.stopPropagation(); onSelect() }} className={cn("text-left text-[12.5px] leading-[18px] font-medium", task.done && "font-normal text-ink-3 line-through")}>
          {task.title}
        </button>
      </div>
      {company && <span className="flex items-center gap-1.5 text-[11.5px] text-ink-2"><CompanyLogo name={company.name} color={company.color} size={20} className="size-4 rounded-[4px] text-[8px]" />{company.name}</span>}
      <div className="flex items-center justify-between text-[11.5px] text-ink-3">
        <PriorityFlag priority={task.priority} />
        <span className="flex items-center gap-1.5">
          <span className={task.group === "Overdue" && !task.done ? "font-medium text-red" : undefined}>{task.due}</span>
          <Avatar initials={owner.initials} tone={owner.tone} name={owner.name} size={20} />
        </span>
      </div>
    </li>
  )
}

/** Due labels as dates. Today is Sun 6 Dec 2026. */
const dueDay = (t: Task) => (t.due === "Today" ? 6 : Number(t.due.replace("Dec ", "")) || 6)
const calendarDays = [4, 5, 6, 7, 8, 9, 10, 11, 12]
const weekday = (d: number) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][(d - 6 + 7 * 2) % 7]

export function TasksPage() {
  const wide = useLayoutMode() === "wide"
  const [list, setList] = useState<Task[]>(seedTasks)
  const [selectedId, setSelectedId] = useState<string | null>(taskDetail.id)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [collapsed, setCollapsed] = useState<Group[]>([])
  const [view, setView] = useState<View>("list")
  const [scope, setScope] = useState<Scope>("mine")
  const [priority, setPriority] = useState<string>(ANY)
  const [type, setType] = useState<string>(ANY)
  const [draft, setDraft] = useState("")
  const [checklists, setChecklists] = useState<Record<string, ChecklistItem[]>>({ [taskDetail.id]: taskDetail.checklist })
  const [comments, setComments] = useState<Record<string, Comment[]>>({ [taskDetail.id]: taskDetail.comments })
  const quickAdd = useRef<HTMLInputElement>(null)

  // T focuses the quick-add input.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "t" || e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return
      if (document.querySelector("[role=dialog]")) return
      e.preventDefault()
      quickAdd.current?.focus()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  const visible = list.filter(
    (t) =>
      (scope !== "created" || !t.byAi) &&
      (priority === ANY || t.priority === priority) &&
      (type === ANY || t.type === type),
  )
  const selected = list.find((t) => t.id === selectedId) ?? null
  const overdueCount = list.filter((t) => t.group === "Overdue" && !t.done).length

  const select = (id: string) => {
    setSelectedId(id)
    setSheetOpen(true)
  }
  const setDone = (id: string, done: boolean) => {
    setList((l) => l.map((t) => (t.id === id ? { ...t, done } : t)))
    if (done) toast.success("Task completed", { description: list.find((t) => t.id === id)?.title, action: { label: "Undo", onClick: () => setList((l) => l.map((t) => (t.id === id ? { ...t, done: false } : t))) } })
  }

  const add = (e: FormEvent) => {
    e.preventDefault()
    const title = draft.trim()
    if (!title) return
    const contact = contacts.find((c) => new RegExp(`\\b${c.name.split(" ")[0]}\\b`, "i").test(title))
    const task: Task = { id: `TSK-${++nextId}`, title, type: guessType(title), companyId: contact?.companyId, priority: "Medium", due: "Today", group: "Today", assignee: me.id }
    setList((l) => {
      const i = l.findIndex((t) => t.group === "Today")
      return i < 0 ? [...l, task] : [...l.slice(0, i), task, ...l.slice(i)]
    })
    setCollapsed((c) => c.filter((g) => g !== "Today"))
    setDraft("")
    toast.success("Added to Today", { description: title })
  }

  const remove = (id: string) => {
    const t = list.find((x) => x.id === id)
    setList((l) => l.filter((x) => x.id !== id))
    setSelectedId(null)
    setSheetOpen(false)
    toast("Task deleted", { description: t?.title, action: t ? { label: "Undo", onClick: () => setList((l) => [...l, t]) } : undefined })
  }

  const rowProps = (t: Task): RowProps => ({ task: t, selected: t.id === selectedId, onSelect: () => select(t.id), onToggle: (v) => setDone(t.id, v) })

  return (
    <div className="flex min-h-full">
      <main className="flex min-w-0 flex-1 flex-col gap-4 px-7 pt-6 pb-10 max-md:px-4">
        <PageHeader
          title="Tasks"
          description={`${workspace.counts.tasks} due today, ${overdueCount} overdue. Keel AI created 4 of these from your calls and emails.`}
          actions={
            <>
              <Segmented<View>
                label="Tasks view"
                value={view}
                onChange={setView}
                options={[{ value: "list", label: "List", icon: List }, { value: "board", label: "Board", icon: Columns3 }, { value: "calendar", label: "Calendar", icon: CalendarDays }]}
              />
              <Button onClick={() => quickAdd.current?.focus()}><Plus /> New task</Button>
            </>
          }
        />

        <div className="flex flex-wrap items-center gap-2">
          <Segmented<Scope>
            label="Whose tasks"
            value={scope}
            onChange={setScope}
            options={[{ value: "mine", label: "Assigned to me" }, { value: "created", label: "Created by me" }, { value: "team", label: "Team" }]}
          />
          <ChipSelect label="Priority" value={priority} onChange={setPriority} options={priorities.map((p) => ({ value: p, label: p }))} />
          <ChipSelect label="Type" value={type} onChange={setType} options={types.map((t) => ({ value: t, label: typeLabel[t] }))} />
          <span className="flex-1" />
          <Button variant="ghost" size="sm" onClick={() => toast("Grouped by due date", { description: "Other groupings aren’t in this demo." })}><ListTree /> Group: Due date</Button>
        </div>

        <form onSubmit={add} className="flex items-center gap-2.5 rounded-[10px] border border-line-2 bg-panel px-3 py-2 shadow-xs focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/20">
          <Plus className="size-4 text-ink-3" strokeWidth={1.7} aria-hidden />
          <input
            ref={quickAdd}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a task… try “Call Liam Friday 3pm about pricing”"
            aria-label="Add a task to Today"
            aria-keyshortcuts="T"
            className="h-6 min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-ink-3"
          />
          {draft ? <Kbd aria-hidden><CornerDownLeft className="size-2.5" /></Kbd> : <Kbd aria-hidden>T</Kbd>}
        </form>

        {visible.length === 0 ? (
          <EmptyState icon={List} title="No tasks match" description="Clear the priority or type filter to see more." className="rounded-lg border border-line" />
        ) : view === "list" ? (
          <div className="overflow-hidden rounded-lg border border-line">
            {groups.map((g) => {
              const items = visible.filter((t) => t.group === g)
              if (!items.length) return null
              const open = !collapsed.includes(g)
              const id = `group-${g.replace(" ", "-")}`
              return (
                <section key={g} aria-labelledby={id}>
                  <div className="-mt-px flex h-10 items-center gap-2 border-y border-line bg-sunken px-4">
                    <button
                      type="button"
                      id={id}
                      aria-expanded={open}
                      onClick={() => setCollapsed((c) => (open ? [...c, g] : c.filter((x) => x !== g)))}
                      className="-ml-1 flex items-center gap-2 rounded-md px-1 py-0.5 hover:bg-hover"
                    >
                      <ChevronDown className={cn("size-3.5 text-ink-3 transition-transform", !open && "-rotate-90")} strokeWidth={1.7} aria-hidden />
                      <span className={cn("text-[12.5px] font-semibold", g === "Overdue" && "text-red")}>{g}</span>
                      <span className="num text-[11.5px] text-ink-3">{items.length}</span>
                    </button>
                    <span className="flex-1" />
                    <Button variant="ghost" size="icon-sm" className="size-[26px]" aria-label={`Add task to ${g}`} onClick={() => quickAdd.current?.focus()}><Plus /></Button>
                  </div>
                  {open && <ul>{items.map((t) => <TaskRow key={t.id} {...rowProps(t)} />)}</ul>}
                </section>
              )
            })}
          </div>
        ) : view === "board" ? (
          <div className="grid auto-cols-[minmax(240px,1fr)] grid-flow-col items-start gap-3 overflow-x-auto pb-2">
            {groups.map((g) => {
              const items = visible.filter((t) => t.group === g)
              return (
                <section key={g} aria-label={`${g}: ${items.length} tasks`} className="flex flex-col gap-2 rounded-lg border border-line bg-sunken p-2.5">
                  <header className="flex items-center gap-2 px-1 pb-1">
                    <h2 className={cn("text-[12.5px] font-semibold", g === "Overdue" && "text-red")}>{g}</h2>
                    <span className="num text-[11.5px] text-ink-3">{items.length}</span>
                  </header>
                  <ul className="flex flex-col gap-2">{items.map((t) => <TaskCard key={t.id} {...rowProps(t)} />)}</ul>
                  {!items.length && <p className="rounded-[10px] border border-dashed border-line-2 px-3 py-6 text-center text-[11.5px] text-ink-3">Nothing due.</p>}
                </section>
              )
            })}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-line">
            <div className="grid min-w-[900px] grid-cols-9">
              {calendarDays.map((d) => {
                const items = visible.filter((t) => dueDay(t) === d)
                const today = d === 6
                return (
                  <section key={d} aria-label={`${weekday(d)} ${d} December: ${items.length} tasks`} className="flex min-h-56 flex-col gap-1.5 border-l border-line p-2 first:border-l-0">
                    <header className={cn("flex items-baseline gap-1.5 px-1 pb-1", today && "text-accent-text")}>
                      <span className="text-[11.5px] text-ink-3">{weekday(d)}</span>
                      <span className={cn("num text-[15px] font-semibold", today && "text-accent-text")}>{d}</span>
                    </header>
                    {items.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => select(t.id)}
                        className={cn(
                          "truncate rounded-md border border-line bg-panel px-2 py-1 text-left text-[11.5px] hover:border-line-2",
                          t.id === selectedId && "border-accent-line bg-accent-soft",
                          t.done && "text-ink-3 line-through",
                        )}
                      >
                        <PriorityFlag priority={t.priority} showLabel={false} className="mr-1 align-[-1px]" />
                        {t.title}
                      </button>
                    ))}
                  </section>
                )
              })}
            </div>
          </div>
        )}
      </main>

      {selected ? (
        <SidePanel label="Task details" width={360} open={sheetOpen} onOpenChange={setSheetOpen} className="bg-panel">
          <TaskDetail
            key={selected.id}
            task={selected}
            checklist={checklists[selected.id] ?? []}
            comments={comments[selected.id] ?? []}
            onToggleDone={(v) => setDone(selected.id, v)}
            onChecklist={(items) => setChecklists((c) => ({ ...c, [selected.id]: items }))}
            onComment={(text) => setComments((c) => ({ ...c, [selected.id]: [...(c[selected.id] ?? []), { member: me.id, when: "just now", text }] }))}
            onDelete={() => remove(selected.id)}
            onClose={() => (wide ? setSelectedId(null) : setSheetOpen(false))}
          />
        </SidePanel>
      ) : (
        wide && (
          <aside aria-label="Task details" className="flex w-[360px] shrink-0 items-center border-l border-line">
            <EmptyState icon={List} title="No task selected" description="Pick a task to see its details, checklist and comments." />
          </aside>
        )
      )}
    </div>
  )
}
