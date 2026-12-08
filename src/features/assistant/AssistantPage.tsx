import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react"
import { ArrowUp, BarChart3, Check, FileText, Globe, Lock, Mail, Mic, PenSquare, Plus, Sparkles, Target, UsersRound, X, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { AiMark } from "@/components/common/AiCard"
import { Card } from "@/components/common/Card"
import { Kbd } from "@/components/common/Kbd"
import { Button } from "@/components/ui/button"
import { chatHistory } from "@/data/mock-data"
import { cn } from "@/lib/utils"
import { AnswerActions, DemoAnswer, DraftEmail } from "./DemoAnswer"
import { cannedReply, demoThread, suggestions, type ChatMessage } from "./script"

const DEMO_CHAT = chatHistory.today[0]
const historyIcon: Record<string, LucideIcon> = {
  "Deals at risk this month": Sparkles,
  "Follow-up for Tidewater": Mail,
  "Q4 forecast by rep": BarChart3,
  "Champions who changed jobs": UsersRound,
  "ROI summary for Brightwell": FileText,
  "Lost deal patterns, 2026": Target,
}
const TYPING_MS = 1200
const WORD_MS = 45

let msgId = 0
const nextId = () => `m${++msgId}`

function UserBubble({ text }: { text: string }) {
  return (
    <div className="flex justify-end">
      <p className="max-w-[70%] rounded-[14px_14px_4px_14px] border border-line bg-hover px-3.5 py-2.5 whitespace-pre-wrap max-sm:max-w-[90%]">{text}</p>
    </div>
  )
}

function AssistantRow({ children, label = "Keel AI" }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="flex items-start gap-3" aria-label={label}>
      <AiMark className="size-7 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  )
}

export function AssistantPage() {
  const [chat, setChat] = useState<string | null>(DEMO_CHAT)
  const [messages, setMessages] = useState<ChatMessage[]>(demoThread)
  const [draft, setDraft] = useState("")
  const [typing, setTyping] = useState(false)
  const [stream, setStream] = useState<{ id: string; shown: number } | null>(null)
  const [record, setRecord] = useState<string | null>("Brightwell Health")
  const [web, setWeb] = useState(false)
  const timers = useRef<number[]>([])
  const endRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const busy = typing || stream != null

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  // Follow new messages; the saved demo thread opens at the top.
  useEffect(() => {
    if (messages === demoThread && !typing) return
    endRef.current?.scrollIntoView({ block: "end" })
  }, [messages, typing, stream?.shown])

  const send = useCallback(
    (text: string) => {
      const prompt = text.trim()
      if (!prompt || busy) return
      setMessages((m) => [...m, { id: nextId(), role: "user", text: prompt }])
      setDraft("")
      setTyping(true)
      const reply = cannedReply(prompt)
      const words = reply.split(" ")
      const id = nextId()
      timers.current.push(
        window.setTimeout(() => {
          setTyping(false)
          setMessages((m) => [...m, { id, role: "assistant", kind: "text", text: reply }])
          setStream({ id, shown: 0 })
          words.forEach((_, i) => {
            timers.current.push(window.setTimeout(() => setStream(i === words.length - 1 ? null : { id, shown: i + 1 }), (i + 1) * WORD_MS))
          })
        }, TYPING_MS),
      )
    },
    [busy],
  )

  const newChat = useCallback(() => {
    clearTimers()
    setTyping(false)
    setStream(null)
    setChat(null)
    setMessages([])
    setDraft("")
    inputRef.current?.focus()
  }, [])

  // ⌘J / Ctrl+J starts a new chat.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault()
        newChat()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [newChat])

  const openChat = (title: string) => {
    clearTimers()
    setTyping(false)
    setStream(null)
    setChat(title)
    setMessages(title === DEMO_CHAT ? demoThread : [])
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send(draft)
    }
  }

  return (
    <div className="grid h-full min-h-0 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside aria-label="Chats" className="flex min-h-0 flex-col gap-1 overflow-y-auto border-r border-line bg-sunken px-3 py-3.5 max-lg:hidden">
        <Button variant="secondary" className="mb-2.5 justify-start" onClick={newChat} aria-keyshortcuts="Meta+J">
          <PenSquare /> New chat <span className="flex-1" /><Kbd>⌘</Kbd><Kbd>J</Kbd>
        </Button>
        {[["Today", chatHistory.today], ["This week", chatHistory.week]].map(([label, items], gi) => (
          <nav key={label as string} aria-label={label as string}>
            <h2 className={cn("caps px-2 pb-1.5", gi === 0 ? "pt-1.5" : "pt-3")}>{label as string}</h2>
            <ul className="flex flex-col gap-0.5">
              {(items as string[]).map((t) => {
                const Icon = historyIcon[t] ?? Sparkles
                const on = chat === t
                return (
                  <li key={t}>
                    <button
                      type="button"
                      onClick={() => openChat(t)}
                      aria-current={on || undefined}
                      className={cn("flex h-[34px] w-full items-center gap-2 rounded-md px-2.5 text-left text-[13px]", on ? "bg-panel font-medium text-ink ring-1 ring-line" : "text-ink-2 hover:bg-hover hover:text-ink")}
                    >
                      <Icon className="size-3.5 shrink-0" strokeWidth={1.7} aria-hidden />
                      <span className="truncate">{t}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        ))}
        <span className="flex-1" />
        <Card className="mt-3 p-3">
          <h2 className="text-[12.5px] font-medium">Keel AI can see</h2>
          <ul className="mt-2 flex flex-col gap-1.5 text-[11.5px]">
            {["CRM records & activity", "Gmail & Google Calendar", "Call recordings"].map((s) => (
              <li key={s} className="flex items-center gap-1.5 text-ink-2"><Check className="size-3.5 text-green" strokeWidth={1.7} aria-hidden />{s}</li>
            ))}
            <li className="flex items-center gap-1.5 text-ink-3"><Lock className="size-3.5" strokeWidth={1.7} aria-hidden />Billing data · admins only</li>
          </ul>
        </Card>
      </aside>

      <section aria-label={chat ?? "New chat"} className="flex min-h-0 min-w-0 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div role="log" aria-live="polite" aria-busy={busy} className="mx-auto flex w-full max-w-[860px] flex-col gap-[22px] px-10 pt-7 pb-6 max-md:px-4">
            {messages.length === 0 && !typing && (
              <div className="flex flex-col items-center gap-4 pt-16 text-center">
                <AiMark className="size-10 rounded-[11px] [&_svg]:size-5" />
                <div>
                  <h1 className="text-[18px] leading-[26px]">{chat ?? "What should we work on?"}</h1>
                  <p className="mt-1 text-ink-2">{chat ? "This conversation isn’t saved in the demo. Ask again or pick a suggestion." : "Ask about your pipeline, accounts or team, or tell Keel what to do."}</p>
                </div>
                <div className="flex max-w-xl flex-wrap justify-center gap-2">
                  {suggestions.map((s) => <Button key={s} variant="secondary" size="sm" onClick={() => send(s)}>{s}</Button>)}
                </div>
              </div>
            )}

            {messages.map((m) => {
              if (m.role === "user") return <UserBubble key={m.id} text={m.text} />
              if (m.kind === "demo") return <AssistantRow key={m.id}><DemoAnswer onFollowup={send} busy={busy} /></AssistantRow>
              if (m.kind === "draft") return <div key={m.id} className="flex items-start gap-3"><AiMark className="size-7 rounded-lg" /><DraftEmail /></div>
              const streaming = stream?.id === m.id
              const words = m.text.split(" ")
              return (
                <AssistantRow key={m.id}>
                  <p className="text-[14px] leading-[22px]">
                    {streaming ? words.slice(0, stream.shown).join(" ") : m.text}
                    {streaming && <span aria-hidden className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-brand align-[-3px]" />}
                  </p>
                  {!streaming && <div className="mt-2"><AnswerActions text={m.text} /></div>}
                </AssistantRow>
              )
            })}

            {typing && (
              <AssistantRow label="Keel AI is typing">
                <span className="flex h-7 items-center gap-1" role="status" aria-label="Keel AI is typing">
                  {[0, 150, 300].map((d) => <span key={d} className="size-1.5 animate-bounce rounded-full bg-ink-3" style={{ animationDelay: `${d}ms` }} />)}
                </span>
              </AssistantRow>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="shrink-0 bg-panel px-10 pt-2 pb-6 max-md:px-4">
          <form
            className="mx-auto max-w-[780px]"
            onSubmit={(e) => {
              e.preventDefault()
              send(draft)
            }}
          >
            <div className="rounded-lg border border-line bg-panel pt-3 pr-3 pb-2.5 pl-4 shadow-pop focus-within:border-line-2">
              <textarea
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                placeholder="Ask about your pipeline, or tell Keel what to do…"
                aria-label="Message Keel AI"
                className="field-sizing-content max-h-40 min-h-6 w-full resize-none bg-transparent text-[14px] leading-[22px] outline-none placeholder:text-ink-3"
              />
              <div className="mt-3.5 flex items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  <Button type="button" variant="bordered" size="icon-sm" className="size-[30px]" aria-label="Attach a file" onClick={() => toast("Attach a file", { description: "Uploads aren’t part of this demo." })}><Plus /></Button>
                  {record ? (
                    <span className="inline-flex h-[30px] items-center gap-1.5 rounded-[7px] border border-line-2 bg-panel pr-1 pl-2.5 text-[12.5px] font-medium">
                      <span className="text-ink-3" aria-hidden>@</span>{record}
                      <button type="button" aria-label={`Remove ${record} from context`} onClick={() => setRecord(null)} className="inline-flex size-5 items-center justify-center rounded-[5px] text-ink-3 hover:bg-hover hover:text-ink">
                        <X className="size-3" strokeWidth={1.7} />
                      </button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setRecord("Brightwell Health")} className="inline-flex h-[30px] items-center gap-1 rounded-[7px] border border-dashed border-line-2 px-2.5 text-[12.5px] font-medium text-ink-2 hover:bg-hover">
                      @ Add record
                    </button>
                  )}
                  <button
                    type="button"
                    aria-pressed={web}
                    onClick={() => setWeb((w) => !w)}
                    className={cn("inline-flex h-[30px] items-center gap-1.5 rounded-[7px] border px-2.5 text-[12.5px] font-medium", web ? "border-accent-line bg-accent-soft text-accent-text" : "border-line-2 bg-panel text-ink-2 hover:bg-hover")}
                  >
                    <Globe className="size-3.5" strokeWidth={1.7} aria-hidden />Web
                  </button>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button type="button" variant="ghost" size="icon-sm" aria-label="Dictate" onClick={() => toast("Voice input", { description: "Dictation works in the desktop app." })}><Mic /></Button>
                  <Button type="submit" size="icon" aria-label="Send message" disabled={!draft.trim() || busy}><ArrowUp /></Button>
                </div>
              </div>
            </div>
            <p className="mt-2 text-center text-[11.5px] text-ink-3">Keel AI can make mistakes. Check important details before sending.</p>
          </form>
        </div>
      </section>
    </div>
  )
}
