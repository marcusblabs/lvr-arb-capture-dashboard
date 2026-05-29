import { usd, compactNum, token } from '../lib/format'

export default function StatCards({ totals }) {
  const { capturedUsd, swaps, pools, byToken } = totals
  const tokenLine = byToken.length
    ? byToken.map((t) => token(t.amount, t.symbol)).join('  ·  ')
    : '—'
  const avg = swaps ? capturedUsd / swaps : 0

  return (
    <div className="stats">
      <div className="stat hero">
        <div className="k">Total LVR captured</div>
        <div className="v">{usd(capturedUsd)}</div>
        <div className="vsub">{tokenLine}</div>
      </div>
      <div className="stat">
        <div className="k">Arb swaps</div>
        <div className="v">{compactNum(swaps)}</div>
        <div className="vsub">across all tracked pools</div>
      </div>
      <div className="stat">
        <div className="k">Pools captured from</div>
        <div className="v">{compactNum(pools)}</div>
        <div className="vsub">with fee-reduction permission</div>
      </div>
      <div className="stat">
        <div className="k">Avg per swap</div>
        <div className="v">{usd(avg)}</div>
        <div className="vsub">mean captured value</div>
      </div>
    </div>
  )
}
