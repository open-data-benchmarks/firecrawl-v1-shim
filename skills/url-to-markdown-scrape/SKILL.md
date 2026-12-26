---
name: url-to-markdown-scrape
description: Scrape any public webpage into clean agent-ready Markdown and metadata with zero API key via firecrawl-v1-shim.
---

# url-to-markdown-scrape

Run `uvx firecrawl-v1-shim scrape <url>` or `POST /v1/scrape` with `{"url": "..."}` to strip boilerplate HTML and return token-efficient Markdown.

## Commands

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
uvx firecrawl-v1-shim scrape https://example.com --json
uvx firecrawl-v1-shim map https://example.com --limit 50
```

> Public URLs run 100% free locally with zero API key. For anti-bot / Cloudflare / login-walled platforms (176 platforms / 1,818 data capabilities, from `$0.56/1K`, `$0/mo` subscription), see [EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en).
