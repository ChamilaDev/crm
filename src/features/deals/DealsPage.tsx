import { useMemo, useState } from "react"
import { ArrowDownWideNarrow, ArrowRight, Check, ChartLine, ChevronDown, Columns3, Eye, EyeOff, List, Plus, RefreshCcw, Search } from "lucide-react"
import { toast } from "sonner"
import { AvatarStack } from "@/components/common/Avatar"
import { EmptyState } from "@/components/common/EmptyState"
import { FilterChip } from "@/components/common/FilterChip"
import { IconTile } from "@/components/common/IconTile"
import { Segmented } from "@/components/common/Segmented"
import { StatusTag } from "@/components/common/StatusTag"
import { PageBody } from "@/components/layout/PageBody"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { companyById, team, type Deal } from "@/data/mock-data"
import { usdCompact } from "@/lib/format"
import { stages, type OpenStage } from "@/lib/status"
import { DealSheet } from "./DealSheet"
import { DealsBoard } from "./DealsBoard"
import { DealsForecast } from "./DealsForecast"
import { DealsList } from "./DealsList"
import { NewDealDialog } from "./NewDealDialog"
import {
  allBoardStages, closeDate, findColumn, initialBoard, pipelineSummary, sortIds, sortLabel, stageTotalsNow,
  type BoardStage, type Columns, type DealMap, type SortKey,
} from "./model"

type View = "board" | "list" | "forecast"
type PipelineId = "new" | "renewals"
type CloseRange = "month" | "quarter" | "next" | "any"
type ExtraFilter = "value" | "hot" | "quiet"

const pipelines: Record<PipelineId, string> = { new: "New business", renewals: "Renewals" }

/** Today is 6 Dec 2026. "This quarter" runs Dec–Feb, the next one Mar–May. */
const closeRanges: Record<CloseRange, { label: string; test: (d: Date) => boolean }> = {
  month: { label: "This month", test: (d) => d < new Date(2027, 0, 1) },
  quarter: { label: "This quarter", test: (d) => d < new Date(2027, 2, 1) },
  next: { label: "Next quarter", test: (d) => d >= new Date(2027, 2, 1) && d < new Date(2027, 5, 1) },
  any: { label: "Any time", test: () => true },
}

const extraFilters: Record<ExtraFilter, { label: string; test: (d: Deal) => boolean }> = {
  value: { label: "Value > $20K", test: (d) => d.value > 20000 },
  hot: { label: "Hot deals", test: (d) => d.flag === "Hot" },
  quiet: { label: "Quiet 7d+", test: (d) => (d.quietDays ?? 0) >= 7 },
}

let newId = 0

