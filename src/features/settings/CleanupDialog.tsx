import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { cleanupItems, gb, type CleanupId } from "./storage"

type CleanupDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (ids: CleanupId[]) => void
}

/** The three clean-up items with checkboxes; the button frees whatever is ticked. */
export function CleanupDialog({ open, onOpenChange, onConfirm }: CleanupDialogProps) {
  const [picked, setPicked] = useState<CleanupId[]>(cleanupItems.map((c) => c.id))
  const total = cleanupItems.filter((c) => picked.includes(c.id)).reduce((s, c) => s + c.size, 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-[15px]">Review clean-up</DialogTitle>
          <DialogDescription className="text-[12.5px] text-ink-2">Keel AI found space you can free without losing anything important. Deleted files can’t be restored.</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col divide-y divide-line rounded-md border border-line">
          {cleanupItems.map((c) => {
            const id = `cleanup-${c.id}`
            return (
              <li key={c.id} className="flex items-center gap-3 px-3.5 py-3">
                <Checkbox id={id} checked={picked.includes(c.id)} onCheckedChange={(v) => setPicked((p) => (v === true ? [...p, c.id] : p.filter((x) => x !== c.id)))} />
                <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                  <span className="block text-[12.5px] font-medium">{c.label}</span>
                  <span className="block text-[11.5px] text-ink-3">{c.detail}</span>
                </label>
                <span className="num text-[12.5px] font-medium">{gb(c.size)}</span>
              </li>
            )
          })}
        </ul>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button disabled={!picked.length} onClick={() => onConfirm(picked)}>Free up {gb(total)}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
