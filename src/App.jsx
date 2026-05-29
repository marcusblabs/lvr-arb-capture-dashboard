import { useCallback, useEffect, useMemo, useState } from 'react'
import { DUNE_QUERY_ID, BOT_ADDRESS, EXPLORER_ADDR } from './config'
import { getDuneApiKey } from './lib/duneApiKey'
import { getLatestResults, executeAndPoll } from './lib/dune'
import { resolvePoolNames, poolLabel } from './lib/balancerApi'
import { normalizeRows, buildPools, buildTotals } from './lib/aggregate'
import { shortAddr, when, relative } from './lib/format'
import ApiKeyPanel from './components/ApiKeyPanel'
import StatCards from './components/StatCards'
import CaptureChart from './components/CaptureChart'
import PoolBreakdown from './components/PoolBreakdown'
import SwapsTable from './components/SwapsTable'

export default function App() {
  const [hasKey, setHasKey] = useState(() => !!getDuneApiKey())
  const [status, setStatus] = useState('idle') // idle | loading | executing | polling | ready | error
  const [error, setError] = useState('')
  const [swaps, setSwaps] = useState([])
  const [executedAt, setExecutedAt] = useState(null)
  const [names, setNames] = useState(new Map())

  const load = useCallback(async (fresh = false) => {
    if (!getDuneApiKey()) return
    setError('')
    setStatus(fresh ? 'executing' : 'loading')
    try {
      const res = fresh
        ? await executeAndPoll(DUNE_QUERY_ID, (s) => setStatus(s))
        : await getLatestResults(DUNE_QUERY_ID)
      // If nothing cached yet, run it fresh once.
      if (!fresh && res.isEmpty) return load(true)
      const normalized = normalizeRows(res.rows)
      setSwaps(normalized)
      setExecutedAt(res.executedAt)
      setStatus('ready')
      // Resolve pretty pool names (best-effort).
      const addrs = [...new Set(normalized.map((s) => s.pool))]
      resolvePoolNames(addrs).then(setNames).catch(() => {})
    } catch (e) {
      if (e.code === 'NO_KEY') { setHasKey(false); return }
      setError(e.message || String(e))
      setStatus('error')
    }
  }, [])

  // Dev-only design QA: `#demo` loads bundled public sample rows (no key, no
  // network). Compiled out of production builds (import.meta.env.DEV is false).
  useEffect(() => {
    const demo = import.meta.env.DEV && typeof location !== 'undefined' && location.hash === '#demo'
    if (demo) {
      import('./lib/sampleRows.js').then(({ SAMPLE_ROWS }) => {
        const normalized = normalizeRows(SAMPLE_ROWS)
        setSwaps(normalized)
        setStatus('ready')
        resolvePoolNames([...new Set(normalized.map((s) => s.pool))]).then(setNames).catch(() => {})
      })
      return
    }
    if (hasKey) load(false)
  }, [hasKey, load])

  // Attach resolved labels.
  const labeledSwaps = useMemo(
    () => swaps.map((s) => ({ ...s, poolLabel: poolLabel(names.get(s.pool), s.pool) })),
    [swaps, names]
  )

  const pools = useMemo(
    () => buildPools(swaps, (addr) => poolLabel(names.get(addr), addr)),
    [swaps, names]
  )
  const totals = useMemo(() => buildTotals(swaps, pools.length), [swaps, pools])

  const exportCsv = () => {
    const head = ['time', 'pool', 'pool_label', 'captured_token', 'token', 'captured_usd', 'fee_pct', 'tx_hash']
    const lines = labeledSwaps.map((s) => [
      s.time, s.pool, s.poolLabel, s.capturedToken, s.tokenSymbol, s.capturedUsd, s.feePct, s.txHash,
    ].join(','))
    const blob = new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'lvr-capture.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const busy = status === 'loading' || status === 'executing' || status === 'polling'
  const statusText = { loading: 'Loading cached results…', executing: 'Running query…', polling: 'Waiting for Dune…' }[status]

  return (
    <div className="wrap fadein">
      <header>
        <div className="title">
          <h1>LVR Capture · <span>Balancer Arb Bot</span></h1>
          <p>
            Arbitrage value the fee-reduction bot{' '}
            <a href={EXPLORER_ADDR(BOT_ADDRESS)} target="_blank" rel="noreferrer">{shortAddr(BOT_ADDRESS)}</a>
            {' '}captures on Base, attributed per Balancer v3 pool — recycled to LPs as incentives.
          </p>
        </div>
        <div className="toolbar">
          {!!swaps.length && (
            <span className="pill"><span className="dot" /> {executedAt ? relative(executedAt) : 'live'}</span>
          )}
          {hasKey && <button className="btn ghost" onClick={exportCsv} disabled={!swaps.length}>Export CSV</button>}
          {hasKey && (
            <button className="btn" onClick={() => load(true)} disabled={busy}>
              {busy ? <><span className="spinner" /> {statusText}</> : 'Refresh data'}
            </button>
          )}
        </div>
      </header>

      <ApiKeyPanel onSaved={() => setHasKey(true)} />

      {error && <div className="banner">⚠ {error}</div>}

      {hasKey && status === 'ready' && !swaps.length && (
        <div className="card pad state"><div className="big">No captures found yet</div>
          The query returned no rows. The bot may not have completed an arb on a tracked pool yet.</div>
      )}

      {hasKey && busy && !swaps.length && (
        <div className="card pad state" style={{ marginTop: 22 }}><span className="spinner" /> {statusText}</div>
      )}

      {!!swaps.length && (
        <>
          <StatCards totals={totals} lastActive={pools[0]?.lastActive || labeledSwaps[0]?.time} />

          <div className="section card pad">
            <div className="ph flush">Cumulative capture
              <span className="right">{executedAt ? `as of ${when(executedAt)}` : ''}</span>
            </div>
            <CaptureChart swaps={labeledSwaps} />
          </div>

          <div className="section">
            <PoolBreakdown pools={pools} totalUsd={totals.capturedUsd} />
          </div>

          <div className="section">
            <SwapsTable swaps={labeledSwaps} />
          </div>
        </>
      )}

      <footer>
        <div>
          Capture = net token inflow to the bot's executor per atomic arb · USD valued at trade time ·{' '}
          <a href={`https://dune.com/queries/${DUNE_QUERY_ID}`} target="_blank" rel="noreferrer">Dune query #{DUNE_QUERY_ID}</a>
        </div>
        <div>Reduced-fee swaps shown in <span className="pos">green</span></div>
      </footer>
    </div>
  )
}
