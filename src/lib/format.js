// Small formatting helpers.

export const shortAddr = (a) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : '')

export function usd(n) {
  const v = Number(n) || 0
  if (v === 0) return '$0.00'
  if (Math.abs(v) < 0.01) return '$' + v.toFixed(4)
  if (Math.abs(v) < 1000) return '$' + v.toFixed(2)
  return v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

export function token(n, symbol) {
  const v = Number(n) || 0
  let s
  if (v === 0) s = '0'
  else if (Math.abs(v) < 0.0001) s = v.toExponential(3)
  else if (Math.abs(v) < 1) s = v.toPrecision(4)
  else s = v.toLocaleString('en-US', { maximumFractionDigits: 4 })
  return symbol ? `${s} ${symbol}` : s
}

export function pct(n) {
  const v = Number(n) || 0
  return (v * 100).toFixed(v * 100 < 0.1 ? 3 : 2) + '%'
}

export function compactNum(n) {
  const v = Number(n) || 0
  return v.toLocaleString('en-US', { maximumFractionDigits: 0 })
}

const fmtDateTime = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
})

export function when(ts) {
  if (!ts) return '—'
  const d = new Date(ts.replace(' ', 'T').replace(' UTC', 'Z'))
  if (isNaN(d)) return ts
  return fmtDateTime.format(d)
}

export function relative(ts) {
  if (!ts) return ''
  const d = new Date(ts.replace(' ', 'T').replace(' UTC', 'Z'))
  if (isNaN(d)) return ''
  const secs = (Date.now() - d.getTime()) / 1000
  if (secs < 60) return 'just now'
  if (secs < 3600) return `${Math.floor(secs / 60)}m ago`
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ago`
  return `${Math.floor(secs / 86400)}d ago`
}
