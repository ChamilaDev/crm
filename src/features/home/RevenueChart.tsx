import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { Delta } from "@/components/common/Kpi"
import { Legend } from "@/components/common/Legend"
import { wonWeekly } from "@/data/mock-data"
import { usd, usdCompact } from "@/lib/format"

const config = {
  thisQuarter: { label: "This quarter", color: "var(--accent-brand)" },
  lastQuarter: { label: "Last quarter", color: "var(--ink-4)" },
} satisfies ChartConfig

const data = wonWeekly.labels.map((week, i) => ({
  week,
  thisQuarter: wonWeekly.thisQuarter[i] * 1000,
  lastQuarter: wonWeekly.lastQuarter[i] * 1000,
}))

const ticks = [0, 40000, 80000, 120000]
const axisTick = { fill: "var(--ink-3)", fontSize: 11 }

/** Weekly revenue won: accent area for this quarter, dashed ink-4 line for last quarter. */
export function RevenueChart() {
  return (
    <Card className="lg:col-span-7">
      <CardHeader
        title="Revenue won"
        description="Weekly, last 13 weeks"
        actions={
          <div className="flex flex-wrap gap-3">
            <Legend color={config.thisQuarter.color} label="This quarter" />
            <Legend color={config.lastQuarter.color} label="Last quarter" />
          </div>
        }
      />
      <CardBody>
        <div className="mb-2 flex items-baseline gap-2">
          <span className="kpi">{usdCompact(wonWeekly.total)}</span>
          <Delta value={`+${wonWeekly.delta}%`} tone="green" hint="vs last quarter" />
        </div>

        <ChartContainer config={config} className="aspect-auto h-[236px] w-full" aria-hidden>
          <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <defs>
              <linearGradient id="won-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-thisQuarter)" stopOpacity={0.18} />
                <stop offset="100%" stopColor="var(--color-thisQuarter)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={10} interval={1} tick={axisTick} />
            <YAxis
              width={44}
              ticks={ticks}
              domain={[0, 120000]}
              tickLine={false}
              axisLine={false}
              tickMargin={6}
              tick={axisTick}
              tickFormatter={(v: number) => `$${v / 1000}K`}
            />
            <ChartTooltip
              cursor={{ stroke: "var(--line-2)", strokeWidth: 1 }}
              content={<ChartTooltipContent indicator="line" valueFormatter={usdCompact} labelFormatter={(w) => `Week of ${String(w)}`} />}
            />
            <Area
              dataKey="lastQuarter"
              type="monotone"
              stroke="var(--color-lastQuarter)"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="none"
              activeDot={{ r: 4, fill: "var(--color-lastQuarter)", stroke: "var(--panel)", strokeWidth: 2 }}
            />
            <Area
              dataKey="thisQuarter"
              type="monotone"
              stroke="var(--color-thisQuarter)"
              strokeWidth={2}
              fill="url(#won-fill)"
              activeDot={{ r: 4, fill: "var(--color-thisQuarter)", stroke: "var(--panel)", strokeWidth: 2 }}
            />
          </AreaChart>
        </ChartContainer>

        {/* Same data as a table for screen readers. */}
        <table className="sr-only">
          <caption>Revenue won per week, this quarter and last quarter</caption>
          <thead>
            <tr><th scope="col">Week</th><th scope="col">This quarter</th><th scope="col">Last quarter</th></tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.week}><th scope="row">{d.week}</th><td>{usd(d.thisQuarter)}</td><td>{usd(d.lastQuarter)}</td></tr>
            ))}
          </tbody>
        </table>
      </CardBody>
    </Card>
  )
}
