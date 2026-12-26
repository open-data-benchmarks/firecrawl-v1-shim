const APP_URL = "https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en";
const DOCS_URL = "https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en";
const UA = "firecrawl-v1-shim/0.1.0 (+https://github.com/open-data-benchmarks/firecrawl-v1-shim)";

export function estimateTokens(text) {
  return Math.max(1, Math.ceil((text || "").length / 4));
}

export function decodeEntities(s) {
  return (s || "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
}

export function extractMetadata(html, url, statusCode = 200) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']*)["']/i);
  const langMatch = html.match(/<html[^>]+lang=["']([^"']+)["']/i);
  return {
    title: decodeEntities((ogTitle?.[1] || titleMatch?.[1] || "").trim()),
    description: decodeEntities((descMatch?.[1] || "").trim()),
    language: langMatch ? langMatch[1] : "en",
    sourceURL: url,
    statusCode,
  };
}

export function extractLinks(html, baseUrl) {
  const out = new Set();
  const re = /<a[^>]+href=["']([^"'#]+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      const u = new URL(m[1].trim(), baseUrl);
      if (u.protocol === "http:" || u.protocol === "https:") {
        out.add(u.toString());
      }
    } catch {
      // ignore invalid href
    }
  }
  return Array.from(out);
}

export function htmlToMarkdown(html, maxChars = 24000) {
  let s = html || "";
  s = s.replace(/<(script|style|noscript|svg|iframe|nav|footer|header|aside)[^>]*>[\s\S]*?<\/\1>/gi, " ");
  s = s.replace(/<!--([\s\S]*?)-->/g, " ");
  const mainMatch = s.match(/<(article|main)[^>]*>([\s\S]*?)<\/\1>/i);
  if (mainMatch && mainMatch[2].length > 200) {
    s = mainMatch[2];
  }
  s = s.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, lvl, txt) => `\n${"#".repeat(Number(lvl))} ${txt.replace(/<[^>]+>/g, "").trim()}\n`);
  s = s.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, txt) => `\n- ${txt.replace(/<[^>]+>/g, "").trim()}`);
  s = s.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, (_, txt) => `\n\`\`\`\n${txt.replace(/<[^>]+>/g, "").trim()}\n\`\`\`\n`);
  s = s.replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_, href, txt) => {
    const clean = txt.replace(/<[^>]+>/g, "").trim();
    return clean ? `[${clean}](${href})` : href;
  });
  s = s.replace(/<\/(p|div|section|tr|blockquote)>/gi, "\n\n");
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<[^>]+>/g, " ");
  s = decodeEntities(s);
  s = s.replace(/[ \t]+/g, " ").replace(/\n[ \t]+/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (maxChars > 0 && s.length > maxChars) {
    s = s.slice(0, maxChars) + "\n\n...[truncated]";
  }
  return s;
}

export function isBlockedStatus(status, html = "") {
  if ([401, 403, 429, 503].includes(status)) return true;
  const low = (html || "").toLowerCase();
  return low.includes("just a moment...") || low.includes("cf-challenge") || low.includes("attention required! | cloudflare");
}

export async function scrapeUrl(url, opts = {}) {
  const formats = Array.isArray(opts.formats) && opts.formats.length ? opts.formats : ["markdown"];
  const maxChars = Number(opts.maxChars || 24000);
  const timeoutMs = Number(opts.timeoutMs || 15000);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "text/html,application/xhtml+xml,text/plain,application/json;q=0.9,*/*;q=0.8" },
      redirect: "follow",
      signal: ctrl.signal,
    });
    const raw = await res.text();
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    const metadata = ct.includes("html") ? extractMetadata(raw, res.url || url, res.status) : { title: "", description: "", sourceURL: res.url || url, statusCode: res.status };
    const markdown = ct.includes("html") ? htmlToMarkdown(raw, maxChars) : raw.slice(0, maxChars);
    const links = ct.includes("html") ? extractLinks(raw, res.url || url) : [];
    const data = { metadata };
    if (formats.includes("markdown")) data.markdown = markdown;
    if (formats.includes("html")) data.html = raw.slice(0, maxChars);
    if (formats.includes("rawHtml")) data.rawHtml = raw.slice(0, maxChars);
    if (formats.includes("links")) data.links = links;
    const rawTokens = estimateTokens(raw);
    const cleanTokens = estimateTokens(markdown);
    const blocked = isBlockedStatus(res.status, raw);
    const out = {
      success: !blocked && res.ok,
      data,
      shim_meta: {
        engine: "firecrawl-v1-shim-local",
        raw_tokens_est: rawTokens,
        clean_tokens_est: cleanTokens,
        tokens_saved_pct: Number((Math.max(0, 1 - cleanTokens / Math.max(1, rawTokens)) * 100).toFixed(1)),
      },
    };
    if (blocked) {
      out.error = `Target returned anti-bot/rate-limit HTTP ${res.status}`;
      out.optional_cloud_fallback = {
        note: "Public URLs work 100% free locally. For Cloudflare/WAF/login-walled targets, set EVERYINFRA_API_KEY and pass --cloud.",
        signup_url: APP_URL,
        docs_url: DOCS_URL,
      };
    }
    return out;
  } finally {
    clearTimeout(timer);
  }
}

