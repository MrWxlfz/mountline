type SensorTraceProps = {
  samples: number[]
  axis: string
  progress: number
  active: boolean
}

export function SensorTrace({ samples, axis, progress, active }: SensorTraceProps) {
  const width = 320
  const height = 120
  const drawn = progress > 0 && progress < 1
    ? Math.max(2, Math.round(samples.length * progress))
    : samples.length
  const points = samples.slice(0, drawn).map((value, index) => {
    const x = (index / (samples.length - 1)) * width
    const y = height - value * (height - 16) - 8
    return `${x},${y}`
  })

  return (
    <div className="trace" aria-live="polite">
      <div className="trace__meta">
        <span>Simulated sample data</span>
        <span>{axis}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${axis}. Simulated demonstration trace, not a live sensor reading.`}>
        <polyline
          fill="none"
          stroke={active ? "#c4a574" : "#8a8478"}
          strokeWidth="2"
          points={points.join(" ")}
        />
      </svg>
    </div>
  )
}
