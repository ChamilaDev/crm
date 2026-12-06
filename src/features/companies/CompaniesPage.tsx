import { useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Building2, ChevronLeft, ChevronRight, CircleDollarSign, Columns3, Plus, Search, Sparkles, TrendingUp, TriangleAlert } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar } from "@/components/common/Avatar"
import { Card } from "@/components/common/Card"
import { ANY, ChipSelect } from "@/components/common/ChipSelect"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { EmptyState } from "@/components/common/EmptyState"
import { FilterChip } from "@/components/common/FilterChip"
import { Delta, StatCard } from "@/components/common/Kpi"
import { Money } from "@/components/common/Money"
import { Segmented } from "@/components/common/Segmented"
import { Sparkline } from "@/components/common/Sparkline"
import { StatusTag } from "@/components/common/StatusTag"
import { PageBody } from "@/components/layout/PageBody"
import { PageHeader } from "@/components/layout/PageHeader"
import { companies, companyStats, memberById, workspace, type Company, type Health } from "@/data/mock-data"
import { num, usdCompact } from "@/lib/format"
import { toneFor, toneVar } from "@/lib/status"
import { CompanySheet } from "./CompanySheet"

type Segment = "all" | "customers" | "prospects" | "churned"

/** Page 1 of the accounts table: the first 11, as in the design. Any company still opens via ?company=id. */
const PAGE_SIZE = 11
const accounts = companies.slice(0, PAGE_SIZE)
const healths: Health[] = ["Healthy", "Watch", "At risk", "New", "Cold"]
const industries = [...new Set(accounts.map((c) => c.industry))].sort()

const inSegment: Record<Segment, (c: Company) => boolean> = {
  all: () => true,
  customers: (c) => c.arr != null,
  prospects: (c) => c.arr == null,
  // No churned accounts in the demo data.
  churned: () => false,
}

