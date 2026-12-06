import { Meter } from "@/components/common/Meter"
import type { Tone } from "@/lib/status"
import { cn } from "@/lib/utils"

/** Lead score colour: green ≥ 80, amber ≥ 60, grey below. */
const scoreTone = (score: number): Tone => (score >= 80 ? "green" : score >= 60 ? "amber" : "grey")

/** Short meter + number. */
export function ScoreMeter({ score, width = "w-14", className }: { score: number; width?: string; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <Meter value={score} tone={scoreTone(score)} label="Lead score" className={width} />
      <span className="num text-[12.5px] font-medium">{score}</span>
    </span>
  )
}
