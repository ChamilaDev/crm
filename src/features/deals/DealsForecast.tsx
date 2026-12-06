import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { Legend } from "@/components/common/Legend"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { Deal } from "@/data/mock-data"
import { usd, usdCompact } from "@/lib/format"
import { closeMonthKey, monthLabel } from "./model"

/** Commit = deals in Negotiation (80%). Best case adds Demo and Proposal. */
const COMMIT = new Set(["Negotiation"])
const UPSIDE = new Set(["Demo", "Proposal"])

type Month = { key: string; commit: number; best: number; count: number }

function byMonth(deals: Deal[]): Month[] {
  const m = new Map<string, Month>()
  for (const d of deals) {
    if (!COMMIT.has(d.stage) && !UPSIDE.has(d.stage)) continue
    const key = closeMonthKey(d.close)
    const row = m.get(key) ?? { key, commit: 0, best: 0, count: 0 }
    if (COMMIT.has(d.stage)) row.commit += d.value
    row.best += d.value
    row.count += 1
    m.set(key, row)
  }
  return [...m.values()].sort((a, b) => a.key.localeCompare(b.key))
}

/** One bar per close month: the solid part is commit, the tinted part is the rest of best case. */
export function DealsForecast({ deals }: { deals: Deal[] }) {
  const months = byMonth(deals)
  const max = Math.max(1, ...months.map((m) => m.best))
  const totalCommit = months.reduce((s, m) => s + m.commit, 0)
  const totalBest = months.reduce((s, m) => s + m.best, 0)

  return (
    <Card>
      <CardHeader
        title="Forecast by close month"
        description="Deals on the board that match your filters. Commit is Negotiation; best case adds Demo and Proposal."
        actions={
          <div className="flex items-center gap-4">
            <Legend color="var(--accent-brand)" label="Commit" value={usdCompact(totalCommit)} />
            <Legend color="var(--accent-line)" label="Best case" value={usdCompact(totalBest)} />
          </div>
        }
      />
      <CardBody>
        {months.length === 0 ? (
          <p className="py-10 text-center text-ink-3">No Demo, Proposal or Negotiation deals match these filters.</p>
        ) : (
          <>
            <div aria-hidden className="flex h-[260px] items-end gap-6 border-b border-line px-2 sm:gap-10">
              {months.map((m) => (
                <Tooltip key={m.key}>
                  <TooltipTrigger asChild>
                    <div className="flex h-full max-w-[120px] min-w-12 flex-1 flex-col items-center justify-end gap-1.5">
                      <span className="num text-xs font-medium text-ink">{usdCompact(m.best)}</span>
                      <div className="flex w-full flex-col gap-[2px]" style={{ height: `${(m.best / max) * 200}px` }}>
                        {m.best > m.commit && <span className="min-h-1 rounded-t-[4px] bg-accent-line" style={{ flex: m.best - m.commit }} />}
                        {m.commit > 0 && <span className={m.best > m.commit ? "min-h-1 bg-brand" : "min-h-1 rounded-t-[4px] bg-brand"} style={{ flex: m.commit }} />}
                      </div>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="top" className="num">
                    {monthLabel(m.key)} · commit {usdCompact(m.commit)} · best case {usdCompact(m.best)} · {m.count} deals
                  </TooltipContent>
                </Tooltip>
              ))}
            </div>
            <div aria-hidden className="flex gap-6 px-2 pt-2 sm:gap-10">
              {months.map((m) => (
                <span key={m.key} className="max-w-[120px] min-w-12 flex-1 text-center text-xs text-ink-3">{monthLabel(m.key)}</span>
              ))}
            </div>
            <table className="sr-only">
              <caption>Forecast by close month</caption>
              <thead><tr><th>Month</th><th>Commit</th><th>Best case</th><th>Deals</th></tr></thead>
              <tbody>
                {months.map((m) => (
                  <tr key={m.key}><td>{monthLabel(m.key)}</td><td>{usd(m.commit)}</td><td>{usd(m.best)}</td><td>{m.count}</td></tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </CardBody>
    </Card>
  )
}
