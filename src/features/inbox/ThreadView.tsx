import { useState } from "react"
import { Archive, ArrowLeft, CalendarDays, ChevronDown, ChevronUp, Clock, FileText, MoreHorizontal, PanelRight, Paperclip, RefreshCw, Reply, Send, Tag, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { AiMark } from "@/components/common/AiCard"
import { Avatar } from "@/components/common/Avatar"
import { IconTile } from "@/components/common/IconTile"
import { Segmented } from "@/components/common/Segmented"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { highlightPattern, replyTones, threadContent, type MailItem, type ReplyTone } from "./model"

type ThreadViewProps = {
  thread: MailItem
  position: { index: number; total: number }
  onPrev?: () => void
  onNext?: () => void
  onArchive: () => void
  onSnooze: () => void
  onDelete: () => void
  onSend: (text: string) => void
  /** Phone: back to the list. */
  onBack?: () => void
  /** Below 1280px: open the contact panel. */
  onShowContext?: () => void
}

function ReplyText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n\n").map((para, i) => (
        <p key={i} className={i > 0 ? "mt-2.5" : undefined}>
          {para.split(highlightPattern).map((part, j) =>
            highlightPattern.test(part) ? (
              <mark key={j} className="rounded-[4px] bg-accent-soft px-[3px] text-accent-text">{part}</mark>
            ) : (
              part
            ),
          )}
        </p>
      ))}
    </>
  )
}

