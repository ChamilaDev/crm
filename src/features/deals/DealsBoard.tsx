import { useRef, useState, type Dispatch, type SetStateAction } from "react"
import {
  DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCorners, useDroppable, useSensor, useSensors,
  type Announcements, type DragEndEvent, type DragOverEvent, type DragStartEvent, type UniqueIdentifier,
} from "@dnd-kit/core"
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { usdCompact } from "@/lib/format"
import { stageColor, stageProbability } from "@/lib/status"
import { DealCard } from "./DealCard"
import { findColumn, type BoardStage, type Columns, type DealMap, type StageTotal } from "./model"

const COL = "col:"
const colId = (s: BoardStage) => `${COL}${s}`

type DealsBoardProps = {
  stagesShown: BoardStage[]
  columns: Columns
  setColumns: Dispatch<SetStateAction<Columns>>
  map: DealMap
  totals: Record<BoardStage, StageTotal>
  isVisible: (id: string) => boolean
  onOpen: (id: string) => void
  onAdd: (stage: BoardStage) => void
  /** A card was dropped into a different column. */
  onStageChange: (id: string, to: BoardStage) => void
  /** A card was reordered inside its column. */
  onReorder: () => void
}

function SortableDeal({ id, map, onOpen, dragging }: { id: string; map: DealMap; onOpen: (id: string) => void; dragging: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id })
  return (
    <DealCard
      ref={setNodeRef}
      deal={map[id]}
      placeholder={isDragging}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      onClick={() => onOpen(id)}
      onKeyDown={(e) => {
        listeners?.onKeyDown?.(e)
        if (e.key === "Enter" && !dragging) onOpen(id)
      }}
      className="cursor-grab touch-none hover:border-line-2 focus-visible:outline-2"
    />
  )
}

function Column({ stage, ids, map, total, onOpen, onAdd, dragging }: {
  stage: BoardStage; ids: string[]; map: DealMap; total: StageTotal; onOpen: (id: string) => void; onAdd: (s: BoardStage) => void; dragging: boolean
}) {
  const { setNodeRef } = useDroppable({ id: colId(stage) })
  const prob = stage === "Won" ? 100 : stage === "Lost" ? 0 : stageProbability[stage]
  const open = stage !== "Won" && stage !== "Lost"

  return (
    <section aria-label={`${stage}: ${total.count} deals, ${usdCompact(total.value)}`} className="flex flex-col gap-2 rounded-lg border border-line bg-sunken p-2.5">
      <header className="flex items-center gap-2 px-1 pt-0.5 pb-1">
        <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: stageColor[stage] }} />
        <h2 className="text-[12.5px] leading-[18px] font-semibold">{stage}</h2>
        <span className="num text-[11.5px] text-ink-3">{total.count}</span>
        <span className="flex-1" />
        <span className="num text-[11.5px] font-medium text-ink-2">{usdCompact(total.value)}</span>
        {open && (
          <Button variant="ghost" size="icon-sm" className="size-6" aria-label={`Add deal to ${stage}`} onClick={() => onAdd(stage)}>
            <Plus />
          </Button>
        )}
      </header>
      <div className="mx-1 mb-0.5 flex h-[3px] gap-[3px]" role="img" aria-label={`${prob}% win probability`}>
        {prob > 0 && <span className="rounded-full" style={{ flex: `0 0 ${prob}%`, background: stageColor[stage] }} />}
        <span className="flex-1 rounded-full bg-line" />
      </div>

      <SortableContext id={colId(stage)} items={ids} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className="flex min-h-24 flex-col gap-2">
          {ids.map((id) => <SortableDeal key={id} id={id} map={map} onOpen={onOpen} dragging={dragging} />)}
          {ids.length === 0 && !dragging && (
            <p className="rounded-[10px] border border-dashed border-line-2 px-3 py-6 text-center text-[11.5px] text-ink-3">
              {open ? "No deals here. Drag one in or add a deal." : `Drop a deal here to mark it ${stage.toLowerCase()}.`}
            </p>
          )}
        </div>
      </SortableContext>

      {open && (
        <Button variant="ghost" size="sm" className="justify-start text-ink-3" onClick={() => onAdd(stage)}>
          <Plus /> Add deal
        </Button>
      )}
    </section>
  )
}

