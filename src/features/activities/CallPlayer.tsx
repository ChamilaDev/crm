import { useEffect, useState, type KeyboardEvent, type MouseEvent } from "react"
import { Pause, Play, Sparkles } from "lucide-react"
import { toast } from "sonner"
import { StatusTag } from "@/components/common/StatusTag"
import { Button } from "@/components/ui/button"
import { waveform } from "./feed"

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
const WIDTH = 220

/** Call recording: play/pause, a waveform that fills as it plays (click to seek), elapsed / length. */
export function CallPlayer({ start, length, label }: { start: number; length: number; label: string }) {
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(start)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setElapsed((e) => {
        if (e + 1 >= length) {
          setPlaying(false)
          return length
        }
        return e + 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [playing, length])

  const progress = elapsed / length
  const seek = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setElapsed(Math.round(((e.clientX - r.left) / r.width) * length))
  }
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 10 : e.key === "ArrowLeft" ? -10 : 0
    if (!step) return
    e.preventDefault()
    setElapsed((x) => Math.min(length, Math.max(0, x + step)))
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 rounded-md bg-sunken px-3 py-2">
      <Button
        variant="bordered"
        size="icon-sm"
        className="bg-panel"
        aria-label={playing ? `Pause ${label}` : `Play ${label}`}
        onClick={() => {
          if (!playing && elapsed >= length) setElapsed(0)
          setPlaying((p) => !p)
        }}
      >
        {playing ? <Pause /> : <Play />}
      </Button>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Playback position"
        aria-valuemin={0}
        aria-valuemax={length}
        aria-valuenow={elapsed}
        aria-valuetext={`${fmt(elapsed)} of ${fmt(length)}`}
        onClick={seek}
        onKeyDown={onKey}
        className="cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-brand"
      >
        <svg width={WIDTH} height={24} viewBox={`0 0 ${WIDTH} 24`} aria-hidden className="block max-w-full">
          {waveform.map((h, i) => (
            <rect key={i} x={i * 5} y={(24 - h) / 2} width={2} height={h} rx={1} fill={(i + 1) / waveform.length <= progress ? "var(--accent-brand)" : "var(--ink-4)"} />
          ))}
        </svg>
      </div>
      <span className="num text-[11.5px] text-ink-3">{fmt(elapsed)} / {fmt(length)}</span>
      <span className="flex-1" />
      <button type="button" onClick={() => toast("Call summary", { description: "Liam wants volume pricing for 3 regions and a sandbox before Jan 20." })}>
        <StatusTag label="Summary ready" tone="accent" dot={false} className="h-5 gap-1 text-[11px]">
          <Sparkles className="size-3" strokeWidth={1.7} aria-hidden />Summary ready
        </StatusTag>
      </button>
    </div>
  )
}
