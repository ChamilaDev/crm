import { Avatar } from "@/components/common/Avatar"
import { Card } from "@/components/common/Card"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { Money } from "@/components/common/Money"
import { StageTag } from "@/components/common/StatusTag"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { companyById, memberById, type Deal } from "@/data/mock-data"
import { stageProbability } from "@/lib/status"
import { DealFlag } from "./DealCard"

/** The same deals as the board, one row each. Rows open the deal sheet. */
export function DealsList({ deals, onOpen }: { deals: Deal[]; onOpen: (id: string) => void }) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <Table className="min-w-[860px]">
          <TableHeader>
            <TableRow>
              <TableHead>Deal</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Stage</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead>Close date</TableHead>
              <TableHead className="text-right">Probability</TableHead>
              <TableHead>Owner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deals.map((d) => {
              const company = companyById(d.companyId)
              const owner = memberById(d.owner)
              const prob = d.stage === "Won" ? 100 : d.stage === "Lost" ? 0 : stageProbability[d.stage]
              return (
                <TableRow key={d.id} className="cursor-pointer" onClick={() => onOpen(d.id)}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={(e) => { e.stopPropagation(); onOpen(d.id) }} className="text-left font-medium hover:underline">
                        {d.name}
                      </button>
                      <DealFlag deal={d} />
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2 text-ink-2">
                      <CompanyLogo name={company.name} color={company.color} size={20} />
                      {company.name}
                    </span>
                  </TableCell>
                  <TableCell><StageTag stage={d.stage} /></TableCell>
                  <TableCell className="text-right"><Money value={d.value} className="font-medium" /></TableCell>
                  <TableCell className="text-ink-2">{d.close}</TableCell>
                  <TableCell className="num text-right text-ink-2">{prob}%</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-2 text-ink-2">
                      <Avatar initials={owner.initials} tone={owner.tone} size={20} />
                      {owner.name}
                    </span>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  )
}
