// /kit — every common component, tone and stage on one page, for checking light and dark.
import { useState, type ReactNode } from "react"
import {
  ArrowRightLeft, Building2, CircleDollarSign, Download, Inbox, LayoutGrid, List, Mail, Monitor, Moon,
  Phone, Plus, Sparkles, StickyNote, Sun, Trophy, TrendingUp, TriangleAlert, Upload,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  AiCard, AiMark, Avatar, AvatarStack, Card, CardBody, CardHeader, CompanyLogo, Delta, EmptyState, Feed, FeedItem,
  FilterChip, IconTile, Kbd, KpiStrip, Legend, Meter, Money, Segmented, Sparkline, StackedBar, StageTag, StatCard,
  StatusTag, UnderlineTabs, type AvatarSize,
} from "@/components/common"
import { PageHeader } from "@/components/layout/PageHeader"
import { companies, companyStats, contactTabs, homeKpis, morningBrief, storage, team } from "@/data/mock-data"
import {
  stageColor, stageProbability, statusTone, toneFill, tones, toneVar, type AvatarTone, type Stage,
} from "@/lib/status"
import { useTheme, type ThemePreference } from "@/lib/theme"
import { cn } from "@/lib/utils"

const allStages: Stage[] = ["Lead", "Qualified", "Demo", "Proposal", "Negotiation", "Won", "Lost"]
const avatarTones: AvatarTone[] = [1, 2, 3, 4, 5, 6, 7, 8]
const avatarSizes: AvatarSize[] = [20, 24, 32, 56]

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader title={title} description={note} />
      <CardBody className="flex flex-col gap-4">{children}</CardBody>
    </Card>
  )
}

function Row({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <div className="grid gap-2 md:grid-cols-[140px_1fr] md:items-center">
      <p className="caps">{label}</p>
      <div className={cn("flex flex-wrap items-center gap-2", className)}>{children}</div>
    </div>
  )
}

