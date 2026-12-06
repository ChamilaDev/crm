import { Link } from "react-router-dom"
import { ArrowRightLeft, Check, Clock, Mail, Phone, StickyNote, TriangleAlert, UserRound, X, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Avatar } from "@/components/common/Avatar"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { Feed, FeedItem } from "@/components/common/FeedItem"
import type { TileTone } from "@/components/common/IconTile"
import { Money } from "@/components/common/Money"
import { StageTag, StatusTag } from "@/components/common/StatusTag"
import { contactProfiles } from "@/data/contact-detail"
import { companyById, contacts, memberById, type Deal } from "@/data/mock-data"
import { quietTone, stageProbability, stages } from "@/lib/status"
import { cn } from "@/lib/utils"
import { DealFlag } from "./DealCard"
import type { BoardStage } from "./model"

type DealSheetProps = {
  deal: Deal | null
  /** Moves made this session, newest first ("Moved to Proposal"). */
  history: string[]
  onOpenChange: (open: boolean) => void
  onMoveStage: (id: string, to: BoardStage) => void
}

type Activity = { id: string; icon: LucideIcon; tone: TileTone; title: string; meta?: string; detail?: string }

const stepper: BoardStage[] = [...stages, "Won"]

function activityFor(deal: Deal, history: string[]): Activity[] {
  const items: Activity[] = history.map((h, i) => ({ id: `h${i}`, icon: ArrowRightLeft, tone: "accent", title: h, meta: "Just now" }))
  // Brightwell has a real timeline on Daniel Osei's record.
  if (deal.companyId === "brightwell") {
    for (const t of contactProfiles["daniel-osei"].timeline.slice(0, 4)) {
      if (t.kind === "email") items.push({ id: t.id, icon: Mail, tone: "blue", title: `${t.actor} replied to ${t.subject}`, meta: t.time })
      if (t.kind === "stage") items.push({ id: t.id, icon: ArrowRightLeft, tone: "green", title: `Moved from ${t.from} to ${t.to}`, meta: t.time, detail: t.detail })
      if (t.kind === "meeting") items.push({ id: t.id, icon: StickyNote, tone: "violet", title: `Meeting · ${t.title}`, meta: t.time, detail: t.nextStep && `Next step: ${t.nextStep}` })
      if (t.kind === "call") items.push({ id: t.id, icon: Phone, tone: "neutral", title: `Call · ${t.meta}`, meta: t.time, detail: t.text })
    }
    return items
  }
  if (deal.quietDays) {
    items.push({ id: "quiet", icon: TriangleAlert, tone: quietTone(deal.quietDays), title: `No reply in ${deal.quietDays} days`, detail: "A short call usually unblocks this stage." })
  }
  if (deal.lastTouch) items.push({ id: "touch", icon: Clock, tone: "neutral", title: `Last touch ${deal.lastTouch.toLowerCase()}` })
  items.push({ id: "owner", icon: UserRound, tone: "neutral", title: `Owned by ${memberById(deal.owner).name}`, detail: `Expected to close ${deal.close}` })
  return items
}

export function DealSheet({ deal, history, onOpenChange, onMoveStage }: DealSheetProps) {
  return (
    <Sheet open={deal != null} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[440px] gap-0 overflow-y-auto p-0 sm:max-w-[440px]">
        {deal && <DealDetails deal={deal} history={history} onMoveStage={onMoveStage} />}
      </SheetContent>
    </Sheet>
  )
}

