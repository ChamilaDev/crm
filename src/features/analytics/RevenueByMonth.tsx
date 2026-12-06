import { useState } from "react"
import { Area, ComposedChart, CartesianGrid, Line, XAxis, YAxis } from "recharts"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { Legend } from "@/components/common/Legend"
import { Segmented } from "@/components/common/Segmented"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { revenueMonthly } from "@/data/mock-data"
import { usd, usdCompact } from "@/lib/format"

type Mode = "monthly" | "cumulative"

const config = {
  y2026: { label: "2026", color: "var(--accent-brand)" },
  y2025: { label: "2025", color: "var(--ink-4)" },
} satisfies ChartConfig

const running = (xs: readonly number[]) => xs.reduce<number[]>((acc, x) => [...acc, (acc.at(-1) ?? 0) + x], [])

function series(mode: Mode) {
  const a = mode === "monthly" ? revenueMonthly.y2026 : running(revenueMonthly.y2026)
  const b = mode === "monthly" ? revenueMonthly.y2025 : running(revenueMonthly.y2025)
  return revenueMonthly.labels.map((month, i) => ({ month, y2026: a[i] * 1000, y2025: b[i] * 1000 }))
}

const axes: Record<Mode, { ticks: number[]; max: number; fmt: (v: number) => string }> = {
  monthly: { ticks: [0, 120000, 240000, 360000], max: 360000, fmt: (v) => `$${v / 1000}K` },
  cumulative: { ticks: [0, 1000000, 2000000, 3000000], max: 3000000, fmt: (v) => (v ? `$${v / 1000000}M` : "$0") },
}
const axisTick = { fill: "var(--ink-3)", fontSize: 11 }

/** 2026 as a solid accent line with a faint fill, 2025 dashed ink-4. Monthly or running total. */
export function RevenueByMonth() {
  const [mode, setMode] = useState<Mode>("monthly")
  const data = series(mode)
  const axis = axes[mode]

  return (
    <Card>
      <CardHeader
        title="Revenue by month"
        description="Closed won, 2026 vs 2025"
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Legend color={config.y2026.color} label="2026" />
            <Legend color={config.y2025.color} label="2025" />
            <Segmented<Mode> label="Revenue view" value={mode} onChange={setMode} className="ml-2" options={[{ value: "monthly", label: "Monthly" }, { value: "cumulative", label: "Cumulative" }]} />
          </div>
        }
      />
      <CardBody>
        <ChartContainer config={config} className="aspect-auto h-[260px] w-full" aria-hidden>
          <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} tick={axisTick} />
            <YAxis width={48} ticks={axis.ticks} domain={[0, axis.max]} tickLine={false} axisLine={false} tickMargin={6} tick={axisTick} tickFormatter={axis.fmt} />
            <ChartTooltip cursor={{ stroke: "var(--line-2)", strokeWidth: 1 }} content={<ChartTooltipContent indicator="line" valueFormatter={usdCompact} />} />
            <Line dataKey="y2025" type="monotone" stroke="var(--color-y2025)" strokeWidth={1.5} strokeDasharray="4 4" dot={false} activeDot={{ r: 4, fill: "var(--color-y2025)", stroke: "var(--panel)", strokeWidth: 2 }} />
            <Area dataKey="y2026" type="monotone" stroke="var(--color-y2026)" strokeWidth={2} fill="var(--color-y2026)" fillOpacity={0.1} activeDot={{ r: 4, fill: "var(--color-y2026)", stroke: "var(--panel)", strokeWidth: 2 }} />
          </ComposedChart>
        </ChartContainer>
        <table className="sr-only">
          <caption>Revenue closed won by month ({mode}), 2026 and 2025</caption>
          <thead><tr><th scope="col">Month</th><th scope="col">2026</th><th scope="col">2025</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.month}><th scope="row">{d.month}</th><td>{usd(d.y2026)}</td><td>{usd(d.y2025)}</td></tr>)}</tbody>
        </table>
      </CardBody>
    </Card>
  )
}
