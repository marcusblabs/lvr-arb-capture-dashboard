# LVR Capture · Balancer Arb Bot Dashboard

Tracks the **LVR / arbitrage value captured** by ZeKraken's fee-reduction arb
bot on Base, **broken down per Balancer v3 pool**. Single-page app, no backend,
deployed on GitHub Pages.

The bot ([`0xb48a…f10b5`](https://basescan.org/address/0xb48a7952524c8dfc5b54695edb555507884f10b5))
holds permission to reduce the swap fee on selected Balancer v3 pools. It runs
atomic arbitrage (flash-loan → swap through the pool at a reduced fee → close on
another venue → repay) and keeps the spread. That spread is the LVR captured,
and is later recycled to the pools as incentives.

## What "captured" means

For each arb transaction, capture = the **net token inflow to the bot's executor
contract** within that atomic transaction (the arb profit). Valued in USD at the
trade-time price. Validated to the wei against a known reference transaction.

## Data

All data comes from one public Dune query —
[#7609452](https://dune.com/queries/7609452) — which reads decoded Balancer v3
swap events (`balancer_v3_base.vault_evt_swap`) and ERC-20 transfers
(`erc20_base.evt_transfer`).

### Scope: the fee-reduction mandate, not general arbitrage

The bot is also a general-purpose arbitrage searcher active across ~200 Base
pools. This dashboard deliberately tracks **only the pools where the bot holds
fee-reduction permission** (the LVR mandate whose capture is recycled to LPs).
The query is therefore scoped by two allowlists:

```sql
where evt_tx_from in ( 0xb48a…f10b5 )            -- bot address(es)
  and pool         in ( 0xbd2bade…6d81 )         -- permission pools
```

**To add a pool** when ZeKraken is granted permission, append it to the
`pool IN (...)` list in the query. To track another bot, append to `evt_tx_from`.
No frontend change is needed — the UI renders whatever pools the query returns.

### Bring your own Dune key

The deployed bundle ships **no API key**. Each visitor pastes their own Dune key
(free tier works — [dune.com/settings/api](https://dune.com/settings/api)) into
the in-app panel; it's stored only in `localStorage` and sent only to dune.com.
On load the app fetches the query's last cached results (cheap); **Refresh data**
runs the query fresh.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # -> dist/
```

`VITE_DUNE_QUERY_ID` (optional) overrides the baked-in query ID; in CI it's a
repo secret. See `.env.example`.

## Deploy

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and
publishes to GitHub Pages. Set the repo **Pages → Source → GitHub Actions**, and
add the `VITE_DUNE_QUERY_ID` repo secret (defaults to `7609452` if unset).