function DealDetails({ deal, history, onMoveStage }: Omit<DealSheetProps, "deal" | "onOpenChange"> & { deal: Deal }) {
  const company = companyById(deal.companyId)
  const owner = memberById(deal.owner)
  const people = contacts.filter((c) => c.companyId === deal.companyId)
  const reached = stepper.indexOf(deal.stage as BoardStage)
  const lost = deal.stage === "Lost"
  const prob = deal.stage === "Won" ? 100 : lost ? 0 : stageProbability[deal.stage]

  return (
    <>
      <header className="border-b border-line px-5 pt-5 pb-4">
        <div className="flex items-center gap-2 pr-8">
          <CompanyLogo name={company.name} color={company.color} size={24} />
          <span className="truncate text-[12.5px] text-ink-2">{company.name}</span>
          <DealFlag deal={deal} />
        </div>
        <SheetTitle className="mt-2 text-[18px] leading-[26px]">{deal.name}</SheetTitle>
        <SheetDescription className="sr-only">Deal details, stage, contacts and recent activity</SheetDescription>
        <div className="mt-1 flex items-center gap-2">
          <Money value={deal.value} className="kpi" />
          <StageTag stage={deal.stage} />
        </div>
      </header>

      <div className="flex flex-col gap-6 px-5 py-5">
        <section aria-labelledby="deal-stage">
          <div className="mb-3 flex items-center justify-between">
            <h3 id="deal-stage" className="caps">Stage</h3>
            {!lost && deal.stage !== "Won" && (
              <Button variant="ghost" size="sm" className="h-6 px-1.5 text-red" onClick={() => onMoveStage(deal.id, "Lost")}><X /> Mark lost</Button>
            )}
          </div>
          <ol className="flex gap-1">
            {stepper.map((s, i) => {
              const done = !lost && i < reached
              const current = !lost && i === reached
              return (
                <li key={s} className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onMoveStage(deal.id, s)}
                    aria-current={current ? "step" : undefined}
                    aria-label={`${s}${current ? " (current stage)" : ""}`}
                    className="group flex w-full flex-col gap-1.5 rounded-md p-1 text-left hover:bg-hover"
                  >
                    <span className={cn("h-1.5 rounded-full", done || current ? "bg-brand" : "bg-line-2", current && "ring-2 ring-accent-line")} />
                    <span className={cn("flex items-center gap-1 truncate text-[11px] font-medium", current ? "text-ink" : "text-ink-3 group-hover:text-ink-2")}>
                      {done && <Check className="size-3 shrink-0 text-accent-text" strokeWidth={2} aria-hidden />}
                      {s}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          {lost && <p className="mt-2 text-[12.5px] text-red">Marked lost. Pick a stage to reopen it.</p>}
        </section>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div><dt className="label-xs">Close date</dt><dd className="text-[13px]">{deal.close}</dd></div>
          <div><dt className="label-xs">Probability</dt><dd className="num text-[13px]">{prob}%</dd></div>
          <div><dt className="label-xs">Owner</dt><dd className="mt-0.5 flex items-center gap-2 text-[13px]"><Avatar initials={owner.initials} tone={owner.tone} size={20} />{owner.name}</dd></div>
          <div><dt className="label-xs">Company</dt><dd className="text-[13px]"><Link to={`/companies?company=${company.id}`} className="font-medium text-accent-text hover:underline">{company.name}</Link></dd></div>
        </dl>

        <section aria-labelledby="deal-people" className="flex flex-col gap-2">
          <h3 id="deal-people" className="caps">Contacts <span className="num">{people.length}</span></h3>
          {people.length === 0 ? (
            <p className="text-[12.5px] text-ink-3">No contacts linked yet.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {people.map((p) => (
                <li key={p.id}>
                  <Link to={`/contacts/${p.id}`} className="-mx-2 flex items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-hover">
                    <Avatar initials={p.initials} tone={p.tone} size={24} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-medium">{p.name}</span>
                      <span className="block truncate text-[11.5px] leading-4 text-ink-3">{p.title}</span>
                    </span>
                    {p.tags?.includes("Champion") && <StatusTag label="Champion" variant="outline" className="h-5 text-[11px]" />}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="deal-activity" className="flex flex-col gap-3">
          <h3 id="deal-activity" className="caps">Recent activity</h3>
          <Feed>
            {activityFor(deal, history).map((a) => (
              <FeedItem key={a.id} icon={a.icon} tone={a.tone} meta={a.meta} title={<p className="text-[12.5px] leading-[18px] font-medium">{a.title}</p>}>
                {a.detail && <p className="-mt-1 text-[11.5px] leading-4 text-ink-3">{a.detail}</p>}
              </FeedItem>
            ))}
          </Feed>
        </section>
      </div>
    </>
  )
}
