import { usd, token, pct, compactNum, relative } from '../lib/format'
import { BALANCER_POOL_URL } from '../config'

const DOT_COLORS = ['#7b61ff', '#28d9b0', '#4c8bf5', '#ff9f57', '#f76eb0', '#9d7bff', '#5ad1ff', '#ffd166']

export default function PoolBreakdown({ pools, totalUsd }) {
  return (
    <div className="card">
      <table>
        <thead>
          <tr>
            <th>Pool</th>
            <th className="hide-sm">Fee</th>
            <th className="num">Swaps</th>
            <th className="num">Captured</th>
            <th className="num">Captured (USD)</th>
            <th className="num hide-sm">Share</th>
            <th className="num hide-sm">Last active</th>
          </tr>
        </thead>
        <tbody>
          {pools.map((p, i) => (
            <tr key={p.address}>
              <td>
                <div className="pool-cell">
                  <span className="pool-dot" style={{ background: DOT_COLORS[i % DOT_COLORS.length] }} />
                  <div>
                    <a href={BALANCER_POOL_URL(p.address)} target="_blank" rel="noreferrer">{p.label}</a>
                    <div className="muted mono" style={{ fontSize: 11 }}>{p.address.slice(0, 10)}…{p.address.slice(-6)}</div>
                  </div>
                </div>
              </td>
              <td className="hide-sm">
                {p.feeTiers.map((f) => (
                  <span key={f} className={'pill ' + (f < 0.003 ? 'reduced' : 'fee')} style={{ marginRight: 4 }}>{pct(f)}</span>
                ))}
              </td>
              <td className="num">{compactNum(p.swaps)}</td>
              <td className="num capture">{token(p.capturedToken, p.tokenSymbol)}</td>
              <td className="num capture">{usd(p.capturedUsd)}</td>
              <td className="num hide-sm muted">{totalUsd ? pct(p.capturedUsd / totalUsd) : '—'}</td>
              <td className="num hide-sm muted">{relative(p.lastActive)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
