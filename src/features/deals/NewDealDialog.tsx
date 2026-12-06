import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { companies, me, team, type Deal } from "@/data/mock-data"
import type { OpenStage } from "@/lib/status"

const closeOptions = ["Dec 31", "Jan 15", "Jan 31", "Feb 15", "Feb 28", "Mar 31"] as const

type NewDealDialogProps = {
  /** Stage the new card goes into; null when closed. */
  stage: OpenStage | null
  onOpenChange: (open: boolean) => void
  onCreate: (deal: Omit<Deal, "id">) => void
}

const empty = { name: "", companyId: "", value: "", close: "Jan 31", owner: me.id }

/** Small form that adds a card to a column (Lead from the header button). */
export function NewDealDialog({ stage, onOpenChange, onCreate }: NewDealDialogProps) {
  const [form, setForm] = useState(empty)
  const [tried, setTried] = useState(false)
  const value = Number(form.value)
  const valid = form.name.trim() !== "" && form.companyId !== "" && value > 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (!valid || !stage) return
    onCreate({ name: form.name.trim(), companyId: form.companyId, value, close: form.close, owner: form.owner, stage })
    setForm(empty)
    setTried(false)
  }

  const set = <K extends keyof typeof empty>(k: K, v: (typeof empty)[K]) => setForm((f) => ({ ...f, [k]: v }))
  const close = (open: boolean) => {
    if (!open) {
      setForm(empty)
      setTried(false)
    }
    onOpenChange(open)
  }

  return (
    <Dialog open={stage != null} onOpenChange={close}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle className="text-[15px]">New deal</DialogTitle>
          <DialogDescription className="text-[12.5px] text-ink-2">Adds a card to {stage ?? "Lead"}. You can drag it to another stage later.</DialogDescription>
        </DialogHeader>
        <form id="new-deal" onSubmit={submit} className="flex flex-col gap-3.5" noValidate>
          <label className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-medium">Deal name</span>
            <Input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Design ops seats" aria-invalid={tried && !form.name.trim()} autoFocus />
          </label>
          <div className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-medium" id="nd-company">Company</span>
            <Select value={form.companyId} onValueChange={(v) => set("companyId", v)}>
              <SelectTrigger aria-labelledby="nd-company" aria-invalid={tried && !form.companyId} className="w-full"><SelectValue placeholder="Choose a company" /></SelectTrigger>
              <SelectContent position="popper">{companies.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-medium">Value (USD)</span>
              <Input type="number" inputMode="numeric" min={1} step={500} value={form.value} onChange={(e) => set("value", e.target.value)} placeholder="25000" className="num" aria-invalid={tried && !(value > 0)} />
            </label>
            <div className="flex flex-col gap-1.5">
              <span className="text-[12.5px] font-medium" id="nd-close">Close date</span>
              <Select value={form.close} onValueChange={(v) => set("close", v)}>
                <SelectTrigger aria-labelledby="nd-close" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent position="popper">{closeOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[12.5px] font-medium" id="nd-owner">Owner</span>
            <Select value={form.owner} onValueChange={(v) => set("owner", v)}>
              <SelectTrigger aria-labelledby="nd-owner" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent position="popper">{team.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          {tried && !valid && <p className="text-[12.5px] text-red" role="alert">Add a name, a company and a value above $0.</p>}
        </form>
        <DialogFooter>
          <Button variant="secondary" onClick={() => close(false)}>Cancel</Button>
          <Button type="submit" form="new-deal">Add deal</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
