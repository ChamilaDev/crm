import { Check, Copy, Plus, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import { IconTile } from "@/components/common/IconTile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { workflow } from "@/data/mock-data"
import { num } from "@/lib/format"
import { cn } from "@/lib/utils"
import { kindStyle, type WorkflowNode } from "./layout"

type InspectorProps = {
  node: WorkflowNode
  name: string
  onName: (v: string) => void
  threshold: number
  onThreshold: (v: number) => void
  onClose?: () => void
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[12.5px] font-medium">{label}</span>
      {children}
    </label>
  )
}

function StaticSelect({ value, options, label }: { value: string; options: string[]; label: string }) {
  return (
    <Select defaultValue={value}>
      <SelectTrigger size="sm" aria-label={label} className="w-full bg-panel"><SelectValue /></SelectTrigger>
      <SelectContent position="popper">{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
    </Select>
  )
}

function ConditionSettings({ threshold, onThreshold }: Pick<InspectorProps, "threshold" | "onThreshold">) {
  const { yes, no } = workflow.split
  return (
    <>
      <div className="flex flex-col gap-2">
        <span className="text-[12.5px] font-medium">Continue on “Yes” when</span>
        <div className="flex flex-col gap-2 rounded-md bg-sunken p-3">
          <StaticSelect label="Field" value="Deal · Value" options={["Deal · Value", "Deal · Seats", "Company · Employees", "Deal · Owner"]} />
          <StaticSelect label="Operator" value="is greater than" options={["is greater than", "is at least", "is less than", "equals"]} />
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[13px] text-ink-3">$</span>
            <Input
              aria-label="Value"
              inputMode="numeric"
              value={num(threshold)}
              onChange={(e) => onThreshold(Number(e.target.value.replace(/\D/g, "")) || 0)}
              className="num h-8 bg-panel pl-6 text-[13px]"
            />
          </div>
        </div>
        <Button variant="ghost" size="sm" className="w-fit" onClick={() => toast("Add condition", { description: "AND / OR groups are coming soon." })}><Plus /> Add condition</Button>
      </div>

      <hr className="border-line" />

      <section aria-labelledby="split-h" className="flex flex-col gap-2.5">
        <h3 id="split-h" className="text-[12.5px] font-medium">Last 30 days</h3>
        <div className="flex items-center justify-between text-[12.5px]">
          <span className="flex items-center gap-2"><span aria-hidden className="size-2 rounded-[2px] bg-green" />Yes path</span>
          <span className="num font-medium">{yes} runs</span>
        </div>
        <div className="flex items-center justify-between text-[12.5px]">
          <span className="flex items-center gap-2"><span aria-hidden className="size-2 rounded-[2px] bg-ink-4" />No path</span>
          <span className="num font-medium">{no} runs</span>
        </div>
        <div className="flex h-2 gap-[2px] overflow-hidden rounded-full" role="img" aria-label={`${yes} runs took Yes, ${no} took No`}>
          <span className="bg-green" style={{ flex: yes }} />
          <span className="bg-ink-4" style={{ flex: no }} />
        </div>
      </section>

      <hr className="border-line" />

      <section aria-labelledby="runs-h" className="flex flex-col gap-2">
        <h3 id="runs-h" className="text-[12.5px] font-medium">Recent runs</h3>
        <ul>
          {workflow.recentRuns.map((r) => (
            <li key={r.label} className="flex h-8 items-center gap-2.5 text-[12.5px]">
              <IconTile icon={r.ok ? Check : X} tone={r.ok ? "green" : "red"} size={24} className="size-5 rounded-md [&_svg]:size-3" />
              <span className="min-w-0 flex-1 truncate">{r.label}</span>
              <span className={cn("text-[11.5px]", r.ok ? "text-ink-3" : "text-red")}>{r.meta}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

function StepSettings({ node }: { node: WorkflowNode }) {
  switch (node.kind) {
    case "trigger":
      return (
        <>
          <Field label="Object"><StaticSelect label="Object" value="Deal" options={["Deal", "Contact", "Company"]} /></Field>
          <Field label="When"><StaticSelect label="When" value="Stage changes to" options={["Stage changes to", "Is created", "Owner changes"]} /></Field>
          <Field label="Stage"><StaticSelect label="Stage" value="Won" options={["Won", "Lost", "Negotiation", "Proposal"]} /></Field>
          <Field label="Pipeline"><StaticSelect label="Pipeline" value="New business" options={["New business", "Renewals"]} /></Field>
        </>
      )
    case "wait":
      return <Field label="Wait for"><StaticSelect label="Wait for" value="3 business days" options={["1 business day", "3 business days", "1 week", "2 weeks"]} /></Field>
    case "slack":
      return (
        <>
          <Field label="Channel"><Input defaultValue="#wins" className="h-8" /></Field>
          <Field label="Message"><Textarea defaultValue={node.sub?.replace(/[“”]/g, "")} rows={3} /></Field>
        </>
      )
    default:
      return <Field label="Details"><Textarea defaultValue={node.sub} rows={3} /></Field>
  }
}

/** Right inspector: settings for the selected step. */
export function Inspector({ node, name, onName, threshold, onThreshold, onClose }: InspectorProps) {
  const { label, icon, tone } = kindStyle(node)
  return (
    <>
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-line pr-3 pl-5">
        <div className="flex items-center gap-2">
          <IconTile icon={icon} tone={tone} size={24} />
          <h2 className="text-[13px] font-medium">{label}</h2>
        </div>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon-sm" aria-label="Duplicate step" onClick={() => toast("Step duplicated", { description: name })}><Copy /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Delete step" onClick={() => toast("Can’t delete a step in a published workflow", { description: "Make a draft first, then publish v8." })}><Trash2 /></Button>
          {onClose && <Button variant="ghost" size="icon-sm" aria-label="Close inspector" onClick={onClose}><X /></Button>}
        </div>
      </div>
      <div className="flex flex-col gap-4 p-5">
        <Field label="Step name"><Input value={name} onChange={(e) => onName(e.target.value)} /></Field>
        {node.kind === "condition" ? <ConditionSettings threshold={threshold} onThreshold={onThreshold} /> : <StepSettings key={node.id} node={node} />}
      </div>
    </>
  )
}
