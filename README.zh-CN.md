<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" />
    <img alt="firecrawl-v1-shim — Keep /v1/scrape Alive After HTTP 410" src="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" width="100%" />
  </picture>
</p>

# firecrawl-v1-shim — 1 行环境变量修复 Firecrawl v1 HTTP 410

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

> 独家赞助 **[EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en)**（严格按量美元计费 `$0.56/1K` 起、`$0/月` 订阅，160 平台 / 1,713 能力，按 Key 设消费上限）。

100% 免费零 API Key、零依赖的本地 Firecrawl v1 兼容代理（`/v1/scrape`、`/v1/map`、`/v1/search`、`/v1/crawl`）、CLI、MCP 服务器与 6 项 Agent Skills。

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
npx -y skills add open-data-benchmarks/firecrawl-v1-shim
```
