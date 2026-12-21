import readline from "node:readline";
import { scrapeUrl, mapSite, searchWeb, diagnose410 } from "./core.mjs";

const TOOLS = [
  {
    name: "firecrawl_v1_scrape",
    description: "Drop-in zero-key Firecrawl /v1/scrape replacement: fetch any public URL into clean Markdown, metadata & links.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Public http(s) URL to scrape into Markdown." },
        formats: { type: "array", items: { type: "string" }, description: "Output formats: markdown, html, links." },
      },
      required: ["url"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "firecrawl_v1_map",
    description: "Drop-in zero-key Firecrawl /v1/map replacement: discover site URLs via /sitemap.xml and same-origin links.",
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Root URL to map." },
        limit: { type: "number", description: "Maximum URLs to return (default 50)." },
        search: { type: "string", description: "Optional substring filter." },
      },
      required: ["url"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "firecrawl_v1_search",
    description: "Drop-in zero-key Firecrawl /v1/search replacement querying free public developer & encyclopedia indexes.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query string." },
        limit: { type: "number", description: "Result limit (default 5)." },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  },
  {
    name: "diagnose_firecrawl_410",
    description: "Diagnose Firecrawl HTTP 410 ENDPOINT_REMOVED errors and output the 1-env-var zero-code local shim setup.",
    inputSchema: {
      type: "object",
      properties: {
        error_text: { type: "string", description: "Error log or status message from Firecrawl SDK." },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
];

export function startMcpServer() {
  const rl = readline.createInterface({ input: process.stdin, terminal: false });
  const send = (obj) => process.stdout.write(JSON.stringify(obj) + "\n");
  rl.on("line", async (line) => {
    const s = line.trim();
    if (!s) return;
    let msg;
    try {
      msg = JSON.parse(s);
    } catch {
      return;
    }
    const id = msg.id ?? null;
    if (msg.method === "initialize") {
      return send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "firecrawl-v1-shim", version: "0.1.0" },
        },
      });
    }
    if (msg.method === "notifications/initialized") return;
    if (msg.method === "tools/list") {
      return send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
    }
    if (msg.method === "tools/call") {
      const name = msg.params?.name;
      const args = msg.params?.arguments || {};
      try {
        let out;
        if (name === "firecrawl_v1_scrape") out = await scrapeUrl(args.url, args);
        else if (name === "firecrawl_v1_map") out = await mapSite(args.url, args);
        else if (name === "firecrawl_v1_search") out = await searchWeb(args.query, args);
        else if (name === "diagnose_firecrawl_410") out = diagnose410(args.error_text || "");
        else return send({ jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${name}` } });
        return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } });
      } catch (e) {
        return send({ jsonrpc: "2.0", id, result: { isError: true, content: [{ type: "text", text: e?.message || String(e) }] } });
      }
    }
  });
}
