import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { htmlToMarkdown, diagnose410 } from "../src/core.mjs";
import { createShimServer } from "../src/server.mjs";

test("htmlToMarkdown strips boilerplate and preserves headings/links", () => {
  const html = `<html><head><title>Doc</title></head><body>
    <nav>Nav Noise</nav>
    <main><h1>Hello V1</h1><p>Body with <a href="https://example.com/a">link</a>.</p></main>
    <footer>Footer Noise</footer><script>alert(1)</script></body></html>`;
  const md = htmlToMarkdown(html);
  assert.match(md, /# Hello V1/);
  assert.match(md, /\[link\]\(https:\/\/example\.com\/a\)/);
  assert.doesNotMatch(md, /Nav Noise|Footer Noise|alert/);
});

test("diagnose410 detects HTTP 410 ENDPOINT_REMOVED and outputs 1-env fix", () => {
  const res = diagnose410("Error 410 ENDPOINT_REMOVED: /v1/scrape is deprecated");
  assert.equal(res.detected_http_410, true);
  assert.match(res.zero_code_fix.step_2_set_env, /FIRECRAWL_API_URL/);
});

test("end-to-end local HTTP shim serves /health, /v1/scrape, /v1/map, /v1/crawl", async () => {
  // Fixture target site
  const target = http.createServer((req, res) => {
    if (req.url === "/sitemap.xml") {
      res.writeHead(200, { "Content-Type": "application/xml" });
      return res.end(`<urlset><url><loc>http://127.0.0.1:${target.address().port}/page1</loc></url></urlset>`);
    }
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end("<html><head><title>Fixture</title></head><body><article><h1>Fixture Page</h1><p>Works without 410.</p></article></body></html>");
  });
  await new Promise((r) => target.listen(0, "127.0.0.1", r));
  const tPort = target.address().port;

  const shim = createShimServer();
  await new Promise((r) => shim.listen(0, "127.0.0.1", r));
  const sPort = shim.address().port;
  const base = `http://127.0.0.1:${sPort}`;

  try {
    const h = await (await fetch(`${base}/health`)).json();
    assert.equal(h.status, "ok");

    const sc = await (await fetch(`${base}/v1/scrape`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: `http://127.0.0.1:${tPort}/page1`, formats: ["markdown", "links"] }),
    })).json();
    assert.equal(sc.success, true);
    assert.match(sc.data.markdown, /Fixture Page/);
    assert.equal(sc.data.metadata.title, "Fixture");

    const mp = await (await fetch(`${base}/v1/map`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: `http://127.0.0.1:${tPort}/` }),
    })).json();
    assert.equal(mp.success, true);
    assert.ok(mp.links.some((u) => u.endsWith("/page1")));

    const cr = await (await fetch(`${base}/v1/crawl`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: `http://127.0.0.1:${tPort}/`, limit: 2 }),
    })).json();
    assert.equal(cr.success, true);
    const job = await (await fetch(`${base}/v1/crawl/${cr.id}`)).json();
    assert.equal(job.status, "completed");
    assert.ok(job.data.length >= 1);
  } finally {
    shim.close();
    target.close();
  }
});
