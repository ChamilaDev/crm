import { useState } from "react"
import { Avatar } from "@/components/common/Avatar"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { Meter } from "@/components/common/Meter"
import { Segmented } from "@/components/common/Segmented"
import { memberById, mostActive, teamQuarter } from "@/data/mock-data"
import { num, usdCompact } from "@/lib/format"

type Mode = "revenue" | "activity"

const maxActivity = Math.max(...mostActive.map(([, n]) => n))

const rows: Record<Mode, { id: string; width: number; value: string; label: string }[]> = {
  // Bar = share of quota reached; value = revenue won.
  revenue: teamQuarter.map((t) => ({ id: t.member, width: t.quota, value: usdCompact(t.revenue), label: `${t.quota}% of quota` })),
  // Bar = activities relative to the most active rep.
  activity: mostActive.map(([id, n]) => ({ id, width: (n / maxActivity) * 100, value: num(n), label: `${num(n)} activities` })),
}

const subtitle: Record<Mode, string> = {
  revenue: "Won revenue against quota",
  activity: "Emails, calls and meetings logged this week",
}

export function TeamQuarter() {
  const [mode, setMode] = useState<Mode>("revenue")

  return (
    <Card className="lg:col-span-6">
      <CardHeader
        title="Team this quarter"
        description={subtitle[mode]}
        actions={
          <Segmented
            label="Team metric"
            value={mode}
            onChange={setMode}
            options={[{ value: "revenue", label: "Revenue" }, { value: "activity", label: "Activity" }]}
          />
        }
      />
      <CardBody className="pt-4">
        <ul className="flex flex-col gap-3">
          {rows[mode].map((r) => {
            const m = memberById(r.id)
            return (
              <li key={r.id} className="flex items-center gap-3">
                <Avatar initials={m.initials} tone={m.tone} />
                <span className="w-[110px] shrink-0 truncate text-[12.5px] font-medium max-sm:w-20">{m.name}</span>
                <Meter value={r.width} label={`${m.name}: ${r.label}`} className="h-2 flex-1" />
                <span className="num w-16 shrink-0 text-right text-[12.5px]">{r.value}</span>
              </li>
            )
          })}
        </ul>
      </CardBody>
    </Card>
  )
}
