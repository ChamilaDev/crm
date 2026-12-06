import { useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowDownUp, Check, ChevronLeft, ChevronRight, Download, LayoutGrid, List, ListPlus, Mail, MoreHorizontal, Plus, Search,
  Sparkles, Trash2, Upload, UserPlus, Users,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar } from "@/components/common/Avatar"
import { BulkActionBar } from "@/components/common/BulkActionBar"
import { Card } from "@/components/common/Card"
import { ANY, ChipSelect } from "@/components/common/ChipSelect"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { EmptyState } from "@/components/common/EmptyState"
import { FilterChip } from "@/components/common/FilterChip"
import { Segmented } from "@/components/common/Segmented"
import { StatusTag } from "@/components/common/StatusTag"
import { UnderlineTabs } from "@/components/common/UnderlineTabs"
import { PageBody } from "@/components/layout/PageBody"
import { PageHeader } from "@/components/layout/PageHeader"
import { contactViewMembers } from "@/data/contact-detail"
import { companyById, contactTabs, contacts as allContacts, me, memberById, team, workspace, type Contact, type Lifecycle } from "@/data/mock-data"
import { num } from "@/lib/format"
import { cn } from "@/lib/utils"
import { ScoreMeter } from "./ScoreMeter"

type View = (typeof contactTabs)[number]["label"]
type Sort = "activity" | "score"
type Layout = "list" | "grid"

const PAGE_SIZE = 12
const lifecycles: Lifecycle[] = ["Lead", "Qualified", "Opportunity", "Customer"]
/** The mock list is already ordered by most recent activity. */
const recency = new Map(allContacts.map((c, i) => [c.id, i]))

const inView: Record<View, (c: Contact) => boolean> = {
  "All contacts": () => true,
  "My contacts": (c) => c.owner === me.id,
  Champions: (c) => !!c.tags?.includes("Champion"),
  "Recently added": (c) => contactViewMembers.recentlyAdded.includes(c.id),
  "Gone quiet": (c) => !!c.lastActivityAlert || /week/.test(c.lastActivity),
}

const comingSoon = (what: string) => toast(what, { description: "Not available in the demo workspace." })

