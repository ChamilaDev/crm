import type { ReactNode } from "react"
import { Link, useNavigate } from "react-router-dom"
import { CalendarPlus, ChevronDown, ChevronLeft, ChevronUp, Copy, ListPlus, Mail, MoreHorizontal, PenLine, Phone, Plus, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar } from "@/components/common/Avatar"
import { StatusTag } from "@/components/common/StatusTag"
import type { ContactProfile } from "@/data/contact-detail"
import { brightwellPeople, companyById, contacts, memberById, type Contact } from "@/data/mock-data"
import { ScoreMeter } from "../ScoreMeter"

type ProfilePanelProps = {
  contact: Contact
  profile: ContactProfile
  onCompose: (mode: "email" | "call") => void
}

const copyEmail = async (email: string) => {
  try {
    await navigator.clipboard.writeText(email)
    toast("Email copied", { description: email })
  } catch {
    toast("Couldn’t copy", { description: email })
  }
}

function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-h-[34px] items-center gap-2 text-[12.5px]">
      <dt className="w-24 shrink-0 text-ink-3">{label}</dt>
      <dd className="flex min-w-0 flex-1 items-center gap-2">{children}</dd>
    </div>
  )
}

function QuickAction({ icon: Icon, label, onClick }: { icon: typeof Mail; label: string; onClick?: () => void }) {
  return (
    <Button variant="secondary" onClick={onClick} className="h-14 flex-col gap-1 px-1 text-[11.5px]">
      <Icon /> {label}
    </Button>
  )
}

