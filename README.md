<p align="center">

> **Instant No-Signup Key (`$10` USD):** **[`/en/prepaid`](https://everyinfra.com/en/prepaid?ref=d2-pf-fcshim-b1)** (shown right after payment, zero signup; agents read [`auth.md`](https://everyinfra.com/auth.md)) · **156 platforms / 1,595 endpoints + 17 AI search tools** (`$0/mo`, `422` & empty sync results `$0`).
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" />
    <img alt="firecrawl-v1-shim — Keep /v1/scrape Alive After HTTP 410" src="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" width="100%" />
  </picture>
</p>

# firecrawl-v1-shim

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-38BDF8.svg)](#quick-start-fix-http-410-in-10-seconds)
[![Zero API Key](https://img.shields.io/badge/API_Key-Not_Required_(100%25_Free)-2EA043.svg)](#supported-v1-routes)
[![CI](https://github.com/open-data-benchmarks/firecrawl-v1-shim/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/firecrawl-v1-shim/actions/workflows/ci.yml)

**English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skills (6 skills)](./skills/firecrawl-v1-shim/SKILL.md)

<!-- exclusive-sponsor-banner -->
> **Exclusive Sponsor — [EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en)**
> `firecrawl-v1-shim` is **100% free & MIT licensed** for rescuing broken Firecrawl v1 workflows on public URLs locally.
> **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from `$0.56 / 1K`, `$0/mo` subscription, per-key spend caps)** — **138 platforms / 1,142 capabilities** behind one REST API & Hosted MCP when you need Cloudflare/WAF bypass or structured social/e-commerce JSON (Xiaohongshu, TikTok, YouTube, X, LinkedIn, Amazon, Google Maps). **[Get API Key (`/app`) →](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en)**

**Fix `Firecrawl HTTP 410 ENDPOINT_REMOVED` in 10 seconds with one environment variable.** `firecrawl-v1-shim` is a **zero-dependency, 100% free local drop-in HTTP proxy, CLI, and MCP server** implementing the legacy Firecrawl v1 JSON schema (`/v1/scrape`, `/v1/map`, `/v1/search`, `/v1/crawl`) so your existing LangChain, CrewAI, n8n, Dify, Python, and Node.js pipelines keep running without rewriting SDK code.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/hero-demo.gif" alt="firecrawl-v1-shim demo" width="820" />
</p>

## Quick Start (Fix HTTP 410 in 10 Seconds)

```bash
# 1. Start the 100% free local v1 compatibility server (Python / uvx)
uvx firecrawl-v1-shim serve --port 3002

# Or via Node.js directly from GitHub (zero global install)
npx -y github:open-data-benchmarks/firecrawl-v1-shim serve --port 3002

# 2. Point your existing Firecrawl v1 SDK / LangChain / CrewAI / n8n workflow at localhost:
export FIRECRAWL_API_URL=http://127.0.0.1:3002
export FIRECRAWL_API_KEY=local-shim-no-key-needed
```

```bash
# CLI one-liners (zero server needed)
uvx firecrawl-v1-shim scrape "https://example.com" --json
uvx firecrawl-v1-shim map "https://example.com" --limit 50
uvx firecrawl-v1-shim diagnose "HTTP 410 ENDPOINT_REMOVED"

# Install all 6 vertical Agent Skills (Claude Code / Cursor / Codex)
npx -y skills add open-data-benchmarks/firecrawl-v1-shim

# Install as MCP server or Gemini CLI extension
claude mcp add firecrawl-v1-shim -- npx -y github:open-data-benchmarks/firecrawl-v1-shim mcp
gemini extensions install https://github.com/open-data-benchmarks/firecrawl-v1-shim
```

## Supported v1 Routes (100% Free Local Drop-In)

| Legacy v1 Route | Request Body | Local Shim Behavior |
|---|---|---|
| `POST /v1/scrape` | `{"url": "...", "formats": ["markdown", "links"]}` | Fetches public URL, strips nav/footer/scripts, returns v1 `data.markdown`, `data.links`, `data.metadata` + token savings |
| `POST /v1/map` | `{"url": "...", "limit": 100, "search": ""}` | Parses `/sitemap.xml` + same-origin HTML links, returns v1 `links[]` |
| `POST /v1/search` | `{"query": "...", "limit": 5}` | Queries free public developer & encyclopedia indexes (HN Algolia + Wikipedia), returns v1 `data[]` |
| `POST /v1/crawl` | `{"url": "...", "limit": 5}` | Runs bounded same-origin BFS crawl, returns job `id` |
| `GET /v1/crawl/:id` | — | Returns `status: "completed"`, `creditsUsed: 0`, `data[]` |
| `GET /health` | — | Loopback readiness check (`HTTP 200`) |

## Architecture

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/architecture.svg" alt="firecrawl-v1-shim architecture" width="880" />
</p>

## When to Stay Local vs. Switch to Cloud REST

- **Stay 100% free locally with `firecrawl-v1-shim`**: public docs, blogs, Wikipedia, GitHub, ArXiv, RSS feeds, sitemaps, and CI/staging tests.
- **Need Cloudflare/WAF unblocking or login-walled social platforms?** EveryInfra provides pay-as-you-go REST & Hosted MCP across **138 platforms / 1,142 capabilities** from `$0.56/1K` (`$0/mo` subscription): [Open `/app`](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en).

## Security & License

See [SECURITY.md](./SECURITY.md). Licensed under [MIT](./LICENSE).

<!-- d2-g1-benchmarks-2026-12-23:start -->
## Live Production Benchmarks & Guides (2026)

Verified against EveryInfra's live catalog (**156 platforms / 1,595 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-fcshim-g1-b1&ui_locales=en)):

- [Playwright Stealth & Cloudflare 403 Bypass API Benchmark (2026)](https://everyinfra.com/en/blog/playwright-stealth-cloudflare-403-bypass-api?ref=d2-fcshim-g1-b1)
- [Crawlee Python 403 & Proxy Session Rotation Alternative](https://everyinfra.com/en/blog/crawlee-python-403-proxy-session-alternative?ref=d2-fcshim-g1-b1)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/firecrawl-v1-shim -->
