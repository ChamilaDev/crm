import { Link } from "react-router-dom"
import { ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar } from "@/components/common/Avatar"
import { CardHeader } from "@/components/common/Card"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { Money } from "@/components/common/Money"
import { StageTag } from "@/components/common/StatusTag"
import { attentionDealIds, companyById, deals, memberById } from "@/data/mock-data"
import { cn } from "@/lib/utils"

const rows = attentionDealIds.map((id) => deals.find((d) => d.id === id)!)

/** Red from 9 quiet days, amber from 7. */
const touchClass = (quietDays?: number) =>
  quietDays != null && quietDays >= 9 ? "font-medium text-red" : quietDays != null && quietDays >= 7 ? "font-medium text-amber" : "text-ink-2"

export function AttentionDeals() {
  return (
    <section className="overflow-hidden rounded-lg border border-line bg-panel lg:col-span-7">
      <CardHeader
        title="Deals that need attention"
        description="No activity in 7+ days, or close date this month"
        className="pb-3"
        actions={
          <Button variant="ghost" size="sm" asChild>
            <Link to="/deals">View pipeline <ChevronRight /></Link>
          </Button>
        }
      />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Deal</TableHead>
            <TableHead>Stage</TableHead>
            <TableHead className="text-right">Value</TableHead>
            <TableHead>Last touch</TableHead>
            <TableHead>Close</TableHead>
            <TableHead>Owner</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((d) => {
            const company = companyById(d.companyId)
            const owner = memberById(d.owner)
            return (
              <TableRow key={d.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <CompanyLogo name={company.name} color={company.color} />
                    <div>
                      <p className="font-medium">{d.name}</p>
                      <p className="text-[11.5px] leading-4 text-ink-3">{company.name}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell><StageTag stage={d.stage} /></TableCell>
                <TableCell className="text-right"><Money value={d.value} /></TableCell>
                <TableCell className={cn("text-[12.5px]", touchClass(d.quietDays))}>{d.lastTouch ?? "—"}</TableCell>
                <TableCell className="text-[12.5px] text-ink-2">{d.close}</TableCell>
                <TableCell><Avatar initials={owner.initials} tone={owner.tone} name={owner.name} /></TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </section>
  )
}
