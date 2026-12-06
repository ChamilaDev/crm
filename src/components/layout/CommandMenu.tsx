import { useNavigate } from "react-router-dom"
import { CornerDownLeft } from "lucide-react"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Avatar } from "@/components/common/Avatar"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { Kbd } from "@/components/common/Kbd"
import { StageTag } from "@/components/common/StatusTag"
import { companies, companyById, contacts, deals } from "@/data/mock-data"
import { usdCompact } from "@/lib/format"
import { pageLinks } from "./nav"

type CommandMenuProps = { open: boolean; onOpenChange: (open: boolean) => void }

/** ⌘K palette: jump to a page, contact, company or deal from mock data. */
export function CommandMenu({ open, onOpenChange }: CommandMenuProps) {
  const navigate = useNavigate()
  const go = (to: string) => {
    onOpenChange(false)
    navigate(to)
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="Search or jump to" description="Find a page, contact, company or deal" className="sm:max-w-xl">
      <Command loop>
        <CommandInput placeholder="Search or jump to…" />
        <CommandList className="max-h-[min(420px,60svh)]">
          <CommandEmpty>No matches. Try a name, company or page.</CommandEmpty>

          <CommandGroup heading="Pages">
            {pageLinks.map(({ to, label, icon: Icon, section }) => (
              <CommandItem key={to} value={`page ${label}`} keywords={[section ?? ""]} onSelect={() => go(to)}>
                <Icon strokeWidth={1.7} className="text-ink-3" />
                {label}
                {section && <span className="ml-auto text-xs text-ink-3">{section}</span>}
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Contacts">
            {contacts.map((c) => {
              const company = companyById(c.companyId)
              return (
                <CommandItem key={c.id} value={`contact ${c.name}`} keywords={[company.name, c.title, c.email]} onSelect={() => go(`/contacts/${c.id}`)}>
                  <Avatar initials={c.initials} tone={c.tone} size={20} />
                  <span className="truncate">{c.name}</span>
                  <span className="ml-auto truncate text-xs text-ink-3">{c.title} · {company.name}</span>
                </CommandItem>
              )
            })}
          </CommandGroup>

          <CommandGroup heading="Companies">
            {companies.map((c) => (
              <CommandItem key={c.id} value={`company ${c.name}`} keywords={[c.domain, c.industry, c.hq]} onSelect={() => go("/companies")}>
                <CompanyLogo name={c.name} color={c.color} size={20} />
                <span className="truncate">{c.name}</span>
                <span className="ml-auto truncate text-xs text-ink-3">{c.domain}</span>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandGroup heading="Deals">
            {deals.map((d) => {
              const company = companyById(d.companyId)
              return (
                <CommandItem key={d.id} value={`deal ${company.name} ${d.name}`} keywords={[d.stage]} onSelect={() => go("/deals")}>
                  <CompanyLogo name={company.name} color={company.color} size={20} />
                  <span className="truncate">{company.name} · {d.name}</span>
                  <span className="num ml-auto text-xs text-ink-3">{usdCompact(d.value)}</span>
                  <StageTag stage={d.stage} />
                </CommandItem>
              )
            })}
          </CommandGroup>
        </CommandList>
        <div className="flex items-center gap-3 border-t border-line px-3 py-2 text-[11.5px] text-ink-3">
          <span className="flex items-center gap-1"><Kbd>↑</Kbd><Kbd>↓</Kbd> to move</span>
          <span className="flex items-center gap-1"><Kbd><CornerDownLeft className="size-2.5" /></Kbd> to open</span>
          <span className="ml-auto flex items-center gap-1"><Kbd>Esc</Kbd> to close</span>
        </div>
      </Command>
    </CommandDialog>
  )
}
