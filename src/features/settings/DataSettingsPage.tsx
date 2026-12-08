import { useState } from "react"
import { Link, Navigate, useParams } from "react-router-dom"
import { Columns3, Database, Download, FileText, Layers, Lock, Mail, Mic, MoreHorizontal, Paperclip, ShieldCheck, Trash2, UsersRound, Zap, type LucideIcon } from "lucide-react"
import { toast } from "sonner"
import { AiMark } from "@/components/common/AiCard"
import { Card, CardBody, CardHeader } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { IconTile, type TileTone } from "@/components/common/IconTile"
import { Legend } from "@/components/common/Legend"
import { StackedBar } from "@/components/common/Meter"
import { StatusTag } from "@/components/common/StatusTag"
import { UnderlineTabs } from "@/components/common/UnderlineTabs"
import { PageHeader } from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { retention, storage } from "@/data/mock-data"
import { num } from "@/lib/format"
import { cn } from "@/lib/utils"
import { CleanupDialog } from "./CleanupDialog"
import { Duplicates } from "./Duplicates"
import { duplicatePairs, type DuplicatePair } from "./duplicates-data"
import { sectionLabel, settingsGroups } from "./sections"
import { cleanupItems, gb, runway, type CleanupId, type Module } from "./storage"

type Policy = { name: string; text: string; value: string; on?: boolean; locked?: boolean }
type Tab = "imports" | "exports" | "duplicates" | "storage" | "bin" | "audit"

const moduleIcon: Record<string, LucideIcon> = {
  "Email attachments": Paperclip,
  "Files & documents": FileText,
  "Call recordings": Mic,
  "Contacts & companies": UsersRound,
  "Deals & activity": Columns3,
  Other: Layers,
}
/** Shorter names for the legend under the bar, as in the design. */
const legendName: Record<string, string> = { "Files & documents": "Files & docs" }

const retentionMeta: Record<string, { icon: LucideIcon; tone: TileTone; options: string[] }> = {
  "Recycle bin": { icon: Trash2, tone: "red", options: ["7 days", "30 days", "90 days"] },
  "Call recordings": { icon: Mic, tone: "violet", options: ["6 months", "12 months", "18 months", "24 months"] },
  "Email attachments": { icon: Mail, tone: "blue", options: ["After 6 months", "After 12 months", "After 24 months"] },
  "GDPR erasure requests": { icon: ShieldCheck, tone: "neutral", options: [] },
}