function RowMenu({ contact, onDelete }: { contact: Contact; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={`More actions for ${contact.name}`}>
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem asChild><Link to={`/contacts/${contact.id}`}><Users strokeWidth={1.7} /> Open contact</Link></DropdownMenuItem>
        <DropdownMenuItem onSelect={() => toast(`Email to ${contact.name}`, { description: "Drafts open in the composer on their record." })}>
          <Mail strokeWidth={1.7} /> Send email
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}><Trash2 strokeWidth={1.7} /> Delete</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ContactCard({ c, selected, onSelect }: { c: Contact; selected: boolean; onSelect: (v: boolean) => void }) {
  const company = companyById(c.companyId)
  const owner = memberById(c.owner)
  return (
    <li className={cn("relative rounded-lg border bg-panel p-4 transition-colors", selected ? "border-accent-line bg-accent-soft" : "border-line hover:border-line-2")}>
      <Checkbox checked={selected} onCheckedChange={(v) => onSelect(v === true)} aria-label={`Select ${c.name}`} className="absolute top-4 right-4" />
      <Link to={`/contacts/${c.id}`} className="flex items-center gap-2.5 pr-6">
        <Avatar initials={c.initials} tone={c.tone} size={32} />
        <span className="min-w-0">
          <span className="block truncate font-medium">{c.name}</span>
          <span className="block truncate text-[11.5px] leading-4 text-ink-3">{c.title}</span>
        </span>
      </Link>
      <div className="mt-3 flex items-center gap-2 text-[12.5px] text-ink-2">
        <CompanyLogo name={company.name} color={company.color} size={20} />
        <span className="truncate">{company.name}</span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <StatusTag label={c.lifecycle} />
        <ScoreMeter score={c.score} />
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
        <span className={cn("truncate text-[11.5px]", c.lastActivityAlert ? "font-medium text-red" : "text-ink-3")}>{c.lastActivity}</span>
        <Avatar initials={owner.initials} tone={owner.tone} name={owner.name} size={20} />
      </div>
    </li>
  )
}

export function ContactsPage() {
  const [rows, setRows] = useState(allContacts)
  const [view, setView] = useState<View>("All contacts")
  const [query, setQuery] = useState("")
  const [owner, setOwner] = useState(ANY)
  const [lifecycle, setLifecycle] = useState<Lifecycle[]>(["Opportunity", "Customer"])
  const [sort, setSort] = useState<Sort>("activity")
  const [layout, setLayout] = useState<Layout>("list")
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows
      .filter(inView[view])
      .filter((c) => owner === ANY || c.owner === owner)
      .filter((c) => lifecycle.length === 0 || lifecycle.includes(c.lifecycle))
      .filter((c) => !q || [c.name, c.email, companyById(c.companyId).name].some((s) => s.toLowerCase().includes(q)))
      .sort((a, b) => (sort === "score" ? b.score - a.score : (recency.get(a.id) ?? 0) - (recency.get(b.id) ?? 0)))
  }, [rows, view, owner, lifecycle, query, sort])

  const visibleIds = visible.map((c) => c.id)
  const selectedVisible = visibleIds.filter((id) => selected.has(id))
  const allChecked = visible.length > 0 && selectedVisible.length === visible.length
  const headerState = allChecked ? true : selectedVisible.length > 0 ? "indeterminate" : false

  const toggle = (id: string, on: boolean) =>
    setSelected((s) => {
      const next = new Set(s)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(visibleIds))

  const remove = (ids: string[]) => {
    const removed = rows.filter((c) => ids.includes(c.id))
    setRows((r) => r.filter((c) => !ids.includes(c.id)))
    setSelected(new Set())
    toast(ids.length === 1 ? `${removed[0].name} deleted` : `${ids.length} contacts deleted`, {
      description: "Moved to the recycle bin for 30 days.",
      action: { label: "Undo", onClick: () => setRows(allContacts.filter((c) => rows.includes(c))) },
    })
  }

  const bulk = (verb: string) => () => toast(`${verb} · ${selectedVisible.length} contacts`, { description: "Bulk actions are simulated in the demo." })

  const filtered = query.trim() !== "" || owner !== ANY || lifecycle.length > 0 || view !== "All contacts"
  const viewTotal = contactTabs.find((t) => t.label === view)?.count ?? workspace.counts.contacts
  const toggleLifecycle = (l: Lifecycle) => setLifecycle((ls) => (ls.includes(l) ? ls.filter((x) => x !== l) : [...ls, l]))

  return (
    <PageBody className="gap-4 pb-24">
      <PageHeader
        title="Contacts"
        count={workspace.counts.contacts}
        description="Everyone you sell to, synced from Gmail, Outlook and your calendar."
        actions={
          <>
            <Button variant="secondary" onClick={() => toast("Import contacts", { description: "CSV import isn’t available in the demo." })}><Upload /> Import</Button>
            <Button variant="secondary" onClick={() => toast("Export started", { description: `contacts.csv · ${visible.length} rows` })}><Download /> Export</Button>
            <Button onClick={() => toast("New contact", { description: "This demo workspace doesn’t save new records." })}><Plus /> New contact</Button>
          </>
        }
      />

      <UnderlineTabs
        label="Contact views"
        value={view}
        onChange={(v) => { setView(v); setSelected(new Set()) }}
        tabs={contactTabs.map((t) => ({ value: t.label, label: t.label, count: t.count }))}
        trailing={<Button variant="ghost" size="sm" className="text-ink-3" onClick={() => comingSoon("New view")}><Plus /> New view</Button>}
        className="overflow-x-auto"
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-[260px] max-sm:w-full">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-ink-3" strokeWidth={1.7} aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contacts"
            aria-label="Search contacts by name, email or company"
            className="h-8 pl-8 text-[13px]"
          />
        </div>
        <ChipSelect label="Owner" anyLabel="Anyone" value={owner} onChange={setOwner} options={team.map((m) => ({ value: m.id, label: m.name }))} />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {lifecycle.length > 0 ? (
              <FilterChip label="Lifecycle is" value={lifecycle.join(", ")} variant="active" onRemove={() => setLifecycle([])} />
            ) : (
              <FilterChip label="Lifecycle" />
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            <DropdownMenuLabel className="text-ink-3">Lifecycle is any of</DropdownMenuLabel>
            {lifecycles.map((l) => (
              <DropdownMenuCheckboxItem key={l} checked={lifecycle.includes(l)} onCheckedChange={() => toggleLifecycle(l)} onSelect={(e) => e.preventDefault()}>
                {l}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <FilterChip label="Add filter" variant="add" onClick={() => comingSoon("More filters")} />

        <span className="flex-1" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" aria-label={`Sort by ${sort === "activity" ? "last activity" : "lead score"}`}>
              <ArrowDownUp /> {sort === "activity" ? "Last activity" : "Lead score"}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuLabel className="text-ink-3">Sort by</DropdownMenuLabel>
            {(["activity", "score"] as const).map((s) => (
              <DropdownMenuItem key={s} onSelect={() => setSort(s)}>
                {s === "activity" ? "Last activity" : "Lead score"}
                {sort === s && <Check className="ml-auto size-3.5" strokeWidth={1.7} />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Segmented<Layout>
          label="Layout"
          value={layout}
          onChange={setLayout}
          options={[{ value: "list", label: "List", icon: List, iconOnly: true }, { value: "grid", label: "Grid", icon: LayoutGrid, iconOnly: true }]}
        />
      </div>

      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={Search}
            title="No contacts match"
            description="Try a different name or company, or clear the filters."
            action={
              <Button variant="secondary" size="sm" onClick={() => { setQuery(""); setOwner(ANY); setLifecycle([]); setView("All contacts") }}>
                Clear filters
              </Button>
            }
          />
        </Card>
      ) : layout === "list" ? (
        <div className="overflow-hidden rounded-lg border border-line">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-11">
                  <Checkbox checked={headerState} onCheckedChange={toggleAll} aria-label={allChecked ? "Deselect all" : "Select all on this page"} />
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Company</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Lifecycle</TableHead>
                <TableHead>Lead score</TableHead>
                <TableHead>Last activity</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="w-10"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((c) => {
                const company = companyById(c.companyId)
                const ownerM = memberById(c.owner)
                const isSel = selected.has(c.id)
                return (
                  <TableRow key={c.id} data-state={isSel ? "selected" : undefined}>
                    <TableCell className="w-11">
                      <Checkbox checked={isSel} onCheckedChange={(v) => toggle(c.id, v === true)} aria-label={`Select ${c.name}`} />
                    </TableCell>
                    <TableCell>
                      <Link to={`/contacts/${c.id}`} className="group flex items-center gap-2.5">
                        <Avatar initials={c.initials} tone={c.tone} size={32} />
                        <span>
                          <span className="block font-medium group-hover:underline">{c.name}</span>
                          <span className="block text-[11.5px] leading-4 text-ink-3">{c.email}</span>
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-2 text-[12.5px]">
                        <CompanyLogo name={company.name} color={company.color} size={20} />
                        {company.name}
                      </span>
                    </TableCell>
                    <TableCell className="text-[12.5px] text-ink-2">{c.title}</TableCell>
                    <TableCell><StatusTag label={c.lifecycle} /></TableCell>
                    <TableCell><ScoreMeter score={c.score} /></TableCell>
                    <TableCell className={cn("text-[12.5px]", c.lastActivityAlert ? "font-medium text-red" : "text-ink-2")}>{c.lastActivity}</TableCell>
                    <TableCell><Avatar initials={ownerM.initials} tone={ownerM.tone} name={ownerM.name} /></TableCell>
                    <TableCell className="w-10"><RowMenu contact={c} onDelete={() => remove([c.id])} /></TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
          <Pagination shown={visible.length} total={viewTotal} filtered={filtered} />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {visible.map((c) => (
              <ContactCard key={c.id} c={c} selected={selected.has(c.id)} onSelect={(v) => toggle(c.id, v)} />
            ))}
          </ul>
          <div className="overflow-hidden rounded-lg border border-line">
            <Pagination shown={visible.length} total={viewTotal} filtered={filtered} />
          </div>
        </div>
      )}

      <BulkActionBar
        count={selectedVisible.length}
        actions={[
          { label: "Email", icon: Mail, onClick: bulk("Email") },
          { label: "Add to list", icon: ListPlus, onClick: bulk("Added to list") },
          { label: "Assign", icon: UserPlus, onClick: bulk("Assigned") },
          { label: "Enrich", icon: Sparkles, onClick: bulk("Enrichment queued") },
          { label: "Delete", icon: Trash2, iconOnly: true, onClick: () => remove(selectedVisible) },
        ]}
        onClear={() => setSelected(new Set())}
      />
    </PageBody>
  )
}

/** Only the first page is in the mock data, so paging past it explains why. */
function Pagination({ shown, total, filtered }: { shown: number; total: number; filtered: boolean }) {
  const pages = Math.ceil(total / PAGE_SIZE)
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-sunken px-4 py-2.5">
      <span className="num text-[12.5px] text-ink-3">
        {filtered ? `${shown} ${shown === 1 ? "match" : "matches"} on this page · ${num(total)} in view` : `Showing 1–${shown} of ${num(total)}`}
      </span>
      <div className="flex items-center gap-1">
        <Button variant="secondary" size="icon-sm" disabled aria-label="Previous page"><ChevronLeft /></Button>
        <span className="num px-1.5 text-[12.5px] text-ink-2">Page 1 of {num(pages)}</span>
        <Button variant="secondary" size="icon-sm" aria-label="Next page" onClick={() => toast("Only the first page is loaded", { description: "The demo workspace includes 12 sample contacts." })}>
          <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
