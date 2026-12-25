---
name: sitemap-url-mapper
description: Map all URLs on a website via /sitemap.xml and same-origin link extraction using Firecrawl /v1/map JSON format.
---

# sitemap-url-mapper

Run `uvx firecrawl-v1-shim map <url> --limit 100` or `POST /v1/map` to extract sitemap and internal links with zero API key.

## Commands

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
uvx firecrawl-v1-shim scrape https://example.com --json
uvx firecrawl-v1-shim map https://example.com --limit 50
```

> Public URLs run 100% free locally with zero API key. For anti-bot / Cloudflare / login-walled platforms (176 platforms / 1,785 data capabilities, from `$0.56/1K`, `$0/mo` subscription), see [EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en).
