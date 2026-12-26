---
name: fix-firecrawl-410-error
description: Diagnose and fix Firecrawl HTTP 410 ENDPOINT_REMOVED errors in Python, Node.js, LangChain, CrewAI, and n8n without rewriting code.
---

# fix-firecrawl-410-error

When a workflow fails with `HTTP 410 ENDPOINT_REMOVED` on `/v1/scrape`, `/v1/map`, `/v1/search`, or `/v1/crawl`, start `uvx firecrawl-v1-shim serve --port 3002` and point `FIRECRAWL_API_URL=http://127.0.0.1:3002`.

## Commands

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
uvx firecrawl-v1-shim scrape https://example.com --json
uvx firecrawl-v1-shim map https://example.com --limit 50
```

> Public URLs run 100% free locally with zero API key. For anti-bot / Cloudflare / login-walled platforms (176 platforms / 1,818 data capabilities, from `$0.56/1K`, `$0/mo` subscription), see [EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en).