function SettingsNav({ current }: { current: string }) {
  return (
    <nav aria-label="Settings" className="flex flex-col gap-0.5 border-line px-3 py-5 max-lg:border-b lg:border-r">
      <h2 className="px-2.5 pb-3">Settings</h2>
      {settingsGroups.map((g, gi) => (
        <div key={g.label} className="flex flex-col gap-0.5">
          <h3 className={cn("caps px-2.5 pb-1", gi === 0 ? "pt-2" : "pt-4")}>{g.label}</h3>
          <ul className="flex flex-col gap-0.5 max-lg:flex-row max-lg:flex-wrap">
            {g.items.map((s) => {
              const on = s.id === current
              return (
                <li key={s.id}>
                  <Link
                    to={`/settings/${s.id}`}
                    aria-current={on ? "page" : undefined}
                    className={cn("flex h-8 items-center gap-2 rounded-md px-2.5 text-[13px]", on ? "bg-hover font-medium text-ink" : "text-ink-2 hover:bg-hover hover:text-ink")}
                  >
                    <s.icon className="size-4 shrink-0" strokeWidth={1.7} aria-hidden />
                    <span className="truncate">{s.label}</span>
                    {s.count != null && <><span className="flex-1" /><span className="num text-[11.5px] text-ink-3">{s.count}</span></>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function Storage({ modules, onCleanup, cleaned }: { modules: Module[]; onCleanup: () => void; cleaned: number }) {
  const used = modules.reduce((s, m) => s + m.size, 0)
  const pct = Math.round((used / storage.total) * 100)
  const free = Math.max(0, storage.total - used)
  const [policies, setPolicies] = useState<Policy[]>(() => retention.map((r) => ({ ...r })))

  return (
    <>
      <Card>
        <CardBody className="px-5 py-[18px]">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2>Storage used</h2>
              <p className="mt-0.5 text-[12.5px] text-ink-3">Growth plan includes {storage.total} GB. Need more? Add 50 GB for $20 a month.</p>
            </div>
            <div className="text-right">
              <p><span className="kpi num">{used.toFixed(1)}</span> <span className="text-ink-2">/ {storage.total} GB</span></p>
              <StatusTag label="Storage" tone={pct >= 80 ? "amber" : "green"} className="num">{pct}% · {runway(used)}</StatusTag>
            </div>
          </div>
          <StackedBar
            label="Storage by module"
            className="mt-[18px] h-3"
            segments={[...modules.map((m) => ({ label: m.name, value: m.size, color: m.color })), { label: "Free", value: free, color: "var(--hover)" }]}
          />
          <div className="mt-3.5 flex flex-wrap gap-x-[18px] gap-y-2">
            {modules.map((m) => <Legend key={m.name} color={m.color} label={legendName[m.name] ?? m.name} value={gb(m.size)} />)}
          </div>
        </CardBody>
      </Card>

      {cleaned === 0 ? (
        <section aria-label="Clean-up suggestion" className="ai-border flex flex-wrap items-center gap-3.5 rounded-lg px-4 py-3.5">
          <AiMark className="size-8 rounded-[9px] [&_svg]:size-4" />
          <div className="min-w-0 flex-1">
            <p className="font-medium">Free up {gb(storage.cleanup.total)} without losing anything important</p>
            <p className="text-[12.5px] text-ink-2">{storage.cleanup.text}</p>
          </div>
          <Button variant="secondary" onClick={onCleanup}>Review clean-up</Button>
        </section>
      ) : (
        <section aria-label="Clean-up done" className="ai-border flex items-center gap-3.5 rounded-lg px-4 py-3.5">
          <AiMark className="size-8 rounded-[9px] [&_svg]:size-4" />
          <p className="flex-1 text-[12.5px] text-ink-2"><b className="font-medium text-ink">Freed {gb(cleaned)}.</b> Keel AI will suggest the next clean-up when storage passes 80%.</p>
        </section>
      )}

      <Card className="overflow-hidden">
        <CardHeader
          title="Storage by module"
          actions={<Button variant="ghost" size="sm" onClick={() => toast("CSV exported", { description: "storage-by-module.csv" })}><Download /> Export CSV</Button>}
        />
        <div className="overflow-x-auto">
          <Table className="min-w-[720px]">
            <TableHeader>
              <TableRow>
                <TableHead>Module</TableHead>
                <TableHead className="text-right">Size</TableHead>
                <TableHead className="text-right">Items</TableHead>
                <TableHead className="w-[220px]">Share of total</TableHead>
                <TableHead className="text-right">30-day growth</TableHead>
                <TableHead><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {modules.map((m) => {
                const Icon = moduleIcon[m.name] ?? Database
                const share = Math.round((m.size / used) * 100)
                return (
                  <TableRow key={m.name}>
                    <TableCell>
                      <span className="flex items-center gap-2.5 font-medium">
                        <span aria-hidden className="inline-flex size-[26px] items-center justify-center rounded-md border border-line bg-sunken" style={{ color: m.color }}><Icon className="size-3.5" strokeWidth={1.7} /></span>
                        {m.name}
                      </span>
                    </TableCell>
                    <TableCell className="num text-right font-medium">{gb(m.size)}</TableCell>
                    <TableCell className="num text-right text-ink-2">{m.items == null ? "—" : num(m.items)}</TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-[3px] bg-hover" role="img" aria-label={`${share}% of total`}>
                          <span className="block h-full rounded-[3px]" style={{ width: `${share}%`, background: m.color }} />
                        </span>
                        <span className="num w-8 text-right text-[11.5px] text-ink-2">{share}%</span>
                      </span>
                    </TableCell>
                    <TableCell className={cn("num text-right", m.hot ? "text-red" : "text-ink-2")}>{m.growth}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${m.name}`} onClick={() => toast(m.name, { description: "Browse, archive and export by module are coming soon." })}><MoreHorizontal /></Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Retention policies" description="Applied nightly at 02:00 UTC. Changes are logged in the audit log." />
        <CardBody className="pt-1.5">
          <ul>
            {policies.map((p, i) => {
              const meta = retentionMeta[p.name]
              const id = `ret-${i}`
              return (
                <li key={p.name} className="flex flex-wrap items-center gap-3.5 border-b border-line py-3.5 last:border-b-0">
                  <IconTile icon={meta?.icon ?? Database} tone={meta?.tone ?? "neutral"} />
                  <div className="min-w-0 flex-1">
                    <p id={id} className="text-[12.5px] font-medium">{p.name}</p>
                    <p className="text-[11.5px] text-ink-3">{p.text}</p>
                  </div>
                  {p.locked ? (
                    <StatusTag label="Always on" tone="green"><Lock className="size-3" strokeWidth={1.7} aria-hidden />{p.value}</StatusTag>
                  ) : (
                    <>
                      <Select
                        value={p.value}
                        onValueChange={(v) => {
                          setPolicies((ps) => ps.map((x, j) => (j === i ? { ...x, value: v } : x)))
                          toast("Retention updated", { description: `${p.name}: ${v}` })
                        }}
                        disabled={!p.on}
                      >
                        <SelectTrigger size="sm" aria-labelledby={id} className="h-7! w-auto min-w-[120px] rounded-[7px] text-[12.5px] font-medium"><SelectValue /></SelectTrigger>
                        <SelectContent position="popper" align="end">{(meta?.options ?? [p.value]).map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
                      </Select>
                      <Switch
                        aria-labelledby={id}
                        checked={!!p.on}
                        onCheckedChange={(v) => {
                          setPolicies((ps) => ps.map((x, j) => (j === i ? { ...x, on: v } : x)))
                          toast(v ? "Policy turned on" : "Policy turned off", { description: p.name })
                        }}
                      />
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        </CardBody>
      </Card>
    </>
  )
}

export function DataSettingsPage() {
  const { section = "data" } = useParams()
  const [tab, setTab] = useState<Tab>("storage")
  const [modules, setModules] = useState<Module[]>(() => storage.modules.map((m) => ({ ...m })))
  const [cleaned, setCleaned] = useState(0)
  const [cleanupOpen, setCleanupOpen] = useState(false)
  const [pairs, setPairs] = useState<DuplicatePair[]>(duplicatePairs)
  const [dupTotal, setDupTotal] = useState(38)

  const label = sectionLabel(section)
  if (!label) return <Navigate to="/settings/data" replace />

  const tabs = [
    { value: "imports" as const, label: "Imports" },
    { value: "exports" as const, label: "Exports" },
    { value: "duplicates" as const, label: "Duplicates", count: dupTotal },
    { value: "storage" as const, label: "Storage" },
    { value: "bin" as const, label: "Recycle bin" },
    { value: "audit" as const, label: "Audit log" },
  ]

  const freeUp = (ids: CleanupId[]) => {
    const items = cleanupItems.filter((c) => ids.includes(c.id))
    const total = items.reduce((s, c) => s + c.size, 0)
    setModules((ms) => ms.map((m) => ({ ...m, size: Math.max(0, +(m.size - items.filter((c) => c.module === m.name).reduce((s, c) => s + c.size, 0)).toFixed(1)) })))
    setCleaned(total)
    setCleanupOpen(false)
    toast.success(`Freed ${gb(total)}`, { description: items.map((c) => c.label).join(" · ") })
  }

  const merge = (p: DuplicatePair) => {
    setPairs((ps) => ps.filter((x) => x.id !== p.id))
    setDupTotal((n) => n - 1)
    toast.success("Contacts merged", {
      description: `${p.b.name} merged into ${p.a.name}`,
      action: {
        label: "Undo",
        onClick: () => {
          setPairs((ps) => duplicatePairs.filter((x) => x.id === p.id || ps.some((y) => y.id === x.id)))
          setDupTotal((n) => n + 1)
        },
      },
    })
  }

  return (
    <div className="grid min-h-full lg:grid-cols-[232px_minmax(0,1fr)]">
      <SettingsNav current={section} />
      {section !== "data" ? (
        <main className="flex items-start px-7 pt-6 pb-10 max-md:px-4">
          <EmptyState icon={Zap} title={`${label} isn’t in this demo`} description="Data management is the settings page built for Keel’s demo workspace." action={<Button variant="secondary" asChild><Link to="/settings/data">Open Data management</Link></Button>} className="w-full rounded-lg border border-line" />
        </main>
      ) : (
        <main className="flex max-w-[1000px] min-w-0 flex-col gap-5 px-7 pt-6 pb-10 max-md:px-4">
          <PageHeader
            title="Data management"
            description="Imports, exports, duplicates, storage and retention for the Loomhaus workspace."
            actions={<Button onClick={() => toast("Upgrade storage", { description: "Add 50 GB for $20 a month from Billing & plan." })}><Zap /> Upgrade storage</Button>}
          />
          <UnderlineTabs<Tab> label="Data management" tabs={tabs} value={tab} onChange={setTab} />
          {tab === "storage" && <Storage modules={modules} cleaned={cleaned} onCleanup={() => setCleanupOpen(true)} />}
          {tab === "duplicates" && <Duplicates pairs={pairs} total={dupTotal} onMerge={merge} />}
          {tab !== "storage" && tab !== "duplicates" && (
            <EmptyState
              icon={Database}
              title={`${tabs.find((t) => t.value === tab)?.label} isn’t in this demo`}
              description="Storage and Duplicates are built. The other tabs follow the same layout in the full product."
              className="rounded-lg border border-line"
            />
          )}
          <CleanupDialog key={String(cleanupOpen)} open={cleanupOpen} onOpenChange={setCleanupOpen} onConfirm={freeUp} />
        </main>
      )}
    </div>
  )
}
