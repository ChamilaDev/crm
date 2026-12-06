import { useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight, FileText, PenLine, Plus, RefreshCw, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { AiCard } from "@/components/common/AiCard"
import { StatusTag } from "@/components/common/StatusTag"
import { morningBrief } from "@/data/mock-data"

type Brief = (typeof morningBrief)[number]

/** Phrases the brief calls out in bold, as in the design. */
const emphasis = ["9 days", "97%", "SSO and data residency"]

function emphasize(text: string): ReactNode {
  const hit = emphasis.find((p) => text.includes(p))
  if (!hit) return text
  const i = text.indexOf(hit)
  return (
    <>
      {text.slice(0, i)}
      <b className="font-semibold">{hit}</b>
      {text.slice(i + hit.length)}
    </>
  )
}

const primaryIcon: Record<string, LucideIcon> = { "Draft follow-up": PenLine, "Create upsell deal": Plus, "Open prep notes": FileText }
/** Secondary actions that take the suggestion off the brief. */
const removes: Record<string, string> = { Snooze: "Snoozed until tomorrow", Dismiss: "Suggestion dismissed" }

export function MorningBrief() {
  const [hidden, setHidden] = useState<string[]>([])
  const visible = morningBrief.filter((b) => !hidden.includes(b.tag))

  const act = (b: Brief, action: string) => {
    const removal = removes[action]
    if (removal) {
      setHidden((h) => [...h, b.tag])
      toast(removal, {
        description: b.meta,
        action: { label: "Undo", onClick: () => setHidden((h) => h.filter((t) => t !== b.tag)) },
      })
      return
    }
    toast(action, { description: `${b.meta} · Keel AI will have this ready in a moment.` })
  }

  return (
    <AiCard
      title={
        <span className="flex items-center gap-2">
          Morning brief
          <StatusTag label="Updated 7:02" tone="accent" dot={false} className="h-5 text-[11px]" />
        </span>
      }
      actions={
        <>
          <Button variant="ghost" size="sm" onClick={() => toast("Brief regenerated", { description: "Nothing new since 7:02." })}>
            <RefreshCw /> Regenerate
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/assistant">Open in Keel AI <ArrowUpRight /></Link>
          </Button>
        </>
      }
    >
      {visible.length === 0 ? (
        <p className="rounded-[10px] border border-line bg-sunken px-3.5 py-3 text-ink-2">
          You’re clear for now. Keel AI will add new suggestions here as your day changes.
        </p>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-3">
          {visible.map((b) => {
            const [primary, secondary] = b.actions
            const Icon = primaryIcon[primary]
            return (
              <li key={b.tag} className="flex flex-col rounded-[10px] border border-line bg-sunken px-3.5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusTag label={b.tag} tone={b.tone} />
                  <span className="text-[11.5px] leading-4 text-ink-3">{b.meta}</span>
                </div>
                <p className="mt-2 flex-1 text-[12.5px] leading-[18px]">{emphasize(b.text)}</p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button variant="secondary" size="sm" onClick={() => act(b, primary)}>
                    {Icon && <Icon />} {primary}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => act(b, secondary)}>
                    {secondary}
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </AiCard>
  )
}
