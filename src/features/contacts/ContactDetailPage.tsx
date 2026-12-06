import { useMemo, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, CalendarDays, FileText, PanelRight, UserX } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Card } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { IconTile } from "@/components/common/IconTile"
import { UnderlineTabs } from "@/components/common/UnderlineTabs"
import { PageBody } from "@/components/layout/PageBody"
import { draftReply, type TimelineItem } from "@/data/contact-detail"
import { contacts, me, memberById, tasks as allTasks, type Contact } from "@/data/mock-data"
import { useMediaQuery } from "@/lib/use-media-query"
import { Composer, type ComposerMode, type ComposerOutput, type EmailDraft, type NewTask } from "./detail/Composer"
import { InsightsPanel, type PanelTask } from "./detail/InsightsPanel"
import { ProfilePanel } from "./detail/ProfilePanel"
import { Timeline } from "./detail/Timeline"
import { profileFor } from "./profile"

type Tab = "activity" | "emails" | "calls" | "meetings" | "notes" | "files"

/** Which timeline entries each tab shows. */
const matches = (tab: Tab, i: TimelineItem): boolean => {
  if (tab === "activity") return true
  const like = i.kind === "activity" ? i.like : i.kind
  return (
    (tab === "emails" && like === "email") ||
    (tab === "calls" && like === "call") ||
    (tab === "meetings" && like === "meeting") ||
    (tab === "notes" && (like === "note" || like === "task"))
  )
}

let seq = 0
const nextId = () => `new-${++seq}`

