import { useMemo, useState } from 'react'
import { usd, when } from '../lib/format'

// Cumulative captured-USD area chart. Pure SVG, no chart library.
export default function CaptureChart({ swaps }) {
  const [hover, setHover] = useState(null)

  const series = useMemo(() => {
    const sorted = [...swaps]
      .filter((s) => s.time)
      .sort((a, b) => a.timeMs - b.timeMs)
    let cum = 0
    const full = sorted.map((s) => {
      cum += s.capturedUsd || 0
      return { t: s.timeMs, label: s.time, cum }
    })
    // Cap rendered points so a high-volume pool can't bloat the SVG path.
    const MAX = 1500
    if (full.length <= MAX) return full
    const step = Math.ceil(full.length / MAX)
    const sampled = full.filter((_, i) => i % step === 0)
    if (sampled[sampled.length - 1] !== full[full.length - 1]) sampled.push(full[full.length - 1])
    return sampled
  }, [swaps])

  if (series.length < 2) {
    return <div className="chart-empty">Not enough data yet to chart a trend.</div>
  }

  const W = 1000, H = 260, padL = 8, padR = 8, padT = 18, padB = 22
  const xs = series.map((d) => d.t)
  const minX = Math.min(...xs), maxX = Math.max(...xs)
  const maxY = Math.max(...series.map((d) => d.cum)) * 1.08 || 1
  const X = (t) => padL + ((t - minX) / (maxX - minX || 1)) * (W - padL - padR)
  const Y = (v) => H - padB - (v / maxY) * (H - padT - padB)

  const line = series.map((d, i) => `${i ? 'L' : 'M'}${X(d.t).toFixed(1)},${Y(d.cum).toFixed(1)}`).join(' ')
  const area = `${line} L${X(maxX).toFixed(1)},${(H - padB).toFixed(1)} L${X(minX).toFixed(1)},${(H - padB).toFixed(1)} Z`

  const gridYs = [0.25, 0.5, 0.75, 1].map((f) => maxY * f)

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - rect.left) / rect.width) * W
    let best = 0, bestD = Infinity
    series.forEach((d, i) => { const dd = Math.abs(X(d.t) - px); if (dd < bestD) { bestD = dd; best = i } })
    setHover(best)
  }

  const hp = hover != null ? series[hover] : null

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="260"
           onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="capArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#63f2be" stopOpacity="0.30" />
            <stop offset="100%" stopColor="#63f2be" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {gridYs.map((v, i) => (
          <g key={i}>
            <line x1={padL} x2={W - padR} y1={Y(v)} y2={Y(v)} stroke="rgba(255,255,255,.08)" strokeWidth="1" />
            <text x={padL + 2} y={Y(v) - 4} fill="#a0aec0" fontSize="11">{usd(v)}</text>
          </g>
        ))}
        <path d={area} fill="url(#capArea)" />
        <path d={line} fill="none" stroke="#63f2be" strokeWidth="2.2" strokeLinejoin="round" />
        {hp && (
          <g>
            <line x1={X(hp.t)} x2={X(hp.t)} y1={padT} y2={H - padB} stroke="rgba(255,255,255,.16)" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx={X(hp.t)} cy={Y(hp.cum)} r="4" fill="#63f2be" stroke="#383e47" strokeWidth="2" />
          </g>
        )}
      </svg>
      <div style={{ height: 18, fontSize: 12, color: 'var(--muted2)', textAlign: 'center', paddingBottom: 4 }}>
        {hp ? <><b style={{ color: 'var(--pos)' }}>{usd(hp.cum)}</b> cumulative · {when(hp.label)}</>
            : <>Cumulative captured value over time · hover to inspect</>}
      </div>
    </div>
  )
}
