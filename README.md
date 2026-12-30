# Nicornru Runtipi App Store

Personal app store for [Runtipi](https://runtipi.io) by Nicornru.

## Add to Runtipi

1. Open Runtipi → Settings → App Stores → Add App Store.
2. URL: `https://github.com/Nicornru/runtipi-store`
3. Name: `nicornru` (slug length 16 max)

Requires Runtipi v4.0.0 or newer (developed against 4.13.0).

## Apps

| App | Description |
|---|---|
| soulbeet | All-in-one self-hosted music studio for Navidrome: search, download, tag, discover, endless mixes and built-in Sonic audio analysis (Full image). |
| firecrawl | Self-hosted Firecrawl API (scrape/crawl/map/search/extract to markdown/JSON): API + Playwright + Redis + RabbitMQ + NuQ PostgreSQL on port 3022. Unauthenticated by default — LAN only. |

## Updating apps

Bump `updated_at` (and `version` / `tipi_version` when the app or image changes) in `apps/<id>/config.json`, update the image tag in `apps/<id>/docker-compose.yml`, merge to `main`. Runtipi pulls the store and offers the update; app data in `app-data/` is preserved across updates.

For Firecrawl version bumps, also update the pinned `ghcr.io/firecrawl/firecrawl` tag in `apps/firecrawl/docker-compose.yml` (Playwright/NuQ publish no versioned tags upstream and stay on `latest`).
