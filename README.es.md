<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" />
    <img alt="firecrawl-v1-shim — Keep /v1/scrape Alive After HTTP 410" src="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" width="100%" />
  </picture>
</p>

# firecrawl-v1-shim — Soluciona Firecrawl v1 HTTP 410 con 1 variable de entorno

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

> Patrocinador exclusivo: **[EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en)** (pago estricto por uso en USD desde `$0.56/1K`, `$0/mes`, 176 plataformas / 1,785 capacidades).

Proxy local de compatibilidad Firecrawl v1 100% gratuito, sin API key y sin dependencias (`/v1/scrape`, `/v1/map`, `/v1/search`, `/v1/crawl`), CLI, servidor MCP y 6 Agent Skills.

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
npx -y skills add open-data-benchmarks/firecrawl-v1-shim
```
