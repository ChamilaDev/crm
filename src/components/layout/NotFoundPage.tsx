import { Link } from "react-router-dom"
import { Compass } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageBody } from "./PageBody"

/** Any unknown path inside the shell. */
export function NotFoundPage() {
  return (
    <PageBody>
      <Card>
        <EmptyState
          icon={Compass}
          title="This page doesn’t exist"
          description="The link may be old. Use search to jump to a record, or head back home."
          action={<Button variant="secondary" asChild><Link to="/">Go to Home</Link></Button>}
        />
      </Card>
    </PageBody>
  )
}
