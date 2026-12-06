import { Link } from "react-router-dom"
import { ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet"
import { Avatar } from "@/components/common/Avatar"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { Money } from "@/components/common/Money"
import { Sparkline } from "@/components/common/Sparkline"
import { StageTag, StatusTag } from "@/components/common/StatusTag"
import { contacts, deals, memberById, type Company } from "@/data/mock-data"
import { num } from "@/lib/format"
import { toneFor, toneVar } from "@/lib/status"

type CompanySheetProps = { company: Company | null; onOpenChange: (open: boolean) => void }

/** Right sheet with a company's details, its contacts and its open deals. */
export function CompanySheet({ company, onOpenChange }: CompanySheetProps) {
  return (
    <Sheet open={company != null} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-[420px] gap-0 overflow-y-auto p-0 sm:max-w-[420px]">
        {company && <CompanyDetails company={company} />}
      </SheetContent>
    </Sheet>
  )
}

function CompanyDetails({ company: c }: { company: Company }) {
  const owner = memberById(c.owner)
  const people = contacts.filter((p) => p.companyId === c.id)
  const open = deals.filter((d) => d.companyId === c.id)

  return (
    <>
      <header className="flex items-center gap-3 border-b border-line px-5 pt-5 pb-4">
        <CompanyLogo name={c.name} color={c.color} size={40} />
        <div className="min-w-0 flex-1 pr-6">
          <SheetTitle className="truncate text-[15px] leading-[22px]">{c.name}</SheetTitle>
          <SheetDescription className="text-[12.5px] text-ink-3">{c.domain} · {c.industry}</SheetDescription>
        </div>
      </header>

      <div className="flex flex-col gap-6 px-5 py-5">
        <section aria-labelledby="co-health" className="flex items-center justify-between gap-3 rounded-[10px] border border-line bg-sunken px-3.5 py-3">
          <div>
            <h3 id="co-health" className="label-xs">Health · 8 weeks</h3>
            <StatusTag label={c.health} className="mt-1" />
          </div>
          <Sparkline values={c.health8w} domain={[0, 10]} color={toneVar[toneFor(c.health)]} width={120} height={32} label={`${c.name} health over 8 weeks`} />
        </section>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
          <div><dt className="label-xs">ARR</dt><dd className="num text-[13px] font-medium">{c.arr != null ? <Money value={c.arr} /> : "—"}</dd></div>
          <div><dt className="label-xs">Open pipeline</dt><dd className="num text-[13px] font-medium">{c.openPipeline != null ? <><Money value={c.openPipeline} compact /> <span className="text-ink-3">· {c.openDeals}</span></> : "—"}</dd></div>
          <div><dt className="label-xs">Employees</dt><dd className="num text-[13px]">{num(c.employees)}</dd></div>
          <div><dt className="label-xs">HQ</dt><dd className="text-[13px]">{c.hq}</dd></div>
          <div className="col-span-2"><dt className="label-xs">Owner</dt><dd className="mt-0.5 flex items-center gap-2 text-[13px]"><Avatar initials={owner.initials} tone={owner.tone} size={20} />{owner.name}</dd></div>
        </dl>

        <section aria-labelledby="co-people" className="flex flex-col gap-2.5">
          <h3 id="co-people" className="caps">Contacts <span className="num">{people.length}</span></h3>
          {people.length === 0 ? (
            <p className="text-[12.5px] text-ink-3">No contacts at {c.name} yet.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {people.map((p) => (
                <li key={p.id}>
                  <Link to={`/contacts/${p.id}`} className="flex items-center gap-2.5 rounded-md px-2 py-1.5 -mx-2 hover:bg-hover">
                    <Avatar initials={p.initials} tone={p.tone} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[12.5px] font-medium">{p.name}</span>
                      <span className="block truncate text-[11.5px] leading-4 text-ink-3">{p.title}</span>
                    </span>
                    <StatusTag label={p.lifecycle} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="co-deals" className="flex flex-col gap-2.5">
          <h3 id="co-deals" className="caps">Open deals <span className="num">{open.length}</span></h3>
          {open.length === 0 ? (
            <p className="text-[12.5px] text-ink-3">No open deals.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {open.map((d) => (
                <li key={d.id} className="rounded-[10px] border border-line px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[12.5px] font-medium">{d.name}</span>
                    <Money value={d.value} className="text-[12.5px] font-medium" />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <StageTag stage={d.stage} />
                    <span className="text-[11.5px] text-ink-3">Close {d.close} · {memberById(d.owner).name}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Button variant="secondary" asChild className="self-start">
          <Link to="/deals"><ExternalLink /> Open in pipeline</Link>
        </Button>
      </div>
    </>
  )
}
