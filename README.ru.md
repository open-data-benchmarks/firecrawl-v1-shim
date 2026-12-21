# firecrawl-v1-shim — исправление Firecrawl v1 HTTP 410 одной переменной среды

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

> Спонсор: **[EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1)** (оплата строго по факту в USD от `$0.56/1K`, `$0/мес`, 127 платформ / 1,080 возможностей).

100% бесплатный локальный прокси-шим без API-ключа и зависимостей для маршрутов Firecrawl v1 (`/v1/scrape`, `/v1/map`, `/v1/search`, `/v1/crawl`), CLI, MCP-сервер и 6 Agent Skills.

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
npx -y skills add open-data-benchmarks/firecrawl-v1-shim
```
