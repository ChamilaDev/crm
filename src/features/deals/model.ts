// Deals board state: which deals sit in which column, in what order, and the stage totals.
import { deals as seedDeals, pipeline, stageTotals, type Deal } from "@/data/mock-data"
import { stageProbability, stages, type OpenStage, type Stage } from "@/lib/status"

export type BoardStage = OpenStage | "Won" | "Lost"
export const closedStages = ["Won", "Lost"] as const
export const allBoardStages: BoardStage[] = [...stages, ...closedStages]

export type Columns = Record<BoardStage, string[]>
export type DealMap = Record<string, Deal>

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Today is 6 Dec 2026: December closes are this year, everything else next year. */
export function closeDate(close: string): Date {
  const [mon, day] = close.split(" ")
  const m = MONTHS.indexOf(mon)
  return new Date(m === 11 ? 2026 : 2027, m, Number(day) || 1)
}
export const closeMonthKey = (close: string) => {
  const d = closeDate(close)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
}
export const monthLabel = (key: string) => {
  const [y, m] = key.split("-").map(Number)
  return `${MONTHS[m - 1]} ${y}`
}

export type SortKey = "close" | "value" | "manual"
export const sortLabel: Record<SortKey, string> = { close: "Close date", value: "Value", manual: "Custom order" }

export function sortIds(ids: string[], map: DealMap, key: SortKey): string[] {
  if (key === "manual") return ids
  return [...ids].sort((a, b) =>
    key === "value" ? map[b].value - map[a].value : closeDate(map[a].close).getTime() - closeDate(map[b].close).getTime(),
  )
}

export function initialBoard(): { map: DealMap; columns: Columns } {
  const map: DealMap = Object.fromEntries(seedDeals.map((d) => [d.id, d]))
  const columns = Object.fromEntries(allBoardStages.map((s) => [s, sortIds(seedDeals.filter((d) => d.stage === s).map((d) => d.id), map, "close")])) as Columns
  return { map, columns }
}

/** Where each seed deal started, so moves can be netted against the whole-pipeline totals. */
const origin: Record<string, Stage> = Object.fromEntries(seedDeals.map((d) => [d.id, d.stage]))

export type StageTotal = { count: number; value: number }

/**
 * Column header totals: the whole-pipeline figures from stageTotals (and won/lost this quarter),
 * adjusted by every card that has moved in or out, plus new deals.
 */
export function stageTotalsNow(map: DealMap): Record<BoardStage, StageTotal> {
  const t: Record<BoardStage, StageTotal> = {
    ...Object.fromEntries(stages.map((s) => [s, { ...stageTotals[s] }])),
    Won: { count: pipeline.wonQCount, value: pipeline.wonQ },
    Lost: { count: pipeline.lostQCount, value: pipeline.lostQ },
  } as Record<BoardStage, StageTotal>

  for (const d of Object.values(map)) {
    const from = origin[d.id] as BoardStage | undefined
    const to = d.stage as BoardStage
    if (from === to) continue
    if (from) {
      t[from].count -= 1
      t[from].value -= d.value
    }
    t[to].count += 1
    t[to].value += d.value
  }
  return t
}

/** Summary line figures, starting from `pipeline` and adjusted the same way. */
export function pipelineSummary(map: DealMap) {
  const t = stageTotalsNow(map)
  const open = stages.reduce((s, st) => s + t[st].count, 0)
  const value = stages.reduce((s, st) => s + t[st].value, 0)
  let weighted = pipeline.weighted
  for (const d of Object.values(map)) {
    const from = origin[d.id]
    if (from === d.stage) continue
    const p = (s: Stage | undefined) => (s && s !== "Won" && s !== "Lost" ? stageProbability[s] / 100 : 0)
    weighted += d.value * (p(d.stage) - p(from))
  }
  return { open, value, weighted, won: t.Won, lost: t.Lost }
}

export const findColumn = (columns: Columns, id: string): BoardStage | undefined =>
  allBoardStages.find((s) => columns[s].includes(id))
