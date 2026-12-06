import type { ReactNode } from "react"
import { Link } from "react-router-dom"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { AiMark } from "@/components/common/AiCard"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { StatusTag } from "@/components/common/StatusTag"
import type { ContactProfile } from "@/data/contact-detail"
import { companyById, deals, type Contact } from "@/data/mock-data"
import { num, usd, usdCompact } from "@/lib/format"
import { stageProbability, stages } from "@/lib/status"
import { cn } from "@/lib/utils"

export type PanelTask = { id: string; title: string; due: string; overdue: boolean; done: boolean }

type InsightsPanelProps = {
  contact: Contact
  profile: ContactProfile
  tasks: PanelTask[]
  onToggleTask: (id: string) => void
}

function SideCard({ title, count, action, children }: { title: string; count?: number; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-panel">
      <header className="flex items-center justify-between gap-2 px-4 pt-3.5">
        <h3>
          {title} {count != null && <span className="num font-medium text-ink-3">{count}</span>}
        </h3>
        {action}
      </header>
      <div className="flex flex-col gap-2.5 px-4 pt-3.5 pb-4">{children}</div>
    </section>
  )
}

/** Right column: relationship, deals, company, open tasks. Shown inline ≥1280px, in a Sheet below. */
export function InsightsPanel({ contact: c, profile, tasks, onToggleTask }: InsightsPanelProps) {
  const company = companyById(c.companyId)
  const openDeals = deals.filter((d) => d.companyId === c.companyId)
  const open = tasks.filter((t) => !t.done).length

  return (
    <div className="flex flex-col gap-4">
      <section className="ai-border rounded-lg p-3.5">
        <div className="flex items-center gap-2">
          <AiMark size={20} />
          <h3 className="flex-1">Relationship</h3>
          <StatusTag label={profile.relationship.label} dot={false} className="h-5 text-[11px]" />
        </div>
        <p className="mt-2 text-[12.5px] leading-[18px] text-ink-2">{profile.relationship.text}</p>
      </section>

      <SideCard
        title="Deals"
        count={openDeals.length + profile.pastDeals.length}
        action={<Button variant="ghost" size="icon-sm" className="size-[26px]" aria-label="Add deal" onClick={() => toast("New deal", { description: "This demo workspace doesn’t save new records." })}><Plus /></Button>}
      >
        {openDeals.length + profile.pastDeals.length === 0 && <p className="text-[12.5px] text-ink-3">No deals with {company.name} yet.</p>}
        {openDeals.map((d) => {
          const reached = stages.findIndex((s) => s === d.stage)
          return (
            <Link key={d.id} to="/deals" className="block rounded-[10px] border border-line bg-sunken p-3 transition-colors hover:border-line-2">
              <div className="flex justify-between gap-2 text-[12.5px]">
                <p className="truncate font-medium">{d.name}</p>
                <span className="num font-medium">{usdCompact(d.value)}</span>
              </div>
              <div className="mt-2.5 flex h-1 gap-[3px]" role="img" aria-label={`Stage ${reached + 1} of ${stages.length}`}>
                {stages.map((s, i) => <span key={s} className={cn("flex-1 rounded-[3px]", i < reached ? "bg-brand" : "bg-line-2")} />)}
              </div>
              <div className="mt-2 flex justify-between text-[11.5px] leading-4">
                <span className="text-ink-2">{d.stage} · {stageProbability[d.stage]}%</span>
                <span className="text-ink-3">Close {d.close}</span>
              </div>
            </Link>
          )
        })}
        {profile.pastDeals.map((d) => (
          <div key={d.name} className="rounded-[10px] border border-line bg-sunken p-3">
            <div className="flex justify-between gap-2 text-[12.5px]">
              <p className="truncate font-medium">{d.name}</p>
              <span className="num font-medium">{usdCompact(d.value)}</span>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <StatusTag label={d.stage} className="h-5 text-[11px]" />
              <span className="text-[11.5px] text-ink-3">{d.date}</span>
            </div>
          </div>
        ))}
      </SideCard>

      <SideCard title="Company" action={<Link to={`/companies?company=${company.id}`} className="text-[11.5px] font-medium text-accent-text hover:underline">Open</Link>}>
        <div className="flex items-center gap-2">
          <CompanyLogo name={company.name} color={company.color} size={30} className="size-8" />
          <div>
            <p className="text-[12.5px] font-medium">{company.name}</p>
            <p className="text-[11.5px] leading-4 text-ink-3">{company.domain}</p>
          </div>
        </div>
        <dl className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2.5">
          <div><dt className="label-xs">Industry</dt><dd className="text-[12.5px]">{company.industry}</dd></div>
          <div><dt className="label-xs">Employees</dt><dd className="num text-[12.5px]">{num(company.employees)}</dd></div>
          <div><dt className="label-xs">ARR with us</dt><dd className="num text-[12.5px]">{company.arr != null ? usd(company.arr) : "—"}</dd></div>
          <div><dt className="label-xs">HQ</dt><dd className="text-[12.5px]">{company.hq}</dd></div>
        </dl>
      </SideCard>

      <SideCard title="Open tasks" action={<span className="num text-[11.5px] text-ink-3">{open}</span>}>
        {tasks.length === 0 && <p className="text-[12.5px] text-ink-3">Nothing open. Add one from the composer.</p>}
        {tasks.map((t) => {
          const id = `panel-task-${t.id}`
          return (
            <div key={t.id} className="flex items-start gap-2">
              <Checkbox id={id} checked={t.done} onCheckedChange={() => onToggleTask(t.id)} className="mt-0.5" />
              <label htmlFor={id} className="cursor-pointer">
                <span className={cn("block text-[12.5px] leading-[18px]", t.done && "text-ink-3 line-through")}>{t.title}</span>
                <span className={cn("block text-[11.5px] leading-4", t.overdue && !t.done ? "font-medium text-red" : "text-ink-3")}>
                  {t.done ? "Done" : t.overdue ? `Overdue · ${t.due}` : `Due ${t.due}`}
                </span>
              </label>
            </div>
          )
        })}
      </SideCard>
    </div>
  )
}