export function KitPage() {
  const { preference, resolved, setTheme, toggleTheme } = useTheme()
  const [range, setRange] = useState<"week" | "month" | "quarter">("week")
  const [view, setView] = useState<"list" | "grid">("list")
  const [tab, setTab] = useState(contactTabs[0].label)
  const [lifecycle, setLifecycle] = useState<string | null>("Customer")

  return (
    <div className="min-h-svh p-2">
      <main className="flex flex-col gap-5 rounded-xl border border-line bg-panel px-7 pt-6 pb-10 shadow-xs max-md:px-4">
        <PageHeader
          title="Component kit"
          count={21}
          description="Every common component, tone and stage. Flip the theme to compare light and dark."
          actions={
            <>
              <Segmented<ThemePreference>
                label="Theme"
                value={preference}
                onChange={setTheme}
                options={[
                  { value: "light", label: "Light", icon: Sun },
                  { value: "dark", label: "Dark", icon: Moon },
                  { value: "system", label: "System", icon: Monitor },
                ]}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                aria-label={resolved === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              >
                {resolved === "dark" ? <Sun /> : <Moon />}
              </Button>
            </>
          }
        />

        <Section title="Tones" note="Status meaning only: never decoration. Accent is the one brand colour.">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-[13px]">
              <thead>
                <tr className="text-left text-xs text-ink-3">
                  {["Tone", "StatusTag", "Icon tile", "Meter", "Legend", "Sparkline"].map((h) => (
                    <th key={h} className="pb-2 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tones.map((t, i) => (
                  <tr key={t} className="border-t border-line">
                    <td className="py-2 font-medium text-ink-2">{t}</td>
                    <td className="py-2"><StatusTag label={t} tone={t} /></td>
                    <td className="py-2"><IconTile icon={Sparkles} tone={t} /></td>
                    <td className="w-40 py-2 pr-6"><Meter value={30 + i * 10} tone={t} label={`${t} meter`} /></td>
                    <td className="py-2"><Legend color={toneVar[t]} label={t} /></td>
                    <td className="py-2"><Sparkline values={[3, 4, 3, 5, 6, 5, 7, 8]} domain={[0, 10]} color={toneVar[t]} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Row label="Neutral tile"><IconTile icon={StickyNote} /><StatusTag label="Outline" variant="outline" /></Row>
        </Section>

        <Section title="Deal stages" note="StageTag, the 8px stage dot and the 3px probability bar used on the board.">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            {allStages.map((s) => (
              <div key={s} className="rounded-[10px] border border-line bg-sunken p-2.5">
                <div className="flex items-center gap-2 text-[13px] font-medium">
                  <span aria-hidden className="size-2 rounded-full" style={{ background: stageColor[s] }} />
                  {s}
                  <span className="num ml-auto text-xs text-ink-3">{stageProbability[s]}%</span>
                </div>
                <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-hover">
                  <div className="h-full rounded-full" style={{ width: `${stageProbability[s]}%`, background: stageColor[s] }} />
                </div>
                <StageTag stage={s} className="mt-2.5" />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Every status word" note="All labels in statusTone, coloured by toneFor().">
          <div className="flex flex-wrap gap-2">
            {Object.keys(statusTone).map((label) => (
              <StatusTag key={label} label={label} />
            ))}
          </div>
        </Section>

        <Section title="Avatars and logos">
          {avatarSizes.map((size) => (
            <Row key={size} label={`Avatar ${size}`}>
              {avatarTones.map((t) => (
                <Avatar key={t} initials={team[t % team.length].initials} tone={t} size={size} name={`Tone ${t}`} />
              ))}
            </Row>
          ))}
          <Row label="Square">
            <Avatar initials="DO" tone={1} size={32} square name="Daniel Osei" />
            <Avatar initials="DO" tone={1} size={56} square name="Daniel Osei" />
          </Row>
          <Row label="AvatarStack">
            <AvatarStack people={team.slice(1, 4)} />
            <AvatarStack people={team} size={32} max={4} />
          </Row>
          <Row label="CompanyLogo">
            {([20, 24, 30, 40] as const).map((s) => (
              <CompanyLogo key={s} name={companies[0].name} color={companies[0].color} size={s} labelled />
            ))}
            {companies.slice(1, 8).map((c) => (
              <CompanyLogo key={c.id} name={c.name} color={c.color} size={24} labelled />
            ))}
          </Row>
        </Section>

        <section className="flex flex-col gap-3">
          <h2>KpiStrip</h2>
          <KpiStrip items={homeKpis} />
        </section>

        <section className="flex flex-col gap-3">
          <h2>StatCard</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Customers" value={companyStats.customers} icon={Building2} tone="green" hint={`+${companyStats.customersAddedQ} this quarter`} />
            <StatCard label="Total ARR" value={<Money value={companyStats.totalArr} compact />} icon={CircleDollarSign} tone="accent" hint={<Delta value={`+${companyStats.arrYoY}%`} tone="green" hint="year on year" />} />
            <StatCard label="Net revenue retention" value={`${companyStats.nrr}%`} icon={TrendingUp} tone="blue" hint="Trailing 12 months" />
            <StatCard label="Accounts at risk" value={companyStats.atRisk} icon={TriangleAlert} tone="red" hint={<><Money value={companyStats.atRiskArr} compact /> ARR</>} />
          </div>
        </section>

        <div className="grid gap-5 xl:grid-cols-2">
          <Card>
            <CardHeader
              title="Card + CardHeader"
              description="Panel, 1px line, radius 12"
              actions={<Segmented label="Date range" value={range} onChange={setRange} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "quarter", label: "Quarter" }]} />}
            />
            <CardBody className="flex flex-col gap-3">
              <p className="text-ink-2">Header 14px 16px 0, body 14px 16px 16px. Segmented sits in the actions slot.</p>
              <div className="rounded-[10px] border border-line bg-sunken p-3 text-ink-2">A well, on <code>bg-sunken</code>.</div>
            </CardBody>
          </Card>

          <AiCard title="Morning brief" description="3 things worth your attention today" actions={<Button variant="ghost" size="sm">Refresh</Button>}>
            <div className="grid gap-2">
              {morningBrief.map((b) => (
                <div key={b.tag} className="rounded-[10px] border border-line bg-sunken p-3">
                  <div className="flex items-center gap-2">
                    <StatusTag label={b.tag} tone={b.tone} />
                    <span className="text-xs text-ink-3">{b.meta}</span>
                  </div>
                  <p className="mt-1.5 text-ink-2">{b.text}</p>
                </div>
              ))}
            </div>
          </AiCard>
        </div>

        <Section title="Controls">
          <Row label="FilterChip">
            <FilterChip label="Owner" value="Rhea" />
            {lifecycle ? (
              <FilterChip label="Lifecycle is" value={lifecycle} variant="active" onRemove={() => setLifecycle(null)} />
            ) : (
              <FilterChip label="Lifecycle" onClick={() => setLifecycle("Customer")} />
            )}
            <FilterChip label="Add filter" variant="add" onClick={() => toast("Filters are local in the demo")} />
          </Row>
          <Row label="Segmented">
            <Segmented label="Date range" value={range} onChange={setRange} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "quarter", label: "Quarter" }]} />
            <Segmented label="Layout" value={view} onChange={setView} options={[{ value: "list", label: "List", icon: List, iconOnly: true }, { value: "grid", label: "Grid", icon: LayoutGrid, iconOnly: true }]} />
          </Row>
          <div className="grid gap-2 md:grid-cols-[140px_1fr]">
            <p className="caps md:pt-3">UnderlineTabs</p>
            <UnderlineTabs
              label="Contact views"
              value={tab}
              onChange={setTab}
              tabs={contactTabs.map((t) => ({ value: t.label, label: t.label, count: t.count }))}
              trailing={<Button variant="ghost" size="sm"><Plus /> New view</Button>}
            />
          </div>
          <Row label="Buttons">
            <Button><Plus /> New deal</Button>
            <Button variant="secondary"><Upload /> Import</Button>
            <Button variant="secondary"><Download /> Export</Button>
            <Button variant="ghost">Ghost</Button>
            <Button size="sm">Small</Button>
            <Button variant="bordered" size="icon" aria-label="Inbox"><Inbox /></Button>
            <Button variant="destructive" size="sm">Delete</Button>
          </Row>
          <Row label="Form">
            <Input placeholder="Search or jump to…" className="max-w-64" aria-label="Search" />
            <label className="flex items-center gap-2 text-ink-2"><Checkbox defaultChecked /> Keep me signed in</label>
            <label className="flex items-center gap-2 text-ink-2"><Switch defaultChecked /> Record &amp; summarise</label>
          </Row>
          <Row label="Kbd">
            <span className="flex items-center gap-1 text-ink-2">Search <Kbd>⌘</Kbd><Kbd>K</Kbd></span>
            <span className="flex items-center gap-1 text-ink-2">New record <Kbd>C</Kbd></span>
          </Row>
        </Section>

        <Section title="Data display">
          <Row label="Meter" className="flex-col items-stretch">
            <div className="flex items-center gap-3">
              <Meter value={storage.pct} tone="amber" label="Storage used" className="max-w-64" />
              <span className="num text-xs text-ink-3">{storage.used} / {storage.total} GB</span>
            </div>
          </Row>
          <Row label="StackedBar" className="flex-col items-stretch gap-3">
            <StackedBar label="Storage by module" segments={storage.modules.map((m) => ({ label: m.name, value: m.size, color: m.color }))} />
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {storage.modules.map((m) => (
                <Legend key={m.name} color={m.color} label={m.name} value={`${m.size} GB`} />
              ))}
            </div>
          </Row>
          <Row label="Sparkline">
            {companies.slice(0, 7).map((c) => (
              <span key={c.id} className="flex items-center gap-2 rounded-md border border-line px-2 py-1">
                <Sparkline values={c.health8w} domain={[0, 10]} color={toneVar[c.health === "At risk" ? "red" : c.health === "Watch" ? "amber" : c.health === "Healthy" ? "green" : c.health === "New" ? "blue" : "grey"]} label={`${c.name} health trend`} />
                <StatusTag label={c.health} />
              </span>
            ))}
          </Row>
          <Row label="Money">
            <Money value={2840000} compact className="kpi" />
            <Money value={43700} />
            <Money value={612000} compact />
            <Money value={48000} signed className="text-green" />
            <Money value={-12000} signed className="text-red" />
          </Row>
          <Row label="Legend dots">
            <Legend color="var(--m1)" label="Customer" />
            <Legend color="var(--m3)" label="Renewal" />
            <Legend color="var(--ink-4)" label="Internal" />
            <Legend color={toneVar.accent} label="This quarter" shape="circle" />
            <Legend color="var(--ink-4)" label="Last quarter" shape="circle" />
          </Row>
          <Row label="Fills">
            {tones.map((t) => (
              <span key={t} title={t} className={cn("h-4 w-8 rounded-[3px]", toneFill[t])} />
            ))}
            {(["m1", "m2", "m3", "m4", "m5", "m6"] as const).map((m) => (
              <span key={m} title={m} className="h-4 w-8 rounded-[3px]" style={{ background: `var(--${m})` }} />
            ))}
          </Row>
        </Section>

        <div className="grid gap-5 xl:grid-cols-2">
          <Section title="FeedItem">
            <Feed>
              <FeedItem icon={Trophy} tone="green" title={<><b className="font-medium">Sam Okoro</b> won <b className="font-medium">Northbeam Retail · Expansion</b></>} meta="9:42">
                <Money value={96000} /> · 14 seats added
              </FeedItem>
              <FeedItem icon={Mail} tone="blue" title={<><b className="font-medium">Daniel Osei</b> replied to “Legal review”</>} meta="9:10" />
              <FeedItem icon={Phone} tone="neutral" title="Call with Amara Nwosu · 24 min" meta="Yesterday">
                <span className="inline-flex items-center gap-1.5 text-accent-text"><AiMark size={20} /> Summary ready</span>
              </FeedItem>
              <FeedItem icon={ArrowRightLeft} tone="accent" title={<>Brightwell moved to <StageTag stage="Negotiation" /></>} meta="Fri" />
            </Feed>
          </Section>
          <Section title="EmptyState">
            <EmptyState
              icon={Inbox}
              title="You’re all caught up"
              description="Nothing waiting for a reply. New messages that need you will show up here."
              action={<Button variant="secondary" size="sm">View all mail</Button>}
            />
          </Section>
        </div>

        <Section title="PageHeader" note="With count tag, eyebrow and actions.">
          <div className="rounded-[10px] border border-line p-5">
            <PageHeader
              title="Contacts"
              count={2418}
              description="Everyone you sell to, synced from Gmail, Outlook and your calendar."
              actions={<><Button variant="secondary"><Upload /> Import</Button><Button><Plus /> New contact</Button></>}
            />
          </div>
          <div className="rounded-[10px] border border-line p-5">
            <PageHeader eyebrow="Sunday, 6 December" title="Good morning, Rhea" description="4 meetings, 9 tasks due and 3 deals that have gone quiet. Here’s where to start." />
          </div>
        </Section>
      </main>
    </div>
  )
}
