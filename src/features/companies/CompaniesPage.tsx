// Placeholder until this screen is built. See SCREENS.md.
import { PlaceholderPage } from "@/components/layout/PlaceholderPage"
import { workspace } from "@/data/mock-data"

export function CompaniesPage() {
  return (
    <PlaceholderPage
      title="Companies"
      count={workspace.counts.companies}
      description="Accounts, their revenue and how healthy they are."
      contents="Four stat cards, filters and the companies table with health sparklines."
      reference="Companies.dc.html"
    />
  )
}
