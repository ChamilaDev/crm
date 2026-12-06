import type { ComponentProps } from "react"
import { CalendarDays } from "lucide-react"
import { Avatar } from "@/components/common/Avatar"
import { CompanyLogo } from "@/components/common/CompanyLogo"
import { Money } from "@/components/common/Money"
import { StatusTag } from "@/components/common/StatusTag"
import { companyById, memberById, type Deal } from "@/data/mock-data"
import { quietTone, stageProbability } from "@/lib/status"
import { cn } from "@/lib/utils"

/** Hot / Upsell / Inbound, else "Quiet Nd" for deals with no recent activity. */
export function DealFlag({ deal, className }: { deal: Deal; className?: string }) {
  if (deal.flag) return <StatusTag label={deal.flag} className={cn("h-5 text-[11px]", className)} />
  if (deal.quietDays) return <StatusTag label={`Quiet ${deal.quietDays}d`} tone={quietTone(deal.quietDays)} className={cn("h-5 text-[11px]", className)} />
  return null
}

type DealCardProps = ComponentProps<"div"> & {
  deal: Deal
  /** Rendered in the DragOverlay: lifted, rotated, accent border. */
  lifted?: boolean
  /** The slot the dragged card left: a dashed accent drop box of the same height. */
  placeholder?: boolean
}

/** Panel, radius 10, padding 12: logo + company + flag, name, value, close date · probability · owner. */
export function DealCard({ deal, lifted, placeholder, className, ...props }: DealCardProps) {
  const company = companyById(deal.companyId)
  const owner = memberById(deal.owner)
  const prob = deal.stage === "Won" ? 100 : deal.stage === "Lost" ? 0 : stageProbability[deal.stage]

  return (
    <div
      {...props}
      className={cn(
        "flex flex-col gap-2.5 rounded-[10px] border border-line bg-panel p-3 text-left shadow-xs",
        lifted && "rotate-[-1.5deg] cursor-grabbing border-accent-line shadow-pop",
        placeholder && "border-[1.5px] border-dashed border-accent-line bg-accent-soft shadow-none *:invisible",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <CompanyLogo name={company.name} color={company.color} size={20} />
        <span className="min-w-0 flex-1 truncate text-[11.5px] leading-4 text-ink-2">{company.name}</span>
        <DealFlag deal={deal} />
      </div>
      <div>
        <p className="text-[12.5px] leading-[18px] font-medium">{deal.name}</p>
        <Money value={deal.value} className="mt-0.5 block text-[15px] leading-[22px] font-semibold" />
      </div>
      <div className="flex items-center justify-between text-[11.5px] leading-4 text-ink-3">
        <span className="flex items-center gap-1">
          <CalendarDays className="size-3" strokeWidth={1.7} aria-hidden />
          <span className="sr-only">Close date</span>
          {deal.close}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="num" aria-label={`${prob}% probability`}>{prob}%</span>
          <Avatar initials={owner.initials} tone={owner.tone} name={owner.name} size={20} />
        </span>
      </div>
    </div>
  )
}