export function CompaniesPage() {
  const [params, setParams] = useSearchParams()
  const [segment, setSegment] = useState<Segment>("all")
  const [query, setQuery] = useState("")
  const [industry, setIndustry] = useState(ANY)
  const [health, setHealth] = useState(ANY)

  const openId = params.get("company")
  const openCompany = companies.find((c) => c.id === openId) ?? null
  const openSheet = (id: string | null) =>
    setParams((p) => {
      const next = new URLSearchParams(p)
      if (id) next.set("company", id)
      else next.delete("company")
      return next
    })

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return accounts
      .filter(inSegment[segment])
      .filter((c) => industry === ANY || c.industry === industry)
      .filter((c) => health === ANY || c.health === health)
      .filter((c) => !q || [c.name, c.domain, c.hq].some((s) => s.toLowerCase().includes(q)))
  }, [segment, industry, health, query])

  const filtered = segment !== "all" || industry !== ANY || health !== ANY || query.trim() !== ""
  const clear = () => { setSegment("all"); setIndustry(ANY); setHealth(ANY); setQuery("") }

  return (
    <PageBody className="gap-4">
      <PageHeader
        title="Companies"
        count={workspace.counts.companies}
        description="Accounts enriched automatically from domain, LinkedIn and product usage."
        actions={
          <>
            <Button variant="secondary" onClick={() => toast("Enrichment queued", { description: `${num(workspace.counts.companies)} companies · results appear as they finish.` })}><Sparkles /> Enrich all</Button>
            <Button onClick={() => toast("New company", { description: "This demo workspace doesn’t save new records." })}><Plus /> New company</Button>
          </>
        }
      />

      <section aria-label="Account summary" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Customers" value={companyStats.customers} icon={Building2} tone="green" hint={`+${companyStats.customersAddedQ} this quarter`} />
        <StatCard label="Total ARR" value={usdCompact(companyStats.totalArr)} icon={CircleDollarSign} tone="accent" hint={<Delta value={`+${companyStats.arrYoY}%`} tone="green" hint="year on year" />} />
        <StatCard label="Net revenue retention" value={`${companyStats.nrr}%`} icon={TrendingUp} tone="blue" hint="Trailing 12 months" />
        <StatCard label="Accounts at risk" value={companyStats.atRisk} icon={TriangleAlert} tone="red" hint={`${usdCompact(companyStats.atRiskArr)} ARR up for renewal`} />
      </section>

      <div className="flex flex-wrap items-center gap-2">
        <Segmented<Segment>
          label="Account type"
          value={segment}
          onChange={setSegment}
          options={[{ value: "all", label: "All" }, { value: "customers", label: "Customers" }, { value: "prospects", label: "Prospects" }, { value: "churned", label: "Churned" }]}
        />
        <div className="relative w-[240px] max-sm:w-full">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" strokeWidth={1.7} aria-hidden />
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search companies" aria-label="Search companies by name, domain or HQ" className="h-8 pl-8 text-[13px]" />
        </div>
        <ChipSelect label="Industry" value={industry} onChange={setIndustry} options={industries.map((i) => ({ value: i, label: i }))} />
        <ChipSelect label="Health" value={health} onChange={setHealth} options={healths.map((h) => ({ value: h, label: h }))} />
        <FilterChip label="Add filter" variant="add" onClick={() => toast("More filters", { description: "Not available in the demo workspace." })} />
        <span className="flex-1" />
        <Button variant="ghost" size="sm" onClick={() => toast("Columns", { description: "Column settings aren’t available in the demo." })}><Columns3 /> Columns</Button>
      </div>

      {rows.length === 0 ? (
        <Card>
          <EmptyState
            icon={segment === "churned" ? Building2 : Search}
            title={segment === "churned" ? "No churned accounts" : "No companies match"}
            description={segment === "churned" ? "Every customer is still with you. Accounts that cancel will show up here." : "Try another name or loosen the filters."}
            action={<Button variant="secondary" size="sm" onClick={clear}>Show all companies</Button>}
          />
        </Card>
      ) : (
        <div className="overflow-hidden rounded-lg border border-line">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead className="text-right">Employees</TableHead>
                <TableHead>HQ</TableHead>
                <TableHead className="text-right">ARR</TableHead>
                <TableHead className="text-right">Open pipeline</TableHead>
                <TableHead>Health · 8 weeks</TableHead>
                <TableHead>Owner</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((c) => {
                const owner = memberById(c.owner)
                return (
                  <TableRow key={c.id} data-state={openId === c.id ? "selected" : undefined} className="cursor-pointer" onClick={() => openSheet(c.id)}>
                    <TableCell>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); openSheet(c.id) }}
                        className="flex items-center gap-2.5 text-left"
                        aria-haspopup="dialog"
                      >
                        <CompanyLogo name={c.name} color={c.color} size={30} />
                        <span>
                          <span className="block font-medium hover:underline">{c.name}</span>
                          <span className="block text-[11.5px] leading-4 text-ink-3">{c.domain}</span>
                        </span>
                      </button>
                    </TableCell>
                    <TableCell className="text-[12.5px] text-ink-2">{c.industry}</TableCell>
                    <TableCell className="num text-right text-[12.5px]">{num(c.employees)}</TableCell>
                    <TableCell className="text-[12.5px] text-ink-2">{c.hq}</TableCell>
                    <TableCell className="text-right text-[12.5px] font-medium">{c.arr != null ? <Money value={c.arr} /> : <span className="text-ink-3">—</span>}</TableCell>
                    <TableCell className="num text-right text-[12.5px]">
                      {c.openPipeline != null ? <>{usdCompact(c.openPipeline)}<span className="text-ink-3"> · {c.openDeals}</span></> : <span className="text-ink-3">—</span>}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2.5">
                        <Sparkline values={c.health8w} domain={[0, 10]} color={toneVar[toneFor(c.health)]} label={`${c.health}, 8-week trend`} />
                        <StatusTag label={c.health} />
                      </span>
                    </TableCell>
                    <TableCell><Avatar initials={owner.initials} tone={owner.tone} name={owner.name} /></TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-sunken px-4 py-2.5">
            <span className="num text-[12.5px] text-ink-3">
              {filtered ? `${rows.length} ${rows.length === 1 ? "match" : "matches"} on this page` : `Showing 1–${rows.length} of ${num(workspace.counts.companies)}`}
            </span>
            <div className="flex items-center gap-1">
              <Button variant="secondary" size="icon-sm" disabled aria-label="Previous page"><ChevronLeft /></Button>
              <span className="num px-1.5 text-[12.5px] text-ink-2">Page 1 of {num(Math.ceil(workspace.counts.companies / PAGE_SIZE))}</span>
              <Button variant="secondary" size="icon-sm" aria-label="Next page" onClick={() => toast("Only the first page is loaded", { description: "The demo workspace shows one page of sample accounts." })}><ChevronRight /></Button>
            </div>
          </div>
        </div>
      )}

      <CompanySheet company={openCompany} onOpenChange={(o) => !o && openSheet(null)} />
    </PageBody>
  )
}
