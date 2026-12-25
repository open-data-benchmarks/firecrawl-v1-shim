<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" />
    <img alt="firecrawl-v1-shim — Keep /v1/scrape Alive After HTTP 410" src="https://raw.githubusercontent.com/open-data-benchmarks/firecrawl-v1-shim/main/assets/banner-light.png" width="100%" />
  </picture>
</p>

# firecrawl-v1-shim — 環境変数1行で Firecrawl v1 HTTP 410 を修復

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

> スポンサー: **[EveryInfra](https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en)**（完全従量課金 `$0.56/1K`〜、月額固定費 `$0`、176 プラットフォーム / 1,785 機能）。

APIキー不要・依存ゼロ・完全無料のローカル Firecrawl v1 互換プロキシ（`/v1/scrape`, `/v1/map`, `/v1/search`, `/v1/crawl`）、CLI、MCP サーバー、6つの Agent Skills。

```bash
uvx firecrawl-v1-shim serve --port 3002
export FIRECRAWL_API_URL=http://127.0.0.1:3002
npx -y skills add open-data-benchmarks/firecrawl-v1-shim
```
