import { useState } from "react"
import { CalendarDays, ChevronRight, Download, Plus, TrendingDown } from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "@/components/common/Avatar"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { FilterChip } from "@/components/common/FilterChip"
import { KpiStrip } from "@/components/common/Kpi"
import { Meter } from "@/components/common/Meter"
import { StatusTag } from "@/components/common/StatusTag"
import { UnderlineTabs } from "@/components/common/UnderlineTabs"
import { PageBody } from "@/components/layout/PageBody"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { analyticsKpis, funnel, memberById, pipeline, teamQuarter, winLoss } from "@/data/mock-data"
import { num, usd } from "@/lib/format"
import { stageColor, type Stage } from "@/lib/status"
import { cn } from "@/lib/utils"
import { LeadSources } from "./LeadSources"
import { RevenueByMonth } from "./RevenueByMonth"

type Tab = "overview" | "revenue" | "pipeline" | "activity" | "team" | "saved"

const tabs = [
  { value: "overview", label: "Overview" },
  { value: "revenue", label: "Revenue" },
  { value: "pipeline", label: "Pipeline" },
  { value: "activity", label: "Activity" },
  { value: "team", label: "Team" },
  { value: "saved", label: "Saved reports", count: 12 },
] as const

const ranges = ["Jan 1 – Dec 6, 2026", "Last 12 months", "This quarter", "Last quarter"]
const compares = ["Previous year", "Previous period", "No comparison"]

