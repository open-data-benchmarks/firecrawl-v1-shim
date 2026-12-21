#!/usr/bin/env node
import { scrapeUrl, mapSite, searchWeb, diagnose410 } from "../src/core.mjs";
import { createShimServer } from "../src/server.mjs";
import { startMcpServer } from "../src/mcp.mjs";

const args = process.argv.slice(2);
const cmd = args[0];

function flagVal(name, fallback) {
  const idx = args.indexOf(name);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : fallback;
}

if (!cmd || cmd === "--help" || cmd === "-h") {
  console.log(`firecrawl-v1-shim v0.1.0 — 100% Free Zero-Key Firecrawl v1 HTTP 410 Compatibility Proxy

Usage:
  firecrawl-v1-shim serve [--port 3002] [--host 127.0.0.1]
  firecrawl-v1-shim scrape <url> [--json]
  firecrawl-v1-shim map <url> [--limit 50]
  firecrawl-v1-shim search <query> [--limit 5]
  firecrawl-v1-shim diagnose [error-text]
  firecrawl-v1-shim mcp`);
  process.exit(0);
}

if (cmd === "mcp") {
  startMcpServer();
} else if (cmd === "serve") {
  const port = Number(flagVal("--port", "3002"));
  const host = flagVal("--host", "127.0.0.1");
  const server = createShimServer();
  server.listen(port, host, () => {
    console.log(`[firecrawl-v1-shim] Listening on http://${host}:${port}`);
    console.log(`[firecrawl-v1-shim] Point existing SDKs here: export FIRECRAWL_API_URL=http://${host}:${port}`);
  });
} else if (cmd === "scrape") {
  const url = args[1];
  if (!url) { console.error("Missing URL"); process.exit(1); }
  const out = await scrapeUrl(url, { formats: ["markdown", "links"] });
  if (args.includes("--json")) console.log(JSON.stringify(out, null, 2));
  else console.log(out.data?.markdown || JSON.stringify(out, null, 2));
} else if (cmd === "map") {
  const url = args[1];
  if (!url) { console.error("Missing URL"); process.exit(1); }
  console.log(JSON.stringify(await mapSite(url, { limit: Number(flagVal("--limit", "50")) }), null, 2));
} else if (cmd === "search") {
  const q = args.slice(1).filter((a) => !a.startsWith("--")).join(" ");
  console.log(JSON.stringify(await searchWeb(q, { limit: Number(flagVal("--limit", "5")) }), null, 2));
} else if (cmd === "diagnose") {
  console.log(JSON.stringify(diagnose410(args.slice(1).join(" ")), null, 2));
} else {
  console.error(`Unknown command: ${cmd}`);
  process.exit(1);
}
