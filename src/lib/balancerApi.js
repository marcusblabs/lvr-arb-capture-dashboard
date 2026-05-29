/**
 * Resolve human-readable pool names from the Balancer v3 GraphQL API.
 * Best-effort + cached; the dashboard degrades to a truncated address if a
 * pool isn't found.
 */

import { BALANCER_API_URL } from '../config'

const cache = new Map() // lowercase pool address -> { name, symbol, tokens: [sym] }

const lower = (s) => (typeof s === 'string' ? s.toLowerCase() : s)

const QUERY = `
  query Pools($addrs: [String!]!) {
    poolGetPools(where: { chainIn: [BASE], idIn: $addrs }, first: 1000) {
      address
      name
      symbol
      poolTokens { symbol }
    }
  }
`

/**
 * Given an array of pool addresses, returns a Map(lowerAddr -> meta).
 * Never throws — on failure it returns an empty map and callers fall back.
 */
export async function resolvePoolNames(addresses, { signal } = {}) {
  const want = [...new Set(addresses.map(lower))].filter((a) => a && !cache.has(a))
  if (want.length) {
    try {
      const res = await fetch(BALANCER_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: QUERY, variables: { addrs: want } }),
        signal,
      })
      if (res.ok) {
        const json = await res.json()
        for (const p of json?.data?.poolGetPools ?? []) {
          cache.set(lower(p.address), {
            name: p.name,
            symbol: p.symbol,
            tokens: (p.poolTokens ?? []).map((t) => t.symbol).filter(Boolean),
          })
        }
      }
    } catch {
      /* offline / API down — fall back to addresses */
    }
    // Mark any still-missing addresses as resolved-to-null so we don't refetch.
    for (const a of want) if (!cache.has(a)) cache.set(a, null)
  }

  const out = new Map()
  for (const a of addresses.map(lower)) out.set(a, cache.get(a) || null)
  return out
}

/** A short display label for a pool, given its meta (or null) and address. */
export function poolLabel(meta, address) {
  if (meta?.tokens?.length) return meta.tokens.join(' / ')
  if (meta?.symbol) return meta.symbol
  if (meta?.name) return meta.name
  return `${address.slice(0, 6)}…${address.slice(-4)}`
}
