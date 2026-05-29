// Static configuration for the LVR capture dashboard.
//
// The dashboard is driven by a single saved Dune query that returns one row
// per arbitrage transaction. The query is scoped to (bot EOA) AND (an allowlist
// of pools the bot holds fee-reduction permission on — the LVR mandate). To add
// a pool as ZeKraken is granted permission, append it to the `pool IN (...)`
// allowlist in the Dune query (#7609452). The bot does general arbitrage on many
// other pools too; those are intentionally excluded here.

function normalizeQueryId(value) {
  if (!value) return ''
  const raw = String(value).trim()
  const urlMatch = raw.match(/\/queries\/(\d+)(?:\/|$)/i)
  return urlMatch ? urlMatch[1] : raw
}

// Saved Dune query — https://dune.com/queries/7609452
export const DUNE_QUERY_ID = normalizeQueryId(import.meta.env.VITE_DUNE_QUERY_ID) || '7609452'

// The arb bot operated by ZeKraken (Base). Shown in the header; the Dune query
// is filtered to this address on-chain.
export const BOT_ADDRESS = '0xb48a7952524c8dfc5b54695edb555507884f10b5'

export const CHAIN = 'base'

// Block explorer + Balancer UI deep links.
export const EXPLORER_TX = (h) => `https://basescan.org/tx/${h}`
export const EXPLORER_ADDR = (a) => `https://basescan.org/address/${a}`
export const BALANCER_POOL_URL = (a) => `https://balancer.fi/pools/base/v3/${a}`

// Balancer v3 GraphQL — used only to resolve human-readable pool names.
export const BALANCER_API_URL = 'https://api-v3.balancer.fi/graphql'
