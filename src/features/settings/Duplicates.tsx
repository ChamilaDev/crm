import { GitMerge } from "lucide-react"
import { toast } from "sonner"
import { Avatar } from "@/components/common/Avatar"
import { Card, CardHeader } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { StatusTag } from "@/components/common/StatusTag"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { DuplicatePair, Side } from "./duplicates-data"

function Person({ p }: { p: Side }) {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <Avatar initials={p.initials} tone={p.tone} size={24} />
      <span className="min-w-0">
        <span className="block truncate font-medium">{p.name}</span>
        <span className="block truncate text-[11.5px] leading-4 text-ink-3">{p.email}</span>
      </span>
    </span>
  )
}

export function Duplicates({ pairs, total, onMerge }: { pairs: DuplicatePair[]; total: number; onMerge: (p: DuplicatePair) => void }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader
        title="Suggested duplicates"
        description={`${total} possible duplicate contacts. Merging keeps all activity, deals and notes from both records.`}
        actions={<Button variant="secondary" size="sm" onClick={() => toast("Merge rules", { description: "Auto-merge for matches above 95% is coming soon." })}>Merge rules</Button>}
      />
      {pairs.length === 0 ? (
        <EmptyState icon={GitMerge} title="No duplicates left in this sample" description="Keel AI checks for new duplicates every night." />
      ) : (
        <div className="overflow-x-auto">
          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow>
                <TableHead>Keep</TableHead>
                <TableHead>Merge into it</TableHead>
                <TableHead>Match</TableHead>
                <TableHead>Why</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pairs.map((p) => (
                <TableRow key={p.id} className="h-14">
                  <TableCell><Person p={p.a} /></TableCell>
                  <TableCell><Person p={p.b} /></TableCell>
                  <TableCell><StatusTag label={`${p.match}%`} tone={p.match >= 90 ? "green" : p.match >= 80 ? "amber" : "grey"} className="num" /></TableCell>
                  <TableCell className="text-[12.5px] text-ink-2">{p.reason}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1.5">
                      <Button variant="ghost" size="sm" onClick={() => toast("Marked as not a duplicate", { description: `${p.a.name} and ${p.b.name}` })}>Not a duplicate</Button>
                      <Button variant="secondary" size="sm" onClick={() => onMerge(p)}><GitMerge /> Merge</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </Card>
  )
}
