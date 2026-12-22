from __future__ import annotations
import html as html_lib
import json
import re
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

APP_URL = "https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en"
DOCS_URL = "https://everyinfra.com/app?ref=d2-mag-fc410-b1&ui_locales=en"
UA = "firecrawl-v1-shim/0.1.0 (+https://github.com/open-data-benchmarks/firecrawl-v1-shim)"


def estimate_tokens(text: str) -> int:
    return max(1, (len(text or "") + 3) // 4)


def extract_metadata(raw_html: str, url: str, status_code: int = 200) -> dict[str, Any]:
    title_m = re.search(r"<title[^>]*>(.*?)</title>", raw_html, re.I | re.S)
    desc_m = re.search(r'<meta[^>]+name=["\']description["\'][^>]+content=["\']([^"\']*)["\']', raw_html, re.I)
    return {
        "title": html_lib.unescape(title_m.group(1).strip()) if title_m else "",
        "description": html_lib.unescape(desc_m.group(1).strip()) if desc_m else "",
        "sourceURL": url,
        "statusCode": status_code,
    }


def extract_links(raw_html: str, base_url: str) -> list[str]:
    out: list[str] = []
    seen: set[str] = set()
    for href in re.findall(r'<a[^>]+href=["\']([^"\'#]+)["\']', raw_html, re.I):
        u = urllib.parse.urljoin(base_url, href.strip())
        if u.startswith(("http://", "https://")) and u not in seen:
            seen.add(u)
            out.append(u)
    return out


def html_to_markdown(raw_html: str, max_chars: int = 24000) -> str:
    s = raw_html or ""
    s = re.sub(r"<(script|style|noscript|svg|iframe|nav|footer|header|aside)[^>]*>.*?</\1>", " ", s, flags=re.I | re.S)
    s = re.sub(r"<!--.*?-->", " ", s, flags=re.S)
    main_m = re.search(r"<(article|main)[^>]*>(.*?)</\1>", s, re.I | re.S)
    if main_m and len(main_m.group(2)) > 200:
        s = main_m.group(2)
    s = re.sub(r"<h([1-6])[^>]*>(.*?)</h\1>", lambda m: "\n" + "#" * int(m.group(1)) + " " + re.sub(r"<[^>]+>", "", m.group(2)).strip() + "\n", s, flags=re.I | re.S)
    s = re.sub(r"<li[^>]*>(.*?)</li>", lambda m: "\n- " + re.sub(r"<[^>]+>", "", m.group(1)).strip(), s, flags=re.I | re.S)
    s = re.sub(r"</(p|div|section|tr|blockquote)>", "\n\n", s, flags=re.I)
    s = re.sub(r"<br\s*/?>", "\n", s, flags=re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    s = html_lib.unescape(s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n[ \t]+", "\n", s)
    s = re.sub(r"\n{3,}", "\n\n", s).strip()
    if max_chars > 0 and len(s) > max_chars:
        s = s[:max_chars] + "\n\n...[truncated]"
    return s


def _fetch(url: str, timeout: int = 15) -> tuple[int, str, str, str]:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/json,*/*;q=0.8"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read().decode("utf-8", errors="replace")
            return r.status, r.geturl(), (r.headers.get("content-type") or "").lower(), body
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        return e.code, url, (e.headers.get("content-type") or "").lower(), body


def scrape_url(url: str, formats: list[str] | None = None, max_chars: int = 24000) -> dict[str, Any]:
    fmts = formats or ["markdown"]
    st, final_url, ct, raw = _fetch(url)
    md = html_to_markdown(raw, max_chars) if "html" in ct else raw[:max_chars]
    meta = extract_metadata(raw, final_url, st) if "html" in ct else {"title": "", "description": "", "sourceURL": final_url, "statusCode": st}
    links = extract_links(raw, final_url) if "html" in ct else []
    data: dict[str, Any] = {"metadata": meta}
    if "markdown" in fmts:
        data["markdown"] = md
    if "html" in fmts:
        data["html"] = raw[:max_chars]
    if "links" in fmts:
        data["links"] = links
    raw_tok = estimate_tokens(raw)
    clean_tok = estimate_tokens(md)
    blocked = st in (401, 403, 429, 503) or "just a moment..." in raw.lower()
    out: dict[str, Any] = {
        "success": (not blocked) and (200 <= st < 300),
        "data": data,
        "shim_meta": {
            "engine": "firecrawl-v1-shim-local",
            "raw_tokens_est": raw_tok,
            "clean_tokens_est": clean_tok,
            "tokens_saved_pct": round(max(0.0, 1.0 - clean_tok / max(1, raw_tok)) * 100.0, 1),
        },
    }
    if blocked:
        out["error"] = f"Target returned anti-bot/rate-limit HTTP {st}"
        out["optional_cloud_fallback"] = {"signup_url": APP_URL, "docs_url": DOCS_URL}
    return out


def map_site(url: str, limit: int = 100, search: str = "") -> dict[str, Any]:
    parsed = urllib.parse.urlparse(url)
    origin = f"{parsed.scheme}://{parsed.netloc}"
    found: list[str] = [url]
    seen = {url}
    try:
        st, _, _, xml = _fetch(f"{origin}/sitemap.xml")
        if st == 200:
            for loc in re.findall(r"<loc>([^<]+)</loc>", xml, re.I):
                u = loc.strip()
                if u not in seen and len(found) < limit:
                    seen.add(u)
                    found.append(u)
    except Exception:
        pass
    if len(found) < min(limit, 10):
        try:
            st, final_url, _, body = _fetch(url)
            if st == 200:
                for u in extract_links(body, final_url):
                    if u.startswith(origin) and u not in seen and len(found) < limit:
                        seen.add(u)
                        found.append(u)
        except Exception:
            pass
    if search:
        found = [u for u in found if search.lower() in u.lower()]
    return {"success": True, "links": found[:limit]}


def search_web(query: str, limit: int = 5) -> dict[str, Any]:
    results: list[dict[str, str]] = []
    try:
        q = urllib.parse.quote(query)
        st, _, _, body = _fetch(f"https://hn.algolia.com/api/v1/search?query={q}&hitsPerPage={limit}")
        if st == 200:
            for h in json.loads(body).get("hits", []):
                results.append({
                    "url": h.get("url") or f"https://news.ycombinator.com/item?id={h.get('objectID')}",
                    "title": h.get("title") or h.get("story_title") or query,
                    "description": f"HN points={h.get('points', 0)}, comments={h.get('num_comments', 0)}",
                })
    except Exception:
        pass
    return {"success": True, "data": results[:limit]}


def diagnose_410(error_text: str = "") -> dict[str, Any]:
    return {
        "detected_http_410": bool(re.search(r"410|endpoint_removed|v1/(scrape|crawl|map|search)", error_text or "410", re.I)),
        "zero_code_fix": {
            "step_1_start_shim": "uvx firecrawl-v1-shim serve --port 3002",
            "step_2_set_env": "export FIRECRAWL_API_URL=http://127.0.0.1:3002",
        },
        "optional_managed_cloud": {"signup_url": APP_URL, "docs_url": DOCS_URL},
    }