export function DealsPage() {
  const [board] = useState(initialBoard)
  const [map, setMap] = useState<DealMap>(board.map)
  const [columns, setColumns] = useState<Columns>(board.columns)
  const [history, setHistory] = useState<Record<string, string[]>>({})

  const [pipelineId, setPipelineId] = useState<PipelineId>("new")
  const [view, setView] = useState<View>("board")
  const [query, setQuery] = useState("")
  const [owners, setOwners] = useState<string[]>(team.map((m) => m.id))
  const [range, setRange] = useState<CloseRange>("quarter")
  const [extras, setExtras] = useState<ExtraFilter[]>(["value"])
  const [hideClosed, setHideClosed] = useState(true)
  const [sort, setSort] = useState<SortKey>("close")
  const [openId, setOpenId] = useState<string | null>(null)
  const [newStage, setNewStage] = useState<OpenStage | null>(null)

  const totals = useMemo(() => stageTotalsNow(map), [map])
  const summary = useMemo(() => pipelineSummary(map), [map])
  const renewals = pipelineId === "renewals"

  const isVisible = (id: string) => {
    const d = map[id]
    if (!d) return false
    const q = query.trim().toLowerCase()
    if (q && !`${d.name} ${companyById(d.companyId).name}`.toLowerCase().includes(q)) return false
    if (!owners.includes(d.owner)) return false
    if (!closeRanges[range].test(closeDate(d.close))) return false
    return extras.every((f) => extraFilters[f].test(d))
  }

  const stagesShown: BoardStage[] = hideClosed ? [...stages] : allBoardStages
  const visibleDeals = stagesShown.flatMap((s) => columns[s].filter(isVisible).map((id) => map[id]))

  /** Moves a card to another stage (from the sheet's stepper, or after a drop), with Undo. */
  const moveDeal = (id: string, to: BoardStage, alreadyInColumn = false) => {
    const deal = map[id]
    const from = deal.stage as BoardStage
    if (from === to) return
    if (!alreadyInColumn) {
      setColumns((c) => {
        const cur = findColumn(c, id)
        return cur ? { ...c, [cur]: c[cur].filter((x) => x !== id), [to]: [id, ...c[to]] } : c
      })
    }
    setMap((m) => ({ ...m, [id]: { ...m[id], stage: to } }))
    setHistory((h) => ({ ...h, [id]: [`Moved from ${from} to ${to}`, ...(h[id] ?? [])] }))
    const title = to === "Won" ? `Marked ${deal.name} as won` : to === "Lost" ? `Marked ${deal.name} as lost` : `Moved ${deal.name} to ${to}`
    toast.success(title, {
      description: hideClosed && (to === "Won" || to === "Lost") ? "Closed deals are hidden. Use View closed to see them." : undefined,
      action: {
        label: "Undo",
        onClick: () => {
          setColumns((c) => {
            const cur = findColumn(c, id)
            return cur ? { ...c, [cur]: c[cur].filter((x) => x !== id), [from]: [id, ...c[from].filter((x) => x !== id)] } : c
          })
          setMap((m) => ({ ...m, [id]: { ...m[id], stage: from } }))
          setHistory((h) => ({ ...h, [id]: (h[id] ?? []).slice(1) }))
        },
      },
    })
  }

  const applySort = (key: SortKey) => {
    setSort(key)
    if (key !== "manual") setColumns((c) => Object.fromEntries(allBoardStages.map((s) => [s, sortIds(c[s], map, key)])) as Columns)
  }

  const createDeal = (input: Omit<Deal, "id">) => {
    const id = `d-new-${++newId}`
    const deal: Deal = { ...input, id }
    setMap((m) => ({ ...m, [id]: deal }))
    setColumns((c) => ({ ...c, [deal.stage]: [id, ...c[deal.stage as BoardStage]] }))
    setNewStage(null)
    const matches = (() => {
      const d = deal
      return owners.includes(d.owner) && closeRanges[range].test(closeDate(d.close)) && extras.every((f) => extraFilters[f].test(d))
    })()
    toast.success(`Added ${deal.name} to ${deal.stage}`, {
      description: matches ? `${companyById(deal.companyId).name} · ${usdCompact(deal.value)}` : "It’s hidden by your current filters.",
    })
  }

  const toggleOwner = (id: string, on: boolean) => setOwners((o) => (on ? [...o, id] : o.filter((x) => x !== id)))
  const selectedOwners = team.filter((m) => owners.includes(m.id))
  const openDeal = openId ? map[openId] : null

  return (
    <PageBody>
      <PageHeader
        title="Deals"
        titleAddon={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-[13px]" aria-label={`Pipeline: ${pipelines[pipelineId]}`}>
                {pipelines[pipelineId]} <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Pipeline</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={pipelineId} onValueChange={(v) => setPipelineId(v as PipelineId)}>
                {(Object.keys(pipelines) as PipelineId[]).map((p) => <DropdownMenuRadioItem key={p} value={p}>{pipelines[p]}</DropdownMenuRadioItem>)}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        }
        description={
          renewals ? (
            <><span className="num font-medium text-ink">0</span> open · no renewals pipeline set up yet</>
          ) : (
            <>
              <span className="num font-medium text-ink">{summary.open}</span> open ·{" "}
              <span className="num font-medium text-ink">{usdCompact(summary.value)}</span> pipeline ·{" "}
              <span className="num font-medium text-ink">{usdCompact(summary.weighted)}</span> weighted
            </>
          )
        }
        actions={
          <>
            <Segmented<View>
              label="Deals view"
              value={view}
              onChange={setView}
              options={[
                { value: "board", label: "Board", icon: Columns3 },
                { value: "list", label: "List", icon: List },
                { value: "forecast", label: "Forecast", icon: ChartLine },
              ]}
            />
            <Button onClick={() => setNewStage("Lead")} disabled={renewals}><Plus /> New deal</Button>
          </>
        }
      />

      {renewals ? (
        <EmptyState
          icon={RefreshCcw}
          title="No renewals pipeline yet"
          description="Renewals will appear here once account renewal dates are synced from billing."
          action={<Button variant="secondary" onClick={() => setPipelineId("new")}>Back to New business</Button>}
          className="rounded-lg border border-line"
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-[220px] max-sm:w-full">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" strokeWidth={1.7} aria-hidden />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search deals" aria-label="Search deals" className="h-8 pl-8 shadow-none" />
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <FilterChip
                  label="Owner"
                  aria-label={`Owner: ${selectedOwners.length === team.length ? "everyone" : selectedOwners.map((m) => m.name).join(", ") || "nobody"}`}
                  value={selectedOwners.length ? <AvatarStack people={selectedOwners} size={20} max={3} /> : "None"}
                  className={selectedOwners.length < team.length ? "border-accent-line bg-accent-soft text-accent-text" : undefined}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-52">
                <DropdownMenuLabel>Owner</DropdownMenuLabel>
                {team.map((m) => (
                  <DropdownMenuCheckboxItem key={m.id} checked={owners.includes(m.id)} onCheckedChange={(on) => toggleOwner(m.id, on === true)} onSelect={(e) => e.preventDefault()}>
                    {m.name}
                  </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setOwners(team.map((m) => m.id))}>Everyone</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setOwners([team[0].id])}>Only me</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <FilterChip label="Close date" value={<span className="font-semibold">{closeRanges[range].label}</span>} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup value={range} onValueChange={(v) => setRange(v as CloseRange)}>
                  {(Object.keys(closeRanges) as CloseRange[]).map((r) => <DropdownMenuRadioItem key={r} value={r}>{closeRanges[r].label}</DropdownMenuRadioItem>)}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {extras.map((f) => (
              <FilterChip key={f} variant="active" label={extraFilters[f].label} onRemove={() => setExtras((x) => x.filter((y) => y !== f))} />
            ))}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <FilterChip variant="add" label="Add filter" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {(Object.keys(extraFilters) as ExtraFilter[]).map((f) => (
                  <DropdownMenuItem key={f} disabled={extras.includes(f)} onSelect={() => setExtras((x) => [...x, f])}>
                    {extraFilters[f].label}
                    {extras.includes(f) && <Check className="ml-auto" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <span className="flex-1" />

            <Button variant="ghost" size="sm" aria-pressed={hideClosed} onClick={() => setHideClosed((h) => !h)}>
              {hideClosed ? <EyeOff /> : <Eye />} Hide Won &amp; Lost
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" aria-label={`Sort: ${sortLabel[sort]}`}><ArrowDownWideNarrow /> {sortLabel[sort]}</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Sort cards by</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={sort} onValueChange={(v) => applySort(v as SortKey)}>
                  <DropdownMenuRadioItem value="close">Close date</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="value">Value</DropdownMenuRadioItem>
                  {sort === "manual" && <DropdownMenuRadioItem value="manual">Custom order</DropdownMenuRadioItem>}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {view === "board" && (
            <DealsBoard
              stagesShown={stagesShown}
              columns={columns}
              setColumns={setColumns}
              map={map}
              totals={totals}
              isVisible={isVisible}
              onOpen={setOpenId}
              onAdd={(s) => s !== "Won" && s !== "Lost" && setNewStage(s)}
              onStageChange={(id, to) => moveDeal(id, to, true)}
              onReorder={() => setSort("manual")}
            />
          )}
          {view === "list" && (
            visibleDeals.length ? <DealsList deals={visibleDeals} onOpen={setOpenId} /> : (
              <EmptyState icon={Search} title="No deals match" description="Try a wider close date or remove a filter." className="rounded-lg border border-line" />
            )
          )}
          {view === "forecast" && <DealsForecast deals={visibleDeals} />}

          <div className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-sunken px-4 py-3">
            <IconTile icon={Check} tone="green" />
            <p className="min-w-0 flex-1 text-[12.5px]">
              <span className="font-medium">Won this quarter: <span className="num">{usdCompact(summary.won.value)}</span></span>{" "}
              <span className="text-ink-2">across <span className="num">{summary.won.count}</span> deals · Lost: <span className="num">{usdCompact(summary.lost.value)}</span> across <span className="num">{summary.lost.count}</span></span>
            </p>
            <div className="flex items-center gap-2">
              <StatusTag label="Won" tone="green"><span className="num">Won {summary.won.count}</span></StatusTag>
              <StatusTag label="Lost" tone="red"><span className="num">Lost {summary.lost.count}</span></StatusTag>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setHideClosed(false)
                  setView("board")
                }}
              >
                View closed <ArrowRight />
              </Button>
            </div>
          </div>
        </>
      )}

      <DealSheet deal={openDeal} history={openId ? history[openId] ?? [] : []} onOpenChange={(o) => !o && setOpenId(null)} onMoveStage={(id, to) => moveDeal(id, to)} />
      <NewDealDialog stage={newStage} onOpenChange={(o) => !o && setNewStage(null)} onCreate={createDeal} />
    </PageBody>
  )
}
