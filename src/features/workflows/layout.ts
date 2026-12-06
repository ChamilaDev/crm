import { CheckSquare, Clock, GitBranch, Hash, Layers, Mail, UserRound, Zap, type LucideIcon } from "lucide-react"
import type { TileTone } from "@/components/common/IconTile"
import type { workflow } from "@/data/mock-data"

export type WorkflowNode = (typeof workflow.nodes)[number]

/** Card positions on the 760×820 canvas, from the design. */
export const nodeBox: Record<string, { x: number; y: number; w: number }> = {
  n1: { x: 280, y: 72, w: 260 },
  n2: { x: 280, y: 196, w: 260 },
  n3: { x: 280, y: 320, w: 260 },
  n4: { x: 90, y: 480, w: 240 },
  n5: { x: 90, y: 604, w: 240 },
  n6: { x: 490, y: 480, w: 240 },
  n7: { x: 490, y: 604, w: 240 },
  n8: { x: 490, y: 728, w: 240 },
}
export const CANVAS = { w: 780, h: 840 }

/** Connector paths and the port dots where a line meets the next card. */
export const connectors = [
  "M410 152 V 196",
  "M410 276 V 320",
  "M410 400 V 424 Q410 436 398 436 H 222 Q210 436 210 448 V 480",
  "M410 400 V 424 Q410 436 422 436 H 598 Q610 436 610 448 V 480",
  "M210 560 V 604",
  "M610 560 V 604",
  "M610 684 V 728",
]
export const ports: [number, number][] = [[410, 174], [410, 298], [210, 582], [610, 582], [610, 706]]

type KindStyle = { label: string; icon: LucideIcon; tone: TileTone }

export function kindStyle(n: WorkflowNode): KindStyle {
  switch (n.kind) {
    case "trigger": return { label: "Trigger", icon: Zap, tone: "green" }
    case "condition": return { label: "Condition", icon: GitBranch, tone: "amber" }
    case "slack": return { label: "Slack", icon: Hash, tone: "violet" }
    case "email": return { label: "Email", icon: Mail, tone: "blue" }
    case "wait": return { label: "Wait", icon: Clock, tone: "neutral" }
    case "task": return { label: "Task", icon: CheckSquare, tone: "green" }
    default: return n.id === "n4" ? { label: "Action", icon: UserRound, tone: "violet" } : { label: "Action", icon: Layers, tone: "blue" }
  }
}
