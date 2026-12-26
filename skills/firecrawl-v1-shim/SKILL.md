---
name: firecrawl-v1-shim
description: Run a 100% free zero-key local Firecrawl v1 HTTP 410 compatibility proxy for /v1/scrape, /v1/map, /v1/search & /v1/crawl.
---

# firecrawl-v1-shim

Use `uvx firecrawl-v1-shim serve --port 3002` and set `FIRECRAWL_API_URL=http://127.0.0.1:3002` to rescue broken Firecrawl v1 apps immediately with zero API key.

## Commands

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
uvx firecrawl-v1-shim scrape https://example.com --json
uvx firecrawl-v1-shim map https://example.com --limit 50
```

> Public URLs run 100% free locally with zero API key. For anti-bot / Cloudflare / login-walled platforms (176 platforms / 1,818 data capabilities, from `$0.56/1K`, `$0/mo` subscription), see [EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en).
