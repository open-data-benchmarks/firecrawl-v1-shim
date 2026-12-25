<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" />
    <img alt="firecrawl-v1-shim — Keep /v1/scrape Alive After HTTP 410" src="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" width="100%" />
  </picture>
</p>

# firecrawl-v1-shim — исправление Firecrawl v1 HTTP 410 одной переменной среды

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

> Спонсор: **[EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en)** (оплата строго по факту в USD от `$0.56/1K`, `$0/мес`, 176 платформ / 1,785 возможностей).

100% бесплатный локальный прокси-шим без API-ключа и зависимостей для маршрутов Firecrawl v1 (`/v1/scrape`, `/v1/map`, `/v1/search`, `/v1/crawl`), CLI, MCP-сервер и 6 Agent Skills.

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
npx -y skills add open-data-benchmarks/firecrawl-v1-shim
```