function WinLoss() {
  const groups = [
    { title: `Won · ${winLoss.won.count}`, reasons: winLoss.won.reasons, fill: "bg-green", text: "text-green" },
    { title: `Lost · ${winLoss.lost.count}`, reasons: winLoss.lost.reasons, fill: "bg-red", text: "text-red" },
  ]
  return (
    <Card>
      <CardHeader title="Why we win and lose" description={`From ${winLoss.won.count + winLoss.lost.count} closed deals`} />
      <CardBody className="flex flex-col gap-4">
        {groups.map((g) => (
          <section key={g.title} aria-label={g.title}>
            <h3 className={cn("caps mb-2", g.text)}>{g.title}</h3>
            <ul className="flex flex-col gap-2">
              {g.reasons.map(([reason, pct]) => (
                <li key={reason}>
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span>{reason}</span>
                    <span className="num text-ink-2">{pct}%</span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-[3px] bg-hover" role="img" aria-label={`${reason}: ${pct}%`}>
                    <div className={cn("h-full rounded-[3px]", g.fill)} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </CardBody>
    </Card>
  )
}

function StageConversion() {
  const max = funnel[0].count
  const drop = funnel.findIndex((f) => "biggestDrop" in f && f.biggestDrop)
  return (
    <Card>
      <CardHeader
        title="Stage conversion"
        description="Deals created this year that reached each stage"
        actions={
          drop > 0 && (
            <StatusTag label="Biggest drop" tone="accent" dot={false}>
              <TrendingDown className="size-3" strokeWidth={1.7} aria-hidden />
              Biggest drop: {funnel[drop - 1].stage} → {funnel[drop].stage}
            </StatusTag>
          )
        }
      />
      <CardBody>
        <div className="overflow-x-auto">
          <ol className="grid min-w-[560px] grid-cols-6 items-end">
            {funnel.map((f, i) => {
              const isDrop = i === drop
              const rate = "rate" in f ? f.rate : undefined
              return (
                <li key={f.stage} className={cn("flex flex-col gap-2", i < funnel.length - 1 && "pr-3")}>
                  <div className="flex items-center justify-between">
                    <span className="text-[12.5px] font-medium">{f.stage}</span>
                    {rate != null && (
                      <span className={cn("num text-[11.5px]", isDrop ? "font-medium text-red" : "text-ink-3")}>
                        {rate}%<span className="sr-only"> converted from {funnel[i - 1].stage}{isDrop ? ", the biggest drop" : ""}</span>
                      </span>
                    )}
                  </div>
                  <span className="kpi num">{num(f.count)}</span>
                  <div
                    aria-hidden
                    className={cn("rounded-t-lg", isDrop && "ring-2 ring-red ring-offset-2 ring-offset-panel")}
                    style={{ height: Math.max(6, (f.count / max) * 120), background: stageColor[f.stage as Stage] }}
                  />
                </li>
              )
            })}
          </ol>
        </div>
        <hr className="mt-0 border-line" />
        <div className="flex flex-wrap justify-between gap-x-6 gap-y-1 pt-3 text-[12.5px] text-ink-2">
          <span>Overall lead → won: <b className="num font-semibold text-ink">{pipeline.leadToWon}%</b></span>
          <span>Median time lead → won: <b className="num font-semibold text-ink">38 days</b></span>
          <span>Deals stuck in Demo &gt; 21 days: <b className="num font-semibold text-red">14</b></span>
        </div>
      </CardBody>
    </Card>
  )
}

function TeamPerformance() {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Team performance"
        description="Quarter to date"
        actions={<Button variant="ghost" size="sm" onClick={() => toast("Full report", { description: "Team reports open from the Team tab in the full product." })}>Full report <ChevronRight /></Button>}
      />
      <div className="overflow-x-auto">
        <Table className="min-w-[640px]">
          <TableHeader>
            <TableRow>
              <TableHead>Rep</TableHead>
              <TableHead className="text-right">Won</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
              <TableHead className="text-right">Win rate</TableHead>
              <TableHead className="text-right">Avg. cycle</TableHead>
              <TableHead className="w-[200px]">Quota attainment</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teamQuarter.map((r) => {
              const m = memberById(r.member)
              const low = r.quota < 40
              return (
                <TableRow key={r.member}>
                  <TableCell>
                    <span className="flex items-center gap-2.5 font-medium"><Avatar initials={m.initials} tone={m.tone} size={24} />{m.name}</span>
                  </TableCell>
                  <TableCell className="num text-right">{r.won}</TableCell>
                  <TableCell className="num text-right font-medium">{usd(r.revenue)}</TableCell>
                  <TableCell className="num text-right">{r.winRate}%</TableCell>
                  <TableCell className="num text-right">{r.cycle}d</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2">
                      <Meter value={r.quota} tone={low ? "amber" : "accent"} label={`${m.name} quota attainment`} className="h-2 flex-1" />
                      <span className={cn("num w-[34px] text-right text-[11.5px]", low ? "font-medium text-amber" : "text-ink-2")}>{r.quota}%</span>
                    </span>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  )
}

function ChipMenu({ label, value, options, onChange, icon }: { label?: string; value: string; options: string[]; onChange: (v: string) => void; icon?: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <FilterChip
          label={label ?? ""}
          aria-label={`${label ?? "Date range"}: ${value}`}
          value={<span className="inline-flex items-center gap-1.5 font-semibold">{icon && <CalendarDays className="size-3.5 text-ink-3" strokeWidth={1.7} aria-hidden />}{value}</span>}
          className={label ? undefined : "gap-0"}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((o) => <DropdownMenuRadioItem key={o} value={o}>{o}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function AnalyticsPage() {
  const [tab, setTab] = useState<Tab>("overview")
  const [range, setRange] = useState(ranges[0])
  const [compare, setCompare] = useState(compares[0])

  return (
    <PageBody>
      <PageHeader
        title="Analytics"
        description="Revenue, conversion and team performance for New business."
        actions={
          <>
            <ChipMenu value={range} options={ranges} onChange={setRange} icon />
            <ChipMenu label="Compare" value={compare} options={compares} onChange={setCompare} />
            <Button variant="secondary" onClick={() => toast("Export started", { description: "A PDF of this dashboard will be emailed to you." })}><Download /> Export</Button>
            <Button onClick={() => toast("New report", { description: "The report builder isn’t part of this demo." })}><Plus /> New report</Button>
          </>
        }
      />

      <UnderlineTabs<Tab> label="Analytics sections" tabs={tabs} value={tab} onChange={setTab} />

      {tab === "overview" ? (
        <>
          <KpiStrip items={analyticsKpis} />
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
            <RevenueByMonth />
            <WinLoss />
          </div>
          <StageConversion />
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
            <TeamPerformance />
            <LeadSources />
          </div>
        </>
      ) : (
        <EmptyState
          icon={TrendingDown}
          title={`${tabs.find((t) => t.value === tab)?.label} reports aren’t in this demo`}
          description="The Overview tab has revenue, conversion, team and source reports."
          action={<Button variant="secondary" onClick={() => setTab("overview")}>Back to Overview</Button>}
          className="rounded-lg border border-line"
        />
      )}
    </PageBody>
  )
}
