import { useState, type FormEvent } from "react"
import { Navigate, useParams } from "react-router-dom"
import { Check, GitBranch, Minus, MoreHorizontal, Play, Plus, Settings, X } from "lucide-react"
import { toast } from "sonner"
import { AiMark } from "@/components/common/AiCard"
import { Card } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { IconTile } from "@/components/common/IconTile"
import { StatusTag } from "@/components/common/StatusTag"
import { SidePanel } from "@/components/layout/SidePanel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { workflow } from "@/data/mock-data"
import { num } from "@/lib/format"
import { useLayoutMode } from "@/lib/use-media-query"
import { cn } from "@/lib/utils"
import { Inspector } from "./Inspector"
import { CANVAS, connectors, kindStyle, nodeBox, ports, type WorkflowNode } from "./layout"

type Tab = "editor" | "runs" | "settings"
const ZOOMS = [0.5, 0.75, 0.9, 1, 1.1, 1.25]

function NodeCard({ node, title, selected, onSelect }: { node: WorkflowNode; title: React.ReactNode; selected: boolean; onSelect: () => void }) {
  const box = nodeBox[node.id]
  const { label, icon, tone } = kindStyle(node)
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "absolute flex h-20 flex-col rounded-lg border bg-panel px-3.5 py-3 text-left transition-shadow",
        selected ? "border-brand shadow-pop outline-3 outline-accent-soft" : "border-line shadow-xs hover:border-line-2",
      )}
      style={{ left: box.x, top: box.y, width: box.w }}
    >
      <span className="flex w-full items-center gap-2">
        <IconTile icon={icon} tone={tone} size={24} />
        <span className={cn("caps", node.kind === "trigger" && "text-green")}>{label}</span>
        <span className="flex-1" />
        {selected ? <StatusTag label="Selected" tone="accent" dot={false} className="h-[18px] text-[10.5px]" /> : node.kind === "trigger" && <MoreHorizontal className="size-3.5 text-ink-3" aria-hidden />}
      </span>
      <span className="mt-2 block truncate text-[12.5px] font-medium">{title}</span>
      {node.sub && <span className="mt-0.5 block truncate text-[11.5px] text-ink-3">{node.sub}</span>}
    </button>
  )
}