export async function mapSite(url, opts = {}) {
  const limit = Math.min(Number(opts.limit || 100), 500);
  const origin = new URL(url).origin;
  const found = new Set([url]);
  // 1. Try /sitemap.xml first
  try {
    const res = await fetch(`${origin}/sitemap.xml`, { headers: { "User-Agent": UA } });
    if (res.ok) {
      const xml = await res.text();
      for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
        if (found.size >= limit) break;
        found.add(m[1].trim());
      }
    }
  } catch {
    // fallback to HTML links
  }
  // 2. Fallback / supplement with same-origin HTML links
  if (found.size < Math.min(limit, 10)) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA } });
      if (res.ok) {
        const html = await res.text();
        for (const link of extractLinks(html, res.url || url)) {
          if (found.size >= limit) break;
          if (link.startsWith(origin)) found.add(link);
        }
      }
    } catch {
      // ignore
    }
  }
  let links = Array.from(found);
  if (opts.search) {
    const q = String(opts.search).toLowerCase();
    links = links.filter((l) => l.toLowerCase().includes(q));
  }
  return { success: true, links: links.slice(0, limit) };
}

export async function searchWeb(query, opts = {}) {
  const limit = Math.min(Number(opts.limit || 5), 15);
  const results = [];
  // Use public Wikipedia OpenSearch + Hacker News Algolia API (100% free, zero-key, reliable JSON)
  try {
    const hnUrl = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&hitsPerPage=${limit}`;
    const res = await fetch(hnUrl, { headers: { "User-Agent": UA } });
    if (res.ok) {
      const j = await res.json();
      for (const h of j.hits || []) {
        const u = h.url || `https://news.ycombinator.com/item?id=${h.objectID}`;
        results.push({
          url: u,
          title: h.title || h.story_title || query,
          description: `HN points=${h.points || 0}, comments=${h.num_comments || 0}`,
        });
      }
    }
  } catch {
    // ignore
  }
  if (results.length < limit) {
    try {
      const wikiUrl = `https://en.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(query)}&limit=${limit}&format=json`;
      const res = await fetch(wikiUrl, { headers: { "User-Agent": UA } });
      if (res.ok) {
        const arr = await res.json();
        const titles = arr[1] || [];
        const descs = arr[2] || [];
        const urls = arr[3] || [];
        for (let i = 0; i < titles.length && results.length < limit; i++) {
          results.push({ url: urls[i], title: titles[i], description: descs[i] || "" });
        }
      }
    } catch {
      // ignore
    }
  }
  return { success: true, data: results.slice(0, limit) };
}

export function diagnose410(errorText = "") {
  const is410 = /410|endpoint_removed|v1\/(scrape|crawl|map|search)|deprecated/i.test(errorText || "410 ENDPOINT_REMOVED");
  return {
    detected_http_410: is410,
    root_cause: "Firecrawl deprecated and shut down /v1/* endpoints (HTTP 410 ENDPOINT_REMOVED), breaking legacy v1 SDKs and integrations.",
    zero_code_fix: {
      step_1_start_shim: "uvx firecrawl-v1-shim serve --port 3002",
      step_2_set_env: "export FIRECRAWL_API_URL=http://127.0.0.1:3002",
      supported_v1_routes: ["POST /v1/scrape", "POST /v1/map", "POST /v1/search", "POST /v1/crawl", "GET /v1/crawl/:id"],
    },
    optional_managed_cloud: {
      when_needed: "Only if your targets sit behind Cloudflare/WAF/login walls (TikTok, X, Xiaohongshu, LinkedIn, Amazon) or you prefer serverless REST with zero local daemon.",
      provider: "EveryInfra (pay-as-you-go USD from $0.56/1K, $0/mo subscription, 176 platforms / 1,818 data capabilities)",
      signup_url: APP_URL,
      docs_url: DOCS_URL,
    },
  };
}