function ContactDetail({ contact }: { contact: Contact }) {
  const profile = useMemo(() => profileFor(contact), [contact])
  const first = contact.name.split(" ")[0]
  const wide = useMediaQuery("(min-width: 1280px)")

  const [timeline, setTimeline] = useState<TimelineItem[]>(profile.timeline)
  const [tab, setTab] = useState<Tab>("activity")
  const [mode, setMode] = useState<ComposerMode>("note")
  const [email, setEmail] = useState<EmailDraft>({ subject: "", body: "" })
  const [insightsOpen, setInsightsOpen] = useState(false)
  const [panelTasks, setPanelTasks] = useState<PanelTask[]>(() =>
    allTasks
      .filter((t) => t.companyId === contact.companyId && !t.done)
      .map((t) => ({ id: t.id, title: t.title, due: t.due, overdue: t.group === "Overdue", done: false })),
  )

  const thisMonth = timeline[0]?.month === "December" ? "December" : "Recent"
  const add = (item: TimelineItem) => {
    setTimeline((t) => [item, ...t])
    setTab("activity")
  }

  const onSave = (out: ComposerOutput) => {
    const base = { id: nextId(), month: thisMonth, time: "Just now" }
    if (out.kind === "note") {
      add({ ...base, kind: "note", author: me.name, text: out.text })
      toast("Note saved", { description: `Added to ${first}’s timeline.` })
    } else if (out.kind === "email") {
      add({ ...base, kind: "email", direction: "out", actor: me.name, subject: out.subject, body: out.body })
      toast(`Email sent to ${first}`, { description: "Logged to the timeline. Nothing actually leaves the demo." })
    } else {
      add({ ...base, kind: "call", meta: `${out.minutes} min · ${out.outcome}`, text: out.text })
      toast("Call logged")
    }
  }

  const onCreateTask = (t: NewTask) => {
    setPanelTasks((ts) => [{ id: nextId(), title: t.title, due: t.due, overdue: false, done: false }, ...ts])
    add({ id: nextId(), month: thisMonth, time: "Just now", kind: "task", author: me.name, text: `${t.title} · ${memberById(t.assignee).name} · due ${t.due}` })
    toast("Task created", { description: `${t.title} · due ${t.due}` })
  }

  const compose = (m: "email" | "call") => {
    setMode(m)
    document.getElementById("composer")?.scrollIntoView({ behavior: "smooth", block: "center" })
  }
  const reply = (subject: string) => {
    setEmail((e) => ({ subject, body: e.body }))
    compose("email")
  }
  const draft = () => {
    const isDaniel = contact.id === "daniel-osei"
    setEmail({
      subject: isDaniel ? draftReply.subject : email.subject || `Next steps with ${first}`,
      body: isDaniel ? draftReply.body : `Hi ${first},\n\nThanks for your time recently. Would a short call next week help us agree the next step?\n\nBest,\n${me.name.split(" ")[0]}`,
    })
    compose("email")
    toast("Keel AI drafted a reply", { description: "Review it in the composer before sending." })
  }

  const visible = timeline.filter((i) => matches(tab, i))
  const counts = profile.tabCounts
  const insights = (
    <InsightsPanel
      contact={contact}
      profile={profile}
      tasks={panelTasks}
      onToggleTask={(id) => setPanelTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))}
    />
  )

  return (
    <div className="grid min-h-full md:grid-cols-[280px_minmax(0,1fr)] lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_300px]">
      <ProfilePanel contact={contact} profile={profile} onCompose={compose} />

      <section aria-label="Activity" className="flex min-w-0 flex-col">
        <UnderlineTabs<Tab>
          label="Activity type"
          value={tab}
          onChange={setTab}
          className="gap-[22px] overflow-x-auto px-6"
          tabs={[
            { value: "activity", label: "Activity" },
            { value: "emails", label: "Emails", count: counts?.emails },
            { value: "calls", label: "Calls", count: counts?.calls },
            { value: "meetings", label: "Meetings", count: counts?.meetings },
            { value: "notes", label: "Notes", count: counts?.notes },
            { value: "files", label: "Files", count: counts?.files },
          ]}
          trailing={
            !wide && (
              <Button variant="secondary" size="sm" className="ml-auto shrink-0" onClick={() => setInsightsOpen(true)}>
                <PanelRight /> Insights
              </Button>
            )
          }
        />

        <div className="flex flex-col gap-[18px] px-6 pt-5 pb-8 max-sm:px-4">
          <div id="composer">
            <Composer
              contactName={contact.name}
              contactEmail={contact.email}
              mode={mode}
              onModeChange={setMode}
              email={email}
              onEmailChange={setEmail}
              onDraftEmail={draft}
              onSave={onSave}
              onCreateTask={onCreateTask}
            />
          </div>

          {profile.upcoming && tab === "activity" && (
            <section aria-labelledby="upcoming-h" className="flex flex-col gap-3">
              <h2 id="upcoming-h" className="caps">Upcoming</h2>
              <div className="flex items-center gap-3 rounded-[10px] border border-line bg-sunken px-3.5 py-3">
                <IconTile icon={CalendarDays} tone="accent" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] leading-[18px] font-medium">{profile.upcoming.title}</p>
                  <p className="text-[11.5px] leading-4 text-ink-3">{profile.upcoming.meta}</p>
                </div>
                <Button variant="secondary" size="sm" asChild><Link to="/meetings">Prep notes</Link></Button>
              </div>
            </section>
          )}

          {visible.length > 0 ? (
            <div className="flex flex-col gap-2">
              {tab !== "activity" && (
                <Button variant="ghost" size="sm" className="self-end" onClick={() => setTab("activity")}>All activity</Button>
              )}
              <Timeline items={visible} onReply={reply} onDraftReply={draft} />
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title={tab === "files" ? "No files here yet" : "Nothing in this view yet"}
              description={tab === "files" ? `Attachments from emails with ${first} will appear here.` : "Recent items show up here as they happen."}
              action={<Button variant="secondary" size="sm" onClick={() => setTab("activity")}>Show all activity</Button>}
            />
          )}
        </div>
      </section>

      {wide ? (
        <aside aria-label="Insights" className="border-l border-line bg-sunken p-5">{insights}</aside>
      ) : (
        <Sheet open={insightsOpen} onOpenChange={setInsightsOpen}>
          <SheetContent side="right" className="w-[340px] gap-0 overflow-y-auto bg-sunken p-5 sm:max-w-[340px]">
            <SheetTitle className="mb-4 text-[15px]">Insights · {contact.name}</SheetTitle>
            <SheetDescription className="sr-only">Relationship, deals, company and open tasks</SheetDescription>
            {insights}
          </SheetContent>
        </Sheet>
      )}
    </div>
  )
}

export function ContactDetailPage() {
  const { id } = useParams()
  const contact = contacts.find((c) => c.id === id)

  if (!contact) {
    return (
      <PageBody>
        <Card>
          <EmptyState
            icon={UserX}
            title="Contact not found"
            description="It may have been merged or deleted. Search for them, or go back to the list."
            action={<Button variant="secondary" asChild><Link to="/contacts"><ArrowLeft /> All contacts</Link></Button>}
          />
        </Card>
      </PageBody>
    )
  }

  // Keyed so prev/next starts each contact with fresh local state.
  return <ContactDetail key={contact.id} contact={contact} />
}