export function ProfilePanel({ contact: c, profile, onCompose }: ProfilePanelProps) {
  const navigate = useNavigate()
  const company = companyById(c.companyId)
  const owner = memberById(c.owner)
  const index = contacts.findIndex((x) => x.id === c.id)
  const prev = contacts[index - 1]
  const next = contacts[index + 1]
  // Brightwell has mapped buying roles; elsewhere, show colleagues who are also contacts.
  const colleagues =
    c.companyId === "brightwell" && c.id === "daniel-osei"
      ? brightwellPeople.map((p) => ({ key: p.name, ...p, to: undefined as string | undefined }))
      : contacts.filter((x) => x.companyId === c.companyId && x.id !== c.id).map((x) => ({ key: x.id, name: x.name, initials: x.initials, tone: x.tone, title: x.title, role: undefined as string | undefined, to: `/contacts/${x.id}` }))

  return (
    <aside aria-label="Contact profile" className="flex flex-col gap-[18px] border-line px-5 pt-5 pb-8 max-md:border-b md:border-r">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild className="px-2">
          <Link to="/contacts"><ChevronLeft /> Contacts</Link>
        </Button>
        <div className="flex gap-0.5">
          <Button variant="ghost" size="icon" aria-label={prev ? `Previous contact: ${prev.name}` : "Previous contact"} disabled={!prev} onClick={() => prev && navigate(`/contacts/${prev.id}`)}><ChevronUp /></Button>
          <Button variant="ghost" size="icon" aria-label={next ? `Next contact: ${next.name}` : "Next contact"} disabled={!next} onClick={() => next && navigate(`/contacts/${next.id}`)}><ChevronDown /></Button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <Avatar initials={c.initials} tone={c.tone} size={56} />
        <div>
          <h1 className="text-[20px] leading-7">{c.name}</h1>
          <p className="text-[12.5px] leading-[18px] text-ink-2">
            {c.title} at <Link to={`/companies?company=${company.id}`} className="font-medium text-ink hover:underline">{company.name}</Link>
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <StatusTag label={c.lifecycle} />
          {c.tags?.map((t) => (
            <StatusTag key={t} label={t} variant="outline">
              {t === "Champion" && <Star className="size-3" strokeWidth={1.7} aria-hidden />}
              {t}
            </StatusTag>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        <QuickAction icon={Mail} label="Email" onClick={() => onCompose("email")} />
        <QuickAction icon={Phone} label="Call" onClick={() => onCompose("call")} />
        <QuickAction icon={CalendarPlus} label="Meet" onClick={() => toast(`Find a time with ${c.name.split(" ")[0]}`, { description: "Calendar booking isn’t connected in the demo." })} />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" className="h-14 flex-col gap-1 px-1 text-[11.5px]"><MoreHorizontal /> More</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onSelect={() => copyEmail(c.email)}><Copy strokeWidth={1.7} /> Copy email</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => toast("Add to list", { description: "Lists are read-only in the demo." })}><ListPlus strokeWidth={1.7} /> Add to list</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => toast(`${c.name} wasn’t deleted`, { description: "Deleting records is turned off in the demo." })}><Trash2 strokeWidth={1.7} /> Delete contact</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <hr className="border-line" />

      <section aria-labelledby="details-h">
        <div className="mb-1.5 flex items-center justify-between">
          <h2 id="details-h" className="caps">Details</h2>
          <Button variant="ghost" size="sm" className="h-6 px-1.5" onClick={() => toast("Editing", { description: "Fields are read-only in the demo." })}><PenLine /> Edit</Button>
        </div>
        <dl>
          <DetailRow label="Email">
            <span className="truncate">{c.email}</span>
            <Button variant="ghost" size="icon-sm" className="ml-auto size-6 text-ink-3" aria-label="Copy email" onClick={() => copyEmail(c.email)}><Copy /></Button>
          </DetailRow>
          {c.phone && <DetailRow label="Phone"><span className="num">{c.phone}</span></DetailRow>}
          <DetailRow label="Location">{profile.location}</DetailRow>
          <DetailRow label="Owner"><Avatar initials={owner.initials} tone={owner.tone} size={20} />{owner.name}</DetailRow>
          <DetailRow label="Lead score"><ScoreMeter score={c.score} width="w-16" /></DetailRow>
          {profile.source && <DetailRow label="Source">{profile.source}</DetailRow>}
          {profile.linkedin && <DetailRow label="LinkedIn"><span className="font-medium text-accent-text">{profile.linkedin}</span></DetailRow>}
        </dl>
      </section>

      <hr className="border-line" />

      <section aria-labelledby="lists-h">
        <h2 id="lists-h" className="caps mb-2.5">Lists</h2>
        <div className="flex flex-wrap gap-1.5">
          {profile.lists.map((l) => (
            <StatusTag key={l.label} label={l.label} variant="outline">
              <span aria-hidden className="size-2 rounded-[2px]" style={{ background: l.color }} />
              {l.label}
            </StatusTag>
          ))}
          <button type="button" onClick={() => toast("Add to list", { description: "Lists are read-only in the demo." })} className="inline-flex h-[22px] items-center gap-1 rounded-sm border border-line-2 px-2 text-xs font-medium text-ink-3 hover:text-ink-2">
            <Plus className="size-3" strokeWidth={1.7} aria-hidden /> Add
          </button>
        </div>
      </section>

      {colleagues.length > 0 && (
        <section aria-labelledby="also-h">
          <h2 id="also-h" className="caps mb-2.5">Also at {company.name.split(" ")[0]}</h2>
          <ul className="flex flex-col gap-2.5">
            {colleagues.map((p) => {
              const body = (
                <>
                  <Avatar initials={p.initials} tone={p.tone} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-medium">{p.name}</span>
                    <span className="block truncate text-[11.5px] leading-4 text-ink-3">{p.title}</span>
                  </span>
                  {p.role && <StatusTag label={p.role} variant={p.role === "Blocker" ? "soft" : "outline"} dot={false} className="h-5 text-[11px]" />}
                </>
              )
              return (
                <li key={p.key}>
                  {p.to ? <Link to={p.to} className="flex items-center gap-2 hover:underline">{body}</Link> : <div className="flex items-center gap-2">{body}</div>}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </aside>
  )
}
