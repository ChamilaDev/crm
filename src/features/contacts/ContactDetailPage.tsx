// Placeholder until this screen is built. See SCREENS.md.
import { Link, useParams } from "react-router-dom"
import { ArrowLeft, UserX } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageBody } from "@/components/layout/PageBody"
import { PlaceholderPage } from "@/components/layout/PlaceholderPage"
import { companyById, contacts } from "@/data/mock-data"

export function ContactDetailPage() {
  const { id } = useParams()
  const contact = contacts.find((c) => c.id === id)

  if (!contact) {
    return (
      <PageBody>
        <Card>
          <EmptyState
            icon={UserX}
            title="Contact not found"
            description="It may have been merged or deleted. Search for them, or go back to the list."
            action={<Button variant="secondary" asChild><Link to="/contacts"><ArrowLeft /> All contacts</Link></Button>}
          />
        </Card>
      </PageBody>
    )
  }

  return (
    <PlaceholderPage
      title={contact.name}
      description={`${contact.title} · ${companyById(contact.companyId).name}`}
      contents="Profile with quick actions, the activity timeline with a composer, and a sunken panel with relationship health, deals, company and open tasks."
      reference="ContactDetail.dc.html"
    />
  )
}
