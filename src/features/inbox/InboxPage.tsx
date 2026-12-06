import { useState } from "react"
import { Handshake, Inbox as InboxIcon, ListFilter, Paperclip, PenSquare } from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "@/components/common/Avatar"
import { EmptyState } from "@/components/common/EmptyState"
import { Segmented } from "@/components/common/Segmented"
import { StatusTag } from "@/components/common/StatusTag"
import { SidePanel } from "@/components/layout/SidePanel"
import { Button } from "@/components/ui/button"
import { deals } from "@/data/mock-data"
import { useLayoutMode } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { ContactContext } from "./ContactContext"
import { ThreadView } from "./ThreadView"
import { initialMail, type MailItem, type Tab } from "./model"

const inTab = (t: MailItem, tab: Tab) => tab === "all" || t.folder === tab

function ThreadRow({ t, selected, onSelect }: { t: MailItem; selected: boolean; onSelect: () => void }) {
  const deal = t.dealId ? deals.find((d) => d.id === t.dealId) : undefined
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected || undefined}
        className={cn(
          "block w-full border-b border-line px-4 py-3 text-left hover:bg-hover",
          selected && "bg-accent-soft shadow-[inset_2px_0_0_var(--accent-brand)] hover:bg-accent-soft",
        )}
      >
        <span className="flex items-center gap-2.5">
          <Avatar initials={t.initials} tone={t.tone} size={24} />
          <span className={cn("min-w-0 flex-1 truncate text-[12.5px]", t.unread ? "font-semibold" : "font-medium")}>{t.from}</span>
          {t.unread && <span className="size-[7px] shrink-0 rounded-full bg-brand"><span className="sr-only">Unread</span></span>}
          <span className="text-[11.5px] text-ink-3">{t.time}</span>
        </span>
        <span className={cn("mt-1.5 block truncate text-[12.5px]", (t.unread || selected) && "font-medium")}>{t.subject}</span>
        <span className="mt-0.5 block truncate text-[11.5px] text-ink-2">{t.preview}</span>
        {(deal || t.attachments || t.signal) && (
          <span className="mt-2 flex gap-1.5">
            {deal && (
              <StatusTag label={deal.name} tone="accent" dot={false} className="h-5 gap-1 text-[11px]">
                <Handshake className="size-3" strokeWidth={1.7} aria-hidden />{deal.name}
              </StatusTag>
            )}
            {t.attachments ? (
              <StatusTag label="Attachments" variant="outline" className="num h-5 gap-1 text-[11px]">
                <Paperclip className="size-3" strokeWidth={1.7} aria-label="Attachments" />{t.attachments}
              </StatusTag>
            ) : null}
            {t.signal && <StatusTag label={t.signal.label} tone={t.signal.tone} className="h-5 text-[11px]" />}
          </span>
        )}
      </button>
    </li>
  )
}

