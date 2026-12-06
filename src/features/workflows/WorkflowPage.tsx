// Placeholder until this screen is built. See SCREENS.md.
import { Navigate, useParams } from "react-router-dom"
import { PlaceholderPage } from "@/components/layout/PlaceholderPage"
import { workflow } from "@/data/mock-data"

export function WorkflowPage() {
  const { id } = useParams()
  // Only one workflow exists in the demo.
  if (id !== workflow.id) return <Navigate to={`/workflows/${workflow.id}`} replace />

  return (
    <PlaceholderPage
      title={workflow.name}
      description={`Version ${workflow.version} · edited ${workflow.edited}`}
      contents="Canvas with trigger, action and condition steps, an AI “Describe a change” box, and the step inspector with recent runs."
      reference="Workflows.dc.html"
    />
  )
}
