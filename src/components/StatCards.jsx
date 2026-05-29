import { usd, compactNum, token, relative } from '../lib/format'

export default function StatCards({ totals, lastActive }) {
  const { capturedUsd, swaps, pools, byToken } = totals
  const tokenLine = byToken.length
    ? byToken.map((t) => token(t.amount, t.symbol)).join('  ·  ')
    : '—'
  const avg = swaps ? capturedUsd / swaps : 0

  return (
    <div className="hero">
      <div className="heromain">
        <div className="k">Total LVR captured</div>
        <div className="bigmult">{usd(capturedUsd)}</div>
        <div className="sub"><b>{tokenLine}</b> · routed back to LPs as incentives</div>
      </div>
      <div className="statgrid">
        <div className="stat">
          <div className="k">Arb swaps</div>
          <div className="v">{compactNum(swaps)}</div>
          <div className="vsub">on permission pools</div>
        </div>
        <div className="stat">
          <div className="k">Pools captured from</div>
          <div className="v">{compactNum(pools)}</div>
          <div className="vsub">with fee-reduction</div>
        </div>
        <div className="stat">
          <div className="k">Avg per swap</div>
          <div className="v">{usd(avg)}</div>
          <div className="vsub">mean capture</div>
        </div>
        <div className="stat">
          <div className="k">Latest capture</div>
          <div className="v">{lastActive ? relative(lastActive) : '—'}</div>
          <div className="vsub">most recent arb</div>
        </div>
      </div>
    </div>
  )
}