export function InboxPage() {
  const mode = useLayoutMode()
  const [mail, setMail] = useState<MailItem[]>(initialMail)
  const [tab, setTab] = useState<Tab>("reply")
  const [selectedId, setSelectedId] = useState<string | null>("t1")
  const [phoneThread, setPhoneThread] = useState(false)
  const [contextOpen, setContextOpen] = useState(false)

  const shown = mail.filter((t) => inTab(t, tab))
  const toReply = mail.filter((t) => t.folder === "reply").length
  const unread = mail.filter((t) => t.unread && t.folder === "reply").length
  const selected = shown.find((t) => t.id === selectedId) ?? null
  const index = selected ? shown.indexOf(selected) : -1

  const select = (id: string) => {
    setSelectedId(id)
    setMail((m) => m.map((t) => (t.id === id ? { ...t, unread: false } : t)))
    setPhoneThread(true)
  }

  /** Takes a thread out of the current list, selecting the next one, with Undo. */
  const moveOut = (t: MailItem, change: Partial<MailItem> | null, title: string, description?: string) => {
    const before = mail
    const next = shown[index + 1] ?? shown[index - 1]
    setMail((m) => (change ? m.map((x) => (x.id === t.id ? { ...x, ...change } : x)) : m.filter((x) => x.id !== t.id)))
    setSelectedId(next && next.id !== t.id ? next.id : null)
    toast.success(title, {
      description,
      action: {
        label: "Undo",
        onClick: () => {
          setMail(before)
          setSelectedId(t.id)
        },
      },
    })
  }

  const tabs = [
    { value: "reply" as const, label: `To reply ${toReply}` },
    { value: "all" as const, label: "All mail" },
    { value: "sent" as const, label: "Sent" },
    { value: "snoozed" as const, label: "Snoozed" },
  ]

  const showList = mode !== "phone" || !phoneThread || !selected
  const showThread = mode !== "phone" || (phoneThread && selected)

  return (
    <div className="flex h-full min-h-0">
      {showList && (
        <section aria-label="Messages" className="flex min-h-0 w-[360px] shrink-0 flex-col border-r border-line max-lg:w-[300px] max-md:w-full max-md:border-r-0">
          <div className="flex flex-col gap-3 border-b border-line px-4 pt-4 pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h1 className="text-[18px] leading-[26px]">Inbox</h1>
                {unread > 0 || toReply > 0 ? <StatusTag label={`${toReply} new`} tone="accent" dot={false} className="num h-5" /> : null}
              </div>
              <div className="flex items-center gap-0.5">
                <Button variant="ghost" size="icon-sm" aria-label="Filter messages" onClick={() => toast("Filters", { description: "Unread, with attachments and from customers are coming soon." })}><ListFilter /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Compose" onClick={() => toast("New email", { description: "The composer opens from a contact record in this demo." })}><PenSquare /></Button>
              </div>
            </div>
            <Segmented<Tab> label="Mailbox" value={tab} onChange={setTab} options={tabs} className="flex w-full [&>button]:flex-1 [&>button]:justify-center [&>button]:px-1" />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {shown.length ? (
              <ul>{shown.map((t) => <ThreadRow key={t.id} t={t} selected={t.id === selectedId} onSelect={() => select(t.id)} />)}</ul>
            ) : (
              <EmptyState icon={InboxIcon} title={tab === "reply" ? "All caught up" : `Nothing in ${tabs.find((x) => x.value === tab)?.label}`} description={tab === "reply" ? "Every email that needs a reply has one." : undefined} />
            )}
          </div>
        </section>
      )}

      {showThread && (
        selected ? (
          <ThreadView
            key={selected.id}
            thread={selected}
            position={{ index, total: shown.length }}
            onPrev={index > 0 ? () => select(shown[index - 1].id) : undefined}
            onNext={index < shown.length - 1 ? () => select(shown[index + 1].id) : undefined}
            onArchive={() => moveOut(selected, null, "Conversation archived", selected.subject)}
            onSnooze={() => moveOut(selected, tab === "snoozed" ? { folder: "reply" } : { folder: "snoozed" }, tab === "snoozed" ? "Moved back to To reply" : "Snoozed until tomorrow 8:00", selected.subject)}
            onDelete={() => moveOut(selected, null, "Conversation deleted", selected.subject)}
            onSend={() => {
              if (tab === "reply") moveOut(selected, { folder: "sent", unread: false }, `Reply sent to ${selected.from}`, "Moved to Sent.")
              else {
                setMail((m) => m.map((x) => (x.id === selected.id ? { ...x, folder: "sent" } : x)))
                toast.success(`Reply sent to ${selected.from}`, { description: "Moved to Sent." })
              }
            }}
            onBack={mode === "phone" ? () => setPhoneThread(false) : undefined}
            onShowContext={mode !== "wide" ? () => setContextOpen(true) : undefined}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <EmptyState icon={InboxIcon} title="No conversation selected" description="Pick a message on the left to read it." />
          </div>
        )
      )}

      {selected && (
        <SidePanel label="Contact details" width={280} open={contextOpen} onOpenChange={setContextOpen} className="bg-sunken">
          <ContactContext thread={selected} onClose={mode !== "wide" ? () => setContextOpen(false) : undefined} />
        </SidePanel>
      )}
    </div>
  )
}
