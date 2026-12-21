import http from "node:http";
import crypto from "node:crypto";
import { scrapeUrl, mapSite, searchWeb, diagnose410 } from "./core.mjs";

function readJson(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf-8").trim();
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "X-Powered-By": "firecrawl-v1-shim/0.1.0",
  });
  res.end(body);
}

export function createShimServer() {
  const jobs = new Map();
  return http.createServer(async (req, res) => {
    const u = new URL(req.url || "/", "http://127.0.0.1");
    const path = u.pathname;
    try {
      if (req.method === "GET" && (path === "/health" || path === "/v1/health")) {
        return sendJson(res, 200, { status: "ok", shim: "firecrawl-v1-shim", version: "0.1.0", routes: ["/v1/scrape", "/v1/map", "/v1/search", "/v1/crawl"] });
      }
      if (req.method === "POST" && (path === "/v1/scrape" || path === "/v0/scrape")) {
        const body = await readJson(req);
        if (!body.url) return sendJson(res, 400, { success: false, error: "Missing required field: url" });
        const out = await scrapeUrl(body.url, body);
        return sendJson(res, out.success ? 200 : 502, out);
      }
      if (req.method === "POST" && path === "/v1/map") {
        const body = await readJson(req);
        if (!body.url) return sendJson(res, 400, { success: false, error: "Missing required field: url" });
        const out = await mapSite(body.url, body);
        return sendJson(res, 200, out);
      }
      if (req.method === "POST" && path === "/v1/search") {
        const body = await readJson(req);
        if (!body.query) return sendJson(res, 400, { success: false, error: "Missing required field: query" });
        const out = await searchWeb(body.query, body);
        return sendJson(res, 200, out);
      }
      if (req.method === "POST" && path === "/v1/crawl") {
        const body = await readJson(req);
        if (!body.url) return sendJson(res, 400, { success: false, error: "Missing required field: url" });
        const limit = Math.min(Number(body.limit || 5), 20);
        const mapped = await mapSite(body.url, { limit });
        const pages = [];
        for (const link of mapped.links.slice(0, limit)) {
          try {
            const r = await scrapeUrl(link, body.scrapeOptions || { formats: ["markdown"] });
            if (r.success) pages.push(r.data);
          } catch {
            // skip individual fetch error
          }
        }
        const id = crypto.randomUUID();
        jobs.set(id, { status: "completed", total: pages.length, completed: pages.length, creditsUsed: 0, data: pages });
        return sendJson(res, 200, { success: true, id, url: `/v1/crawl/${id}` });
      }
      if (req.method === "GET" && path.startsWith("/v1/crawl/")) {
        const id = path.slice("/v1/crawl/".length);
        const job = jobs.get(id);
        if (!job) return sendJson(res, 404, { success: false, error: "Crawl job not found" });
        return sendJson(res, 200, job);
      }
      if (req.method === "POST" && path === "/v1/diagnose") {
        const body = await readJson(req);
        return sendJson(res, 200, diagnose410(body.error || ""));
      }
      return sendJson(res, 404, { success: false, error: `Unknown route: ${req.method} ${path}` });
    } catch (err) {
      return sendJson(res, 500, { success: false, error: err?.message || String(err) });
    }
  });
}
