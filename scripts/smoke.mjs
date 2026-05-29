// Validates the dashboard's data transforms against real Dune rows.
//   dune query run 7609452 --limit 100000 -o json > rows.json
//   node scripts/smoke.mjs rows.json
import { readFileSync } from 'node:fs'
import { normalizeRows, buildPools, buildTotals } from '../src/lib/aggregate.js'

const path = process.argv[2]
const raw = JSON.parse(readFileSync(path, 'utf8'))
const rows = raw.result?.rows || raw.rows || (Array.isArray(raw) ? raw : [])

const t0 = Date.now()
const swaps = normalizeRows(rows)
const pools = buildPools(swaps, (a) => a)
const totals = buildTotals(swaps, pools.length)
const ms = Date.now() - t0

const distinctTx = new Set(rows.map((r) => r.tx_hash)).size
const usdSum = swaps.reduce((a, s) => a + s.capturedUsd, 0)

console.log(`rows in:           ${rows.length}`)
console.log(`distinct tx:       ${distinctTx}`)
console.log(`normalized swaps:  ${swaps.length}`)
console.log(`pools:             ${pools.length}`)
console.log(`total captured:    $${usdSum.toFixed(2)}  (totals: $${totals.capturedUsd.toFixed(2)})`)
console.log(`transform time:    ${ms}ms`)
console.log(`date range:        ${swaps.at(-1)?.time}  ->  ${swaps[0]?.time}`)
console.log(`\nby token:`)
for (const t of totals.byToken) console.log(`  ${t.symbol}: ${t.amount}`)
console.log(`\ntop pools by capture:`)
for (const p of pools.slice(0, 12)) {
  console.log(`  ${p.address}  swaps=${String(p.swaps).padStart(7)}  $${p.capturedUsd.toFixed(2).padStart(12)}  fees=[${p.feeTiers.map((f) => (f * 100).toFixed(3) + '%').join(',')}]`)
}

// Invariants
const sumPools = pools.reduce((a, p) => a + p.capturedUsd, 0)
console.assert(Math.abs(sumPools - totals.capturedUsd) < 1e-6, 'pool USD sum must equal total')
console.assert(pools.reduce((a, p) => a + p.swaps, 0) === swaps.length, 'pool swap counts must sum to total')
console.assert(distinctTx === swaps.length, `one row per tx expected (distinct ${distinctTx} vs ${swaps.length})`)
console.log('\ninvariants OK')
