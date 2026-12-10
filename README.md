# Chainscope: onchain trading dashboard for perps, trenches and arbitrage

Chainscope is a TypeScript dashboard, PWA and Tauri desktop app that reads chain RPCs and keyless public APIs directly and shows perps positioning, new launches, cross-venue arbitrage and a ranked overview of every chain on one screen.

<!-- three.ws:badges -->
[![GitHub stars](https://img.shields.io/github/stars/nirholas/chainscope?style=flat&logo=github)](https://github.com/nirholas/chainscope/stargazers) [![Last commit](https://img.shields.io/github/last-commit/nirholas/chainscope?style=flat)](https://github.com/nirholas/chainscope/commits) [![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat)](https://github.com/nirholas/chainscope/pulls) [![AI agent friendly](https://img.shields.io/badge/AI%20agents-AGENTS.md%20%2B%20llms.txt-6d5dfc?style=flat)](https://github.com/nirholas/chainscope/blob/HEAD/AGENTS.md)
<!-- /three.ws:badges -->

**Live:** <https://chainscope-8m2.pages.dev>

```bash
npm install
npm run dev        # Vite dev server on http://localhost:3000, works with zero configuration
npm run dev:api    # in a second terminal: local handlers for /api/*, on :46123
```

It renders a dense command center with 79 panels in the default variant (32 in the `tech` variant), a 3D globe, and a resilient fetch layer that fails over instead of going blank. The source is proprietary, see [License](#license).

> **Status:** actively being refocused. Chainscope is a rebrand and redirection of a general DeFi intelligence dashboard toward onchain trading specifically. Robinhood Chain support is the first chain built out under the new direction; the broader all-chains overview is in progress. See [ROADMAP.md](ROADMAP.md).

## What it covers

**Perps.** Funding rates, open interest, long/short ratios and liquidation flow across venues, so positioning is visible before it unwinds.

**Trenches.** New launches and early token flow: DEX trending, trending tokens, whale movement and wallet tracking.

**Arbitrage.** Cross-venue price divergence, cross-chain fee comparison, gas across chains and bridge flow, which is where the executable spreads actually live.

**Chains.** A [ranked overview of every chain](docs/chains-overview.md) by 24h DEX volume, TVL and turnover (volume/TVL), which separates chains that trade from chains that merely custody. Plus per-chain TVL, activity, gas and health. [Robinhood Chain](docs/robinhood-chain.md) (chain 4663) is wired directly to its JSON-RPC with a three-endpoint failover chain: block height, block time, gas, USDG supply and Uniswap v2 pair count, all read live with no API key.

**Context.** Protocol revenue and health scores, token unlocks, stablecoin health, ETF flows, exploit alerts and a structured exploit ledger, MEV monitoring, governance, plus 30+ RSS lanes with topic extraction.

## Quick start

```bash
npm install
npm run dev        # Vite dev server on :3000
```

The dashboard works with zero configuration.

Most panels are served by handlers in `api/`, which Vite cannot execute itself. Run them alongside the dev server in a second terminal:

```bash
npm run dev:api    # local handler server on :46123, proxied from /api
```

Without it, `/api/*` returns 404 and the panels that depend on it show their error state rather than data.

Optional API keys in `.env` unlock more lanes (see `.env.example`): `GROQ_API_KEY` (AI summaries), `FINNHUB_API_KEY` (equities), `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (shared cache).

## Commands

```bash
npm run dev              # Dev server (full variant)
npm run dev:api          # Local API handler server (run alongside dev)
npm run dev:tech         # Dev server (tech/AI variant)
npm run typecheck        # tsc --noEmit
npm run build            # Production build
npm run test:e2e         # Playwright E2E tests
npm run test:sidecar     # API/sidecar unit tests
npm run test:data        # Data + config unit tests
npm run check:live-channels  # Verify the Live News YouTube handles still resolve
npm run build:pages      # Build the Cloudflare Pages Function + site
npm run preview:pages    # Serve the Pages build locally in workerd
```

## Architecture

- Vite 6 + vanilla TypeScript, no framework. Components are TS classes that build DOM directly.
- `src/App.ts` orchestrates everything; `src/components/` holds the panels; `src/services/` fetches data; `src/config/panels.ts` is the panel registry.
- `api/` holds ~100 serverless-style routes (plain JS, edge-runtime shape) that proxy, cache and normalize upstream sources.
- deck.gl 9 + MapLibre GL for the 3D globe, d3 for charts, Tauri v2 for desktop.
- Two build variants: `full` (markets) and `tech` (AI/startups).

**Resilient by design.** Every route has keyless fallback lanes and Upstash Redis caching plus an in-memory stale fallback, so a panel degrades to cached or stale data rather than emptying. Venues that refuse datacenter egress IPs fail over automatically.

### Adding a panel

1. Write the route in `api/<name>.js` following the shape of `api/robinhood-chain.js` (CORS, rate limit, cache, stale fallback).
2. Write `src/components/<Name>Panel.ts` extending `Panel`.
3. Export it from `src/components/index.ts`, register it in `src/config/panels.ts`, and add a lazy factory in `src/App.ts`.

## Configuration

| Variable | Purpose |
| --- | --- |
| `CHAINSCOPE_ALLOWED_ORIGINS` | Comma-separated origins allowed to call the API. An entry beginning with `.` also matches subdomains. Local development, Tauri shells and preview hosts are always allowed. |
| `VITE_TRUSTED_PARENT_ORIGINS` | Comma-separated origins allowed to drive the embedded view over `postMessage`. |
| `LOCAL_API_PORT` | Port for `npm run dev:api` (default `46123`). |

## Desktop

```bash
npm run desktop:dev                  # Tauri dev shell
npm run desktop:package:macos:full   # packaged build (see scripts/desktop-package.mjs)
```

Secrets entered in the desktop Settings window are stored in the OS keychain under the `chainscope` service.

## Deployment

**Cloudflare Pages** is the primary target. The Vite build ships as static assets and the ~100 handlers in `api/` run as a single Pages Function:

```bash
npm run preview:pages   # run the real Function locally in workerd, no credentials needed
npm run deploy:pages    # build and upload
```

Runbook: [docs/deploy-cloudflare.md](docs/deploy-cloudflare.md).

**Docker / Cloud Run** is also supported: one container serves the static build and the API routes through an in-process sidecar. Runbook: [docs/deploy-cloud-run.md](docs/deploy-cloud-run.md).

`GET /api/health` reports service status and upstream lane reachability on either target.

## FAQ

### What is Chainscope?
A dashboard for onchain trading. It covers perps (funding rates, open interest, long/short ratios, liquidation flow), trenches (new launches, DEX trending, whale movement), arbitrage (cross-venue divergence, gas, bridge flow) and a ranked overview of every chain.

### Do I need API keys?
No. The dashboard works with zero configuration and reads public endpoints. Optional keys in `.env` unlock more lanes: `GROQ_API_KEY` for AI summaries, `FINNHUB_API_KEY` for equities and the `UPSTASH_REDIS_REST_*` pair for a shared cache. See `.env.example`.

### Which chains does it cover?
[A ranked overview of every chain](docs/chains-overview.md) by 24h DEX volume, TVL and turnover, plus per-chain TVL, activity, gas and health. Robinhood Chain (chain 4663) is read directly from its JSON-RPC with a three-endpoint failover. See [docs/robinhood-chain.md](docs/robinhood-chain.md).

### Why do some panels show an error locally?
Most panels use handlers in `api/`, which Vite cannot run. Start `npm run dev:api` next to `npm run dev`. Without it `/api/*` returns 404 and those panels show their error state.

### Where does the data come from?
Chain RPCs and keyless public APIs, proxied, cached and normalized by about 100 routes in `api/`. Every route has keyless fallback lanes and an in-memory stale fallback, so a panel shows cached data rather than going blank.

### How is it deployed?
Cloudflare Pages is the primary target: the Vite build is static and the `api/` handlers run as one Pages Function (`npm run deploy:pages`). Docker and Cloud Run are also supported. See [Deployment](#deployment).

### Can I run it as a desktop app?
Yes, as a Tauri v2 app: `npm run desktop:dev`. Secrets entered in its Settings window are stored in the OS keychain under the `chainscope` service.

### Is it open source?
No. The source is public to read, but it is proprietary and no permission to use, copy, modify or distribute it is granted without written consent. See [License](#license).

### Can I use the data from Claude Code?
The repo ships a Claude Code plugin (`plugins/chainscope`) with an `onchain-market-data` skill that reads the dashboard's JSON API.

## Acknowledgements

Chainscope descends from a DeFi intelligence dashboard that itself began as a fork of [worldmonitor](https://github.com/koala73/worldmonitor) by Elie Habib, and has been rebuilt around onchain trading.

Those portions were obtained while worldmonitor was MIT-licensed (its MIT LICENSE was added 2026-02-13; this codebase was separated 2026-02-16) and the MIT grant continues to apply to them. Its full notice is reproduced in [LICENSE](LICENSE), as MIT requires.

**worldmonitor has since relicensed to AGPL-3.0** (2026-02-19). Anything taken from it on or after that date is AGPL-3.0, not MIT, and is not covered by that notice. Check before pulling anything further from upstream.

## License

Proprietary. Copyright (c) 2025-2026 nich. All rights reserved: see [LICENSE](LICENSE). No permission is granted to use, copy, modify, or distribute this software without prior written consent.

## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nirholas/chainscope&type=Date)](https://www.star-history.com/#nirholas/chainscope&Date)

<!-- three.ws:growth -->
## Support the project

If chainscope saves you time, **[star it on GitHub](https://github.com/nirholas/chainscope)**. Stars are how other developers and AI agents find the repositories worth trusting, and they cost you one click.

Know someone who would use it? [Post on X](https://twitter.com/intent/tweet?text=chainscope%3A%20Open%20dashboard%20for%20onchain%20trading%3A%20perps%2C%20trenches%2C%20arbitrage%20and%20a%20live%20overview%20of%20every%20chain&url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fchainscope) · [Share on Bluesky](https://bsky.app/intent/compose?text=chainscope%3A%20Open%20dashboard%20for%20onchain%20trading%3A%20perps%2C%20trenches%2C%20arbitrage%20and%20a%20live%20overview%20of%20every%20chain%20https%3A%2F%2Fgithub.com%2Fnirholas%2Fchainscope) · [Share on LinkedIn](https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fchainscope) · [Submit to Hacker News](https://news.ycombinator.com/submitlink?u=https%3A%2F%2Fgithub.com%2Fnirholas%2Fchainscope&t=chainscope%3A%20Open%20dashboard%20for%20onchain%20trading%3A%20perps%2C%20trenches%2C%20arbitrage%20and%20a%20live%20overview%20of%20every%20chain) · [Share on Reddit](https://www.reddit.com/submit?url=https%3A%2F%2Fgithub.com%2Fnirholas%2Fchainscope&title=chainscope%3A%20Open%20dashboard%20for%20onchain%20trading%3A%20perps%2C%20trenches%2C%20arbitrage%20and%20a%20live%20overview%20of%20every%20chain)

## Built for AI agents too

Coding agents and LLM tooling can read this repo directly: [AGENTS.md](./AGENTS.md), [llms.txt](./llms.txt), [llms-full.txt](./llms-full.txt). Point an agent at `https://github.com/nirholas/chainscope` and it has the context it needs.

## More from the same author

- [All repositories by nirholas](https://github.com/nirholas/nirholas#readme): the full catalog, grouped by topic
- [three.ws](https://three.ws): the platform for 3D AI agents with Solana wallets, a skill marketplace and x402 payments
- Questions or ideas: [open an issue](https://github.com/nirholas/chainscope/issues) or [start a discussion](https://github.com/nirholas/chainscope/discussions)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=nirholas/chainscope)](https://github.com/nirholas/chainscope/graphs/contributors)

<!-- /three.ws:growth -->