/** Centre pane: toolbar, earlier messages (collapsed), the open message and the suggested reply. */
export function ThreadView({ thread, position, onPrev, onNext, onArchive, onSnooze, onDelete, onSend, onBack, onShowContext }: ThreadViewProps) {
  const content = threadContent(thread)
  const [expanded, setExpanded] = useState<number[]>([])
  const [tone, setTone] = useState<ReplyTone>("Friendly")
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(content.suggestedReply.Friendly)
  const sent = thread.folder === "sent"

  const changeTone = (t: ReplyTone) => {
    setTone(t)
    setText(content.suggestedReply[t])
  }

  return (
    <section aria-label={`Thread: ${content.subject}`} className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-line px-5 max-md:px-3">
        <div className="flex items-center gap-0.5">
          {onBack && <Button variant="ghost" size="icon-sm" aria-label="Back to inbox" onClick={onBack}><ArrowLeft /></Button>}
          <Button variant="ghost" size="icon-sm" aria-label="Archive" onClick={onArchive}><Archive /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Snooze until tomorrow" onClick={onSnooze}><Clock /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Add label" onClick={() => toast("Labels", { description: "Labels aren’t part of this demo." })}><Tag /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Delete" onClick={onDelete}><Trash2 /></Button>
        </div>
        <div className="flex items-center gap-0.5">
          <span className="num mr-1.5 text-[11.5px] text-ink-3">{position.index + 1} of {position.total}</span>
          <Button variant="ghost" size="icon-sm" aria-label="Previous thread" disabled={!onPrev} onClick={onPrev}><ChevronUp /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Next thread" disabled={!onNext} onClick={onNext}><ChevronDown /></Button>
          {onShowContext && <Button variant="ghost" size="icon-sm" aria-label="Show contact details" onClick={onShowContext}><PanelRight /></Button>}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-7 py-[22px] max-md:px-4">
        <div>
          <h2 className="text-[18px] leading-[26px]">{content.subject}</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-3">
            <span className="num">{content.earlier.length + 1}</span> {content.earlier.length ? "messages" : "message"} · {content.participants}
          </p>
        </div>

        {content.earlier.map((m, i) =>
          expanded.includes(i) ? (
            <article key={i} className="rounded-[10px] border border-line px-3.5 py-3">
              <button type="button" aria-expanded onClick={() => setExpanded((e) => e.filter((x) => x !== i))} className="flex w-full items-center gap-2.5 text-left">
                <Avatar initials={m.initials} tone={m.tone} size={24} />
                <span className="flex-1 text-[12.5px] font-medium">{m.from}</span>
                <span className="text-[11.5px] text-ink-3">{m.when}</span>
              </button>
              <p className="mt-2 pl-[34px] text-[13px] text-ink-2">{m.text}</p>
            </article>
          ) : (
            <button
              key={i}
              type="button"
              aria-expanded={false}
              onClick={() => setExpanded((e) => [...e, i])}
              className="flex items-center gap-2.5 rounded-[10px] border border-line px-3.5 py-2.5 text-left hover:bg-hover"
            >
              <Avatar initials={m.initials} tone={m.tone} size={24} />
              <span className="text-[12.5px] font-medium">{m.from}</span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-3">{m.text}</span>
              <span className="text-[11.5px] text-ink-3">{m.when}</span>
            </button>
          ),
        )}

        <article className="rounded-lg border border-line bg-panel px-5 py-[18px] shadow-xs">
          <div className="flex items-center gap-3">
            <Avatar initials={thread.initials} tone={thread.tone} size={32} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[12.5px]"><span className="font-medium">{thread.from}</span> <span className="text-ink-3">&lt;{content.fromEmail}&gt;</span></p>
              <p className="text-[11.5px] text-ink-3">{content.to} · {/^\d/.test(thread.time) ? `Today ${thread.time}` : thread.time}</p>
            </div>
            <Button variant="ghost" size="icon-sm" aria-label="Reply" onClick={() => setEditing(true)}><Reply /></Button>
            <Button variant="ghost" size="icon-sm" aria-label="More message actions" onClick={() => toast("Message options", { description: "Forward, print and show original aren’t in this demo." })}><MoreHorizontal /></Button>
          </div>
          <div className="mt-4 flex flex-col gap-3 text-[14px] leading-[22px]">
            {content.body.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
          </div>
          {content.attachments.length > 0 && (
            <ul aria-label="Attachments" className="mt-4 flex flex-wrap gap-2">
              {content.attachments.map((a) => (
                <li key={a.name}>
                  <button type="button" onClick={() => toast("Downloading", { description: a.name })} className="flex items-center gap-2.5 rounded-md bg-sunken px-2.5 py-2 text-left hover:bg-hover">
                    <IconTile icon={FileText} tone={a.name.endsWith(".pdf") ? "red" : "blue"} />
                    <span>
                      <span className="block text-[11.5px] leading-4 font-medium">{a.name}</span>
                      <span className="block text-[11.5px] leading-4 text-ink-3">{a.size}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </article>

        {sent ? (
          <p className="rounded-lg border border-line bg-sunken px-4 py-3 text-[12.5px] text-ink-2">You replied to this thread. It’s in Sent.</p>
        ) : (
          <section aria-label="Suggested reply" className="ai-border rounded-lg shadow-pop">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <AiMark size={20} />
                <h3 className="text-[12.5px] font-medium">Suggested reply</h3>
              </div>
              <Segmented<ReplyTone> label="Reply tone" value={tone} onChange={changeTone} options={replyTones.map((t) => ({ value: t, label: t }))} />
            </div>
            <div className="px-4 py-3.5 text-[14px] leading-[22px]">
              {editing ? (
                <Textarea value={text} onChange={(e) => setText(e.target.value)} aria-label="Reply" rows={6} className="text-[14px] leading-[22px]" autoFocus />
              ) : (
                <ReplyText text={text} />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-3.5 py-2.5">
              <div className="flex items-center gap-0.5">
                <Button variant="ghost" size="icon-sm" aria-label="Attach a file" onClick={() => toast("Attach a file", { description: "File uploads aren’t part of this demo." })}><Paperclip /></Button>
                <Button variant="ghost" size="icon-sm" aria-label="Insert availability" onClick={() => toast("Availability inserted", { description: "Wed 9 Dec · 15:00–15:30 UK" })}><CalendarDays /></Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const next = replyTones[(replyTones.indexOf(tone) + 1) % replyTones.length]
                    changeTone(next)
                    toast(`Rewritten in a ${next.toLowerCase()} tone`)
                  }}
                >
                  <RefreshCw /> Rewrite
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="sm" aria-pressed={editing} onClick={() => setEditing((e) => !e)}>{editing ? "Done" : "Edit"}</Button>
                <Button size="sm" disabled={!text.trim()} onClick={() => onSend(text)}><Send /> Send</Button>
              </div>
            </div>
          </section>
        )}
      </div>
    </section>
  )
}
