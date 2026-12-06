import { Link } from "react-router-dom"
import { Download, Kanban, MoreHorizontal } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { pipeline, stageTotals } from "@/data/mock-data"
import { pct, usdCompact } from "@/lib/format"
import { stageColor, stages } from "@/lib/status"

const maxCount = Math.max(...stages.map((s) => stageTotals[s].count))

/** Open deals per stage (bar length = deal count), then the weighted forecast. */
export function PipelineByStage() {
  return (
    <Card className="lg:col-span-5">
      <CardHeader
        title="Pipeline by stage"
        description={`${pipeline.open} open deals`}
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="More pipeline options"><MoreHorizontal /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem asChild><Link to="/deals"><Kanban strokeWidth={1.7} /> Open pipeline</Link></DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast("Export started", { description: "pipeline-by-stage.csv will download when it’s ready." })}>
                <Download strokeWidth={1.7} /> Export as CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
      <CardBody className="flex flex-col gap-3.5 pt-[18px]">
        <ul className="flex flex-col gap-3.5">
          {stages.map((s) => {
            const { count, value } = stageTotals[s]
            return (
              <li key={s}>
                <div className="flex items-center justify-between text-[12.5px] leading-[18px]">
                  <span className="font-medium">{s}</span>
                  <span className="num text-ink-2">{count} · {usdCompact(value)}</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-[3px] bg-hover" aria-hidden>
                  <div className="h-full rounded-[3px]" style={{ width: `${(count / maxCount) * 100}%`, background: stageColor[s] }} />
                </div>
              </li>
            )
          })}
        </ul>
        <hr className="border-line" />
        <dl className="flex flex-col gap-2 text-[12.5px] leading-[18px]">
          <div className="flex justify-between"><dt className="text-ink-2">Weighted forecast</dt><dd className="num font-semibold">{usdCompact(pipeline.weighted)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-2">Stage conversion, lead → won</dt><dd className="num font-semibold">{pct(pipeline.leadToWon)}</dd></div>
        </dl>
      </CardBody>
    </Card>
  )
}
