import type { ReactNode } from "react"
import { Hammer } from "lucide-react"
import { Card } from "@/components/common/Card"
import { EmptyState } from "@/components/common/EmptyState"
import { PageBody } from "./PageBody"
import { PageHeader } from "./PageHeader"

type PlaceholderPageProps = {
  title: string
  description: string
  count?: number
  /** What the finished screen will contain (from SCREENS.md). */
  contents: string
  reference: string
  actions?: ReactNode
}

/** Stand-in for a screen that hasn't been built yet. */
export function PlaceholderPage({ title, description, count, contents, reference, actions }: PlaceholderPageProps) {
  return (
    <PageBody>
      <PageHeader title={title} count={count} description={description} actions={actions} />
      <Card>
        <EmptyState
          icon={Hammer}
          title={`${title} is next on the build list`}
          description={
            <>
              {contents} <span className="text-ink-3">Design: reference/{reference}</span>
            </>
          }
        />
      </Card>
    </PageBody>
  )
}
