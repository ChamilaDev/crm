import { useState } from "react"
import { Plus, SlidersHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { KpiStrip } from "@/components/common/Kpi"
import { Segmented } from "@/components/common/Segmented"
import { PageBody } from "@/components/layout/PageBody"
import { PageHeader } from "@/components/layout/PageHeader"
import { homeKpis, me } from "@/data/mock-data"
import { AttentionDeals } from "./AttentionDeals"
import { MorningBrief } from "./MorningBrief"
import { MyTasks } from "./MyTasks"
import { PipelineByStage } from "./PipelineByStage"
import { RevenueChart } from "./RevenueChart"
import { TeamQuarter } from "./TeamQuarter"
import { TodayMeetings } from "./TodayMeetings"

type Range = "week" | "month" | "quarter"

export function HomePage() {
  // Local only: the mock data covers this quarter.
  const [range, setRange] = useState<Range>("quarter")

  return (
    <PageBody>
      <PageHeader
        eyebrow="Sunday, 6 December"
        title={`Good morning, ${me.name.split(" ")[0]}`}
        description="4 meetings, 9 tasks due and 3 deals that have gone quiet. Here’s where to start."
        actions={
          <>
            <Segmented<Range>
              label="Date range"
              value={range}
              onChange={setRange}
              options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "quarter", label: "Quarter" }]}
            />
            <Button variant="secondary" onClick={() => toast("Customise Home", { description: "Rearranging cards isn’t part of the demo." })}>
              <SlidersHorizontal /> Customise
            </Button>
            <Button onClick={() => toast("New deal", { description: "This demo workspace doesn’t save new records." })}>
              <Plus /> New deal
            </Button>
          </>
        }
      />

      <MorningBrief />
      <KpiStrip items={homeKpis} />

      <div className="grid gap-4 lg:grid-cols-12">
        <RevenueChart />
        <PipelineByStage />
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <AttentionDeals />
        <TodayMeetings />
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <MyTasks />
        <TeamQuarter />
      </div>
    </PageBody>
  )
}
