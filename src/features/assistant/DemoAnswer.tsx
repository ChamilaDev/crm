import { useState } from "react"
import { CalendarDays, Check, Copy, Mail, Paperclip, RefreshCw, ThumbsDown, ThumbsUp, UserRound } from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "@/components/common/Avatar"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { Money } from "@/components/common/Money"
import { StatusTag } from "@/components/common/StatusTag"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { assistantDemo, companyById, deals } from "@/data/mock-data"
import { usdCompact } from "@/lib/format"
import { cn } from "@/lib/utils"

const followupIcon = [Mail, CalendarDays, UserRound]
const riskTotal = assistantDemo.rows.reduce((s, r) => s + (deals.find((d) => d.id === r.dealId)?.value ?? 0), 0)

/** Copy / regenerate / feedback row under an answer. */
export function AnswerActions({ text, sources }: { text: string; sources?: string }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null)
  return (
    <div className="flex flex-wrap items-center gap-0.5 text-ink-3">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Copy answer"
        onClick={() => {
          void navigator.clipboard?.writeText(text).catch(() => undefined)
          toast("Copied to clipboard")
        }}
      >
        <Copy />
      </Button>
      <Button variant="ghost" size="icon-sm" aria-label="Regenerate" onClick={() => toast("Regenerated", { description: "Same sources, same answer: nothing has changed since 4s ago." })}><RefreshCw /></Button>
      <Button variant="ghost" size="icon-sm" aria-label="Good answer" aria-pressed={vote === "up"} className={cn(vote === "up" && "text-accent-text")} onClick={() => setVote(vote === "up" ? null : "up")}><ThumbsUp /></Button>
      <Button variant="ghost" size="icon-sm" aria-label="Bad answer" aria-pressed={vote === "down"} className={cn(vote === "down" && "text-accent-text")} onClick={() => setVote(vote === "down" ? null : "down")}><ThumbsDown /></Button>
      {sources && <span className="ml-1.5 text-[11.5px]">Sources: {sources}</span>}
    </div>
  )
}

/** The scripted "deals at risk" answer: search step, summary, risk table, advice, follow-ups. */
export function DemoAnswer({ onFollowup, busy }: { onFollowup: (text: string) => void; busy: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <p className="flex items-center gap-1.5 text-[11.5px] text-ink-3"><Check className="size-3.5" strokeWidth={1.7} aria-hidden />{assistantDemo.searched}</p>
      <p className="text-[14px] leading-[22px]">
        Three deals worth <b className="font-semibold">{usdCompact(riskTotal)}</b> are likely to slip past December. All three have gone quiet after a buyer raised a question that nobody has answered yet.
      </p>
      <div className="overflow-x-auto rounded-lg border border-line">
        <Table className="min-w-[560px]">
          <TableHeader>
            <TableRow>
              <TableHead>Deal</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead>Signal</TableHead>
              <TableHead>Risk</TableHead>
              <TableHead><span className="sr-only">Action</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {assistantDemo.rows.map((r) => {
              const deal = deals.find((d) => d.id === r.dealId)!
              const company = companyById(deal.companyId)
              return (
                <TableRow key={r.dealId}>
                  <TableCell><span className="flex items-center gap-2 font-medium"><CompanyLogo name={company.name} color={company.color} size={20} />{company.name}</span></TableCell>
                  <TableCell className="text-right"><Money value={deal.value} /></TableCell>
                  <TableCell className="text-[12.5px] text-ink-2">{r.signal}</TableCell>
                  <TableCell><StatusTag label={r.risk} tone={r.risk === "High" ? "red" : "amber"} /></TableCell>
                  <TableCell className="text-right">
                    <Button variant="secondary" size="sm" onClick={() => toast.success(r.action, { description: `${company.name} · ${deal.name}` })}>{r.action}</Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col gap-2.5 text-[14px] leading-[22px]">
        <p><b className="font-semibold">Tidewater is the most urgent.</b> Grace Kim asked for the SOC 2 Type II report on Dec 4 and her security review can’t start without it. Lena owns the deal but is out until Tuesday.</p>
        <p>For Brightwell, Daniel has already proposed a Wednesday call with Legal. Confirming it today keeps the Dec 12 board date realistic.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {assistantDemo.followups.map((f, i) => {
          const Icon = followupIcon[i] ?? Mail
          return <Button key={f} variant="secondary" size="sm" disabled={busy} onClick={() => onFollowup(f)}><Icon /> {f}</Button>
        })}
      </div>
      <AnswerActions text={assistantDemo.answer} sources={assistantDemo.sources} />
    </div>
  )
}

/** The drafted reply to Grace, still being written (caret). */
export function DraftEmail() {
  return (
    <article aria-label="Drafted email to Grace Kim" className="min-w-0 flex-1 rounded-lg border border-line bg-panel shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-[12.5px]">
          <span className="text-ink-3">To</span>
          <Avatar initials="GK" tone={1} size={20} />
          <span className="font-medium">Grace Kim</span>
          <span className="text-ink-3">· Re: SOC 2 report request</span>
        </div>
        <StatusTag label="Attachment" variant="outline"><Paperclip className="size-3" strokeWidth={1.7} aria-hidden />Loomhaus_SOC2_TypeII_2026.pdf</StatusTag>
      </div>
      <div className="px-4 py-3.5 text-[14px] leading-[22px]">
        <p>Hi Grace, apologies for the wait. Our latest SOC 2 Type II report is attached, along with our pen-test summary from October.</p>
        <p className="mt-2.5">
          If it helps your review, our security lead can join a 20-minute call this week to walk your team through it.
          <span aria-hidden className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-brand align-[-3px]" />
        </p>
      </div>
    </article>
  )
}