export function WorkflowPage() {
  const { id } = useParams()
  const wide = useLayoutMode() === "wide"
  const [tab, setTab] = useState<Tab>("editor")
  const [active, setActive] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [selectedId, setSelectedId] = useState("n3")
  const [inspectorOpen, setInspectorOpen] = useState(false)
  const [threshold, setThreshold] = useState(50000)
  const [names, setNames] = useState<Record<string, string>>(() => ({ ...Object.fromEntries(workflow.nodes.map((n) => [n.id, n.title])), n3: "Large deal?" }))
  const [change, setChange] = useState("")

  // Only one workflow exists in the demo.
  if (id !== workflow.id) return <Navigate to={`/workflows/${workflow.id}`} replace />

  const selected = workflow.nodes.find((n) => n.id === selectedId)!
  const titleOf = (n: WorkflowNode) => {
    if (n.kind === "trigger") return <>Deal stage changes to <StatusTag label="Won" className="h-5 align-[1px]" /></>
    if (n.kind === "condition") return <>Deal value is greater than <span className="num">${num(threshold)}</span></>
    return n.title
  }
  const zoomBy = (dir: 1 | -1) => setZoom((z) => ZOOMS[Math.min(ZOOMS.length - 1, Math.max(0, ZOOMS.indexOf(z) + dir))])
  const submitChange = (e: FormEvent) => {
    e.preventDefault()
    if (!change.trim()) return
    toast("Keel AI drafted the change", { description: `“${change.trim()}” · review it in a draft before publishing.` })
    setChange("")
  }

  const tabs: { value: Tab; label: string; count?: number }[] = [
    { value: "editor", label: "Editor" },
    { value: "runs", label: "Runs", count: workflow.runs },
    { value: "settings", label: "Settings" },
  ]

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-5 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <IconTile icon={GitBranch} tone="accent" />
          <div className="min-w-0">
            <h1 className="truncate text-[13px] leading-5 font-medium">{workflow.name}</h1>
            <p className="text-[11.5px] text-ink-3">Edited {workflow.edited} · v{workflow.version}</p>
          </div>
        </div>
        <div role="tablist" aria-label="Workflow" className="flex gap-[18px] self-stretch">
          {tabs.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => setTab(t.value)}
              className={cn(
                "-mb-2 flex items-center gap-1.5 border-b-2 text-[13px] font-medium",
                tab === t.value ? "border-ink text-ink" : "border-transparent text-ink-3 hover:text-ink-2",
              )}
            >
              {t.label}
              {t.count != null && <span className="num rounded-[5px] bg-hover px-1.5 text-[11px] text-ink-2">{num(t.count)}</span>}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <label className="mr-2 flex items-center gap-2 text-[12.5px] text-ink-2">
            <Switch
              checked={active}
              onCheckedChange={(v) => {
                setActive(v)
                toast(v ? "Workflow active" : "Workflow paused", { description: v ? "New won deals will be handed off." : "Won deals won’t trigger this until you turn it back on." })
              }}
            />
            Active
          </label>
          <Button variant="secondary" size="sm" onClick={() => toast.success("Test run passed · 7 steps", { description: "Using Granite Legal · $58K (Yes path)." })}><Play /> Test run</Button>
          <Button size="sm" onClick={() => toast.success(`Published v${workflow.version + 1}`, { description: "Runs from now on use the new version." })}>Publish</Button>
        </div>
      </div>

      {tab === "editor" && (
        <div className="flex min-h-0 flex-1">
          <section aria-label="Workflow canvas" className="relative min-w-0 flex-1 bg-sunken">
            <div className="dot-grid absolute inset-0 overflow-auto">
              <div style={{ width: CANVAS.w * zoom, height: CANVAS.h * zoom + 140 }}>
                <div className="relative origin-top-left" style={{ width: CANVAS.w, height: CANVAS.h, transform: `scale(${zoom})` }}>
                  <svg width={CANVAS.w} height={CANVAS.h} className="absolute inset-0" aria-hidden>
                    <g fill="none" stroke="var(--line-2)" strokeWidth={1.5}>{connectors.map((d) => <path key={d} d={d} />)}</g>
                    <g fill="var(--panel)" stroke="var(--line-2)" strokeWidth={1.5}>{ports.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4} />)}</g>
                  </svg>
                  <span className="absolute" style={{ left: 270, top: 425 }}><StatusTag label="Yes" tone="green" /></span>
                  <span className="absolute" style={{ left: 520, top: 425 }}><StatusTag label="No" variant="outline" className="bg-panel" /></span>
                  <ol aria-label="Steps">
                    {workflow.nodes.map((n) => (
                      <li key={n.id}>
                        <NodeCard
                          node={n}
                          title={titleOf(n)}
                          selected={n.id === selectedId}
                          onSelect={() => {
                            setSelectedId(n.id)
                            setInspectorOpen(true)
                          }}
                        />
                      </li>
                    ))}
                  </ol>
                  <button
                    type="button"
                    aria-label="Add a step to the Yes path"
                    onClick={() => toast("Add a step", { description: "Pick an action, delay or condition after “Post to #wins”." })}
                    className="absolute flex size-7 items-center justify-center rounded-md border border-dashed border-line-2 bg-panel text-ink-3 hover:text-ink"
                    style={{ left: 196, top: 708 }}
                  >
                    <Plus className="size-3.5" strokeWidth={1.7} />
                  </button>
                </div>
              </div>
            </div>
            <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-1.5">
              <Card className="flex items-center gap-0.5 p-1">
                <Button variant="ghost" size="icon-sm" aria-label="Zoom in" disabled={zoom === ZOOMS[ZOOMS.length - 1]} onClick={() => zoomBy(1)}><Plus /></Button>
                <span className="num w-10 text-center text-[11.5px] text-ink-2" aria-live="polite">{Math.round(zoom * 100)}%</span>
                <Button variant="ghost" size="icon-sm" aria-label="Zoom out" disabled={zoom === ZOOMS[0]} onClick={() => zoomBy(-1)}><Minus /></Button>
              </Card>
              <Card className="flex items-center gap-3.5 px-2.5 py-1.5 text-[11.5px] text-ink-2">
                <span><b className="num font-semibold text-ink">{num(workflow.runs)}</b> runs</span>
                <span><b className="num font-semibold text-green">{workflow.success}%</b> success</span>
                <span><b className="num font-semibold text-ink">{workflow.thisWeek}</b> this week</span>
              </Card>
            </div>
            <form onSubmit={submitChange} aria-label="Describe a change" className="ai-border absolute bottom-4 left-4 z-10 w-[300px] max-w-[calc(100%-2rem)] rounded-lg px-3.5 py-3 shadow-pop">
              <div className="flex items-center gap-2">
                <AiMark size={20} />
                <span className="text-[12.5px] font-medium">Describe a change</span>
              </div>
              <Input value={change} onChange={(e) => setChange(e.target.value)} placeholder="e.g. “Also notify the account’s CSM by email”" aria-label="Describe a change" className="mt-2.5 h-[34px] text-[13px] shadow-none" />
            </form>
          </section>

          <SidePanel label="Step inspector" width={330} open={inspectorOpen} onOpenChange={setInspectorOpen} className="bg-panel">
            <Inspector
              key={selected.id}
              node={selected}
              name={names[selected.id]}
              onName={(v) => setNames((n) => ({ ...n, [selected.id]: v }))}
              threshold={threshold}
              onThreshold={setThreshold}
              onClose={wide ? undefined : () => setInspectorOpen(false)}
            />
          </SidePanel>
        </div>
      )}

      {tab === "runs" && (
        <div className="flex flex-col gap-4 px-7 pt-6 pb-10 max-md:px-4">
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <Table className="min-w-[640px]">
                <TableHeader>
                  <TableRow>
                    <TableHead>Status</TableHead>
                    <TableHead>Deal</TableHead>
                    <TableHead>Path · when</TableHead>
                    <TableHead>Steps</TableHead>
                    <TableHead className="text-right"><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workflow.recentRuns.map((r) => (
                    <TableRow key={r.label}>
                      <TableCell>
                        {r.ok ? (
                          <StatusTag label="Succeeded" tone="green"><Check className="size-3" aria-hidden />Succeeded</StatusTag>
                        ) : (
                          <StatusTag label="Failed" tone="red"><X className="size-3" aria-hidden />Failed</StatusTag>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{r.label}</TableCell>
                      <TableCell className={r.ok ? "text-ink-2" : "text-red"}>{r.meta}</TableCell>
                      <TableCell className="num text-ink-2">{r.ok ? (r.meta.startsWith("Yes") ? "4 of 4" : "5 of 5") : "3 of 4"}</TableCell>
                      <TableCell className="text-right">
                        {r.ok ? (
                          <Button variant="ghost" size="sm" onClick={() => toast("Run details", { description: r.label })}>View</Button>
                        ) : (
                          <Button variant="secondary" size="sm" onClick={() => toast("Reconnect Slack", { description: "Slack needs to be reauthorised before this run can retry." })}>Fix and retry</Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <p className="border-t border-line px-4 py-3 text-[12.5px] text-ink-3">
              Showing the {workflow.recentRuns.length} most recent of <span className="num">{num(workflow.runs)}</span> runs · <span className="num">{workflow.success}%</span> succeeded
            </p>
          </Card>
        </div>
      )}

      {tab === "settings" && (
        <EmptyState icon={Settings} title="Workflow settings" description="Run limits, error alerts and who can edit this workflow will live here." className="mt-10" />
      )}
    </div>
  )
}