/** Kanban with drag between and within columns. Columns hold every deal; filters only hide cards. */
export function DealsBoard({ stagesShown, columns, setColumns, map, totals, isVisible, onOpen, onAdd, onStageChange, onReorder }: DealsBoardProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const startCol = useRef<BoardStage | undefined>(undefined)
  const snapshot = useRef<Columns | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    // Space picks up; Enter is kept for opening the deal.
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] } }),
  )

  const containerOf = (id: UniqueIdentifier): BoardStage | undefined => {
    const s = String(id)
    return s.startsWith(COL) ? (s.slice(COL.length) as BoardStage) : findColumn(columns, s)
  }
  const nameOf = (id: UniqueIdentifier) => map[String(id)]?.name ?? "Deal"

  const onDragStart = ({ active }: DragStartEvent) => {
    const id = String(active.id)
    setActiveId(id)
    startCol.current = findColumn(columns, id)
    snapshot.current = columns
  }

  // Move the card into the hovered column as it travels, so the drop slot shows where it will land.
  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return
    const id = String(active.id)
    const from = findColumn(columns, id)
    const to = containerOf(over.id)
    if (!from || !to || from === to) return
    setColumns((c) => {
      const toItems = c[to].filter((x) => x !== id)
      const overIndex = String(over.id).startsWith(COL) ? toItems.length : toItems.indexOf(String(over.id))
      toItems.splice(overIndex < 0 ? toItems.length : overIndex, 0, id)
      return { ...c, [from]: c[from].filter((x) => x !== id), [to]: toItems }
    })
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const id = String(active.id)
    const col = findColumn(columns, id)
    let reordered = false
    if (over && col && !String(over.id).startsWith(COL) && over.id !== active.id && columns[col].includes(String(over.id))) {
      const from = columns[col].indexOf(id)
      const to = columns[col].indexOf(String(over.id))
      setColumns((c) => ({ ...c, [col]: arrayMove(c[col], from, to) }))
      reordered = true
    }
    if (col && startCol.current && col !== startCol.current) onStageChange(id, col)
    else if (reordered) onReorder()
    setActiveId(null)
  }

  const onDragCancel = () => {
    if (snapshot.current) setColumns(snapshot.current)
    setActiveId(null)
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `Picked up ${nameOf(active.id)}. Use the arrow keys to move it, Space to drop, Escape to cancel.`,
    onDragOver: ({ active, over }) => (over ? `${nameOf(active.id)} is over ${containerOf(over.id) ?? "a column"}.` : `${nameOf(active.id)} is not over a column.`),
    onDragEnd: ({ active, over }) => (over ? `${nameOf(active.id)} dropped in ${containerOf(over.id) ?? "its column"}.` : `${nameOf(active.id)} dropped.`),
    onDragCancel: ({ active }) => `Moving ${nameOf(active.id)} was cancelled.`,
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={onDragCancel}
      accessibility={{ announcements, screenReaderInstructions: { draggable: "Press Space to pick up a deal, Enter to open it." } }}
    >
      <div className="grid auto-cols-[minmax(252px,1fr)] grid-flow-col items-start gap-3 overflow-x-auto pb-2">
        {stagesShown.map((s) => (
          <Column
            key={s}
            stage={s}
            ids={columns[s].filter((id) => id === activeId || isVisible(id))}
            map={map}
            total={totals[s]}
            onOpen={onOpen}
            onAdd={onAdd}
            dragging={activeId != null}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 180, easing: "ease-out" }}>
        {activeId ? <DealCard deal={map[activeId]} lifted /> : null}
      </DragOverlay>
    </DndContext>
  )
}
