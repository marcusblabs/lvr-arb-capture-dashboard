import { useState } from 'react'
import { usd, token, pct, when, shortAddr } from '../lib/format'
import { EXPLORER_TX } from '../config'

export default function SwapsTable({ swaps }) {
  const [limit, setLimit] = useState(25)
  const shown = swaps.slice(0, limit)

  return (
    <div className="card">
      <div className="ph">Recent arb swaps <span className="right">{swaps.length} total</span></div>
      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Pool</th>
              <th className="num">Captured</th>
              <th className="num">USD</th>
              <th className="num hide-sm">Fee</th>
              <th className="num">Tx</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((s) => (
              <tr key={s.txHash}>
                <td className="muted">{when(s.time)}</td>
                <td>{s.poolLabel}</td>
                <td className="num capture">{token(s.capturedToken, s.tokenSymbol)}</td>
                <td className="num capture">{usd(s.capturedUsd)}</td>
                <td className="num hide-sm">
                  <span className={'tag ' + (s.feePct < 0.003 ? 'reduced' : 'fee')}>{pct(s.feePct)}</span>
                </td>
                <td className="num mono">
                  <a href={EXPLORER_TX(s.txHash)} target="_blank" rel="noreferrer">{shortAddr(s.txHash)}</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {limit < swaps.length && (
        <div style={{ padding: 14, textAlign: 'center', borderTop: '1px solid var(--line)' }}>
          <button className="btn ghost" onClick={() => setLimit((l) => l + 50)}>
            Show more ({swaps.length - limit} remaining)
          </button>
        </div>
      )}
    </div>
  )
}
