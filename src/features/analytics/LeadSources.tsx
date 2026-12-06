import { Cell, Pie, PieChart } from "recharts"
import { Card, CardHeader } from "@/components/common/Card"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { leadSources } from "@/data/mock-data"

const NEW_DEALS = 412
const config = Object.fromEntries(leadSources.map((s) => [s.source, { label: s.source, color: s.color }])) satisfies ChartConfig

/** Donut of new deals by source with a legend and one insight. */
export function LeadSources() {
  return (
    <Card>
      <CardHeader title="Where deals come from" description="New deals by source, 2026" />
      <div className="flex flex-wrap items-center gap-5 p-4">
        <div className="relative size-[148px] shrink-0">
          <ChartContainer config={config} className="aspect-square size-[148px]" aria-hidden>
            <PieChart>
              <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="source" valueFormatter={(v) => `${v}%`} />} />
              <Pie data={leadSources} dataKey="pct" nameKey="source" innerRadius={46} outerRadius={62} startAngle={90} endAngle={-270} stroke="var(--panel)" strokeWidth={2} isAnimationActive={false}>
                {leadSources.map((s) => <Cell key={s.source} fill={s.color} />)}
              </Pie>
            </PieChart>
          </ChartContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="num text-[20px] leading-6 font-semibold">{NEW_DEALS}</span>
            <span className="text-[11px] text-ink-3">new deals</span>
          </div>
        </div>
        <ul className="flex min-w-[140px] flex-1 flex-col gap-2.5" aria-label={`${NEW_DEALS} new deals by source`}>
          {leadSources.map((s) => (
            <li key={s.source} className="flex items-center justify-between text-[12.5px]">
              <span className="flex items-center gap-1.5 text-ink-2"><span aria-hidden className="size-2 rounded-[2px]" style={{ background: s.color }} />{s.source}</span>
              <span className="num font-medium">{s.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="px-4 pb-4">
        <p className="rounded-md bg-sunken px-3 py-2.5 text-[11.5px] text-ink-2">
          <b className="font-medium text-ink">Referrals win 2.1× more often</b> than outbound and close 12 days faster.
        </p>
      </div>
    </Card>
  )
}
