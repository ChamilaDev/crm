type SparklineProps = {
  values: number[]
  /** CSS colour token for the stroke. */
  color?: string
  width?: number
  height?: number
  /** Value range mapped to the full height. Defaults to 0…max(values). Company health uses [0, 10]. */
  domain?: [number, number]
  /** Accessible description. Without it the sparkline is decorative. */
  label?: string
  className?: string
}

const PAD = 2

/** Small SVG polyline trend (72×22 by default, 1.6 stroke, round joins). */
export function Sparkline({ values, color = "var(--accent-brand)", width = 72, height = 22, domain, label, className }: SparklineProps) {
  if (values.length === 0) return null
  const [lo, hi] = domain ?? [0, Math.max(...values)]
  const span = hi - lo || 1
  const step = values.length > 1 ? (width - PAD * 2) / (values.length - 1) : 0
  const points = values
    .map((v, i) => {
      const x = PAD + i * step
      const y = height - PAD - ((Math.max(lo, Math.min(hi, v)) - lo) / span) * (height - PAD * 2)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(" ")

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
    >
      <polyline points={points} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
