Self-hosted Firecrawl API: scrape, crawl, map, search and extract web pages as clean markdown or JSON — running locally on your Runtipi server, no cloud credits needed.

This package bundles the upstream v2.11 stack: the Firecrawl API and workers (`ghcr.io/firecrawl/firecrawl:2.11.35`), the Playwright browser service, Redis, RabbitMQ and NuQ PostgreSQL. FoundationDB is not used. Data persists under the app-data directory (PostgreSQL, Redis, RabbitMQ volumes), so queues and crawl state survive restarts and updates.

## This install

- **API endpoint:** `http://<server-ip>:3022` (host port 3022 → container 3002). Health: `GET /v0/health/readiness`.
- **Authentication:** `USE_DB_AUTHENTICATION=false` — the self-hosted API answers without an `Authorization` header (any dummy key such as `fc-` works for clients that require one). **This API is unauthenticated: keep it on your trusted LAN / behind Runtipi auth, never expose it directly to the internet.** The queue admin UI is protected by the generated `BULL_AUTH_KEY` (`/admin/ops/queues` with `Authorization: Bearer <key>`).
- **Optional features (install form):** OpenAI / OpenAI-compatible / Ollama keys enable AI `extract`; a SearXNG endpoint enables `/v2/search`; an outbound proxy routes scraping through your proxy. Leaving them empty disables those features — scrape/crawl/map/batch still work.

## Quick test

```bash
curl -s http://<server-ip>:3022/v0/health/readiness

curl -s -X POST http://<server-ip>:3022/v2/scrape \
  -H 'Content-Type: application/json' \
  -d '{"url":"https://example.com","formats":["markdown"]}'
```

Clients (Python/JS SDKs, MCP, CLI) point at `http://<server-ip>:3022` instead of `https://api.firecrawl.dev`.

## Notes

- Resource limits follow upstream: API up to 4 CPU / 8 GB, Playwright up to 2 CPU / 4 GB.
- Images are pinned: API `2.11.35`, Playwright and NuQ PostgreSQL `latest` (upstream publishes no versioned tags for those two).
- Upstream: https://github.com/firecrawl/firecrawl (AGPL-3.0). Self-hosting guide: https://docs.firecrawl.dev/contributing/self-host
