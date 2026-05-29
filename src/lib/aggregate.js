// Pure data transforms for the dashboard. Kept dependency-free and exported so
// they can be unit-tested against real Dune rows (see scripts/smoke.mjs).

const num = (v) => (v == null ? 0 : Number(v))
const lower = (s) => (s || '').toLowerCase()

export function parseTs(ts) {
  if (!ts) return 0
  const d = new Date(String(ts).replace(' ', 'T').replace(' UTC', 'Z'))
  return isNaN(d) ? 0 : d.getTime()
}

/** Dune result rows -> normalized swap objects, newest first. */
export function normalizeRows(rows) {
  return rows
    .map((r) => ({
      time: r.block_time || null,
      timeMs: parseTs(r.block_time),
      txHash: r.tx_hash,
      pool: lower(r.pool),
      tokenSymbol: r.captured_symbol || 'WETH',
      capturedToken: num(r.captured_amount),
      capturedUsd: num(r.captured_usd),
      feePct: num(r.swap_fee_pct),
    }))
    .filter((s) => s.txHash)
    .sort((a, b) => b.timeMs - a.timeMs)
}

/** Group swaps by pool, sorted by captured USD desc. */
export function buildPools(swaps, labelFor = (addr) => addr) {
  const map = new Map()
  for (const s of swaps) {
    let p = map.get(s.pool)
    if (!p) {
      p = { address: s.pool, label: labelFor(s.pool), swaps: 0, capturedToken: 0,
            capturedUsd: 0, tokenSymbol: s.tokenSymbol, feeTiers: new Set(),
            lastActive: s.time, lastMs: s.timeMs }
      map.set(s.pool, p)
    }
    p.swaps += 1
    p.capturedToken += s.capturedToken
    p.capturedUsd += s.capturedUsd
    p.feeTiers.add(Number(s.feePct.toFixed(6)))
    if (s.timeMs > p.lastMs) { p.lastMs = s.timeMs; p.lastActive = s.time }
  }
  return [...map.values()]
    .map((p) => ({ ...p, feeTiers: [...p.feeTiers].sort((a, b) => a - b) }))
    .sort((a, b) => b.capturedUsd - a.capturedUsd)
}

/** Headline totals across all swaps. */
export function buildTotals(swaps, poolCount) {
  const byToken = new Map()
  let capturedUsd = 0
  for (const s of swaps) {
    capturedUsd += s.capturedUsd
    byToken.set(s.tokenSymbol, (byToken.get(s.tokenSymbol) || 0) + s.capturedToken)
  }
  return {
    capturedUsd,
    swaps: swaps.length,
    pools: poolCount,
    byToken: [...byToken.entries()].map(([symbol, amount]) => ({ symbol, amount })),
  }
}
