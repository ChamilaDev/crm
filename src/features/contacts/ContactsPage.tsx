// Placeholder until this screen is built. See SCREENS.md.
import { PlaceholderPage } from "@/components/layout/PlaceholderPage"
import { workspace } from "@/data/mock-data"

export function ContactsPage() {
  return (
    <PlaceholderPage
      title="Contacts"
      count={workspace.counts.contacts}
      description="Everyone you sell to, synced from Gmail, Outlook and your calendar."
      contents="Saved-view tabs, filters, the contacts table with lead scores and the bulk-action bar."
      reference="Contacts.dc.html"
    />
  )
}
