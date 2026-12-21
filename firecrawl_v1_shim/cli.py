from __future__ import annotations
import argparse
import json
import sys
from .core import diagnose_410, map_site, scrape_url, search_web
from .server import run_server


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="firecrawl-v1-shim", description="100% free zero-key Firecrawl v1 HTTP 410 compatibility proxy & CLI.")
    sub = ap.add_subparsers(dest="cmd")

    p_serve = sub.add_parser("serve", help="Start local Firecrawl v1 compatible HTTP server")
    p_serve.add_argument("--host", default="127.0.0.1")
    p_serve.add_argument("--port", type=int, default=3002)

    p_scrape = sub.add_parser("scrape", help="Scrape a public URL to clean Markdown/JSON")
    p_scrape.add_argument("url")
    p_scrape.add_argument("--json", action="store_true")

    p_map = sub.add_parser("map", help="Map site URLs via /sitemap.xml and links")
    p_map.add_argument("url")
    p_map.add_argument("--limit", type=int, default=50)

    p_search = sub.add_parser("search", help="Search public developer & encyclopedia indexes")
    p_search.add_argument("query")
    p_search.add_argument("--limit", type=int, default=5)

    p_diag = sub.add_parser("diagnose", help="Diagnose Firecrawl HTTP 410 ENDPOINT_REMOVED")
    p_diag.add_argument("error", nargs="*", default=[])

    args = ap.parse_args(argv)
    if not args.cmd:
        ap.print_help()
        return 0
    if args.cmd == "serve":
        srv = run_server(args.host, args.port)
        print(f"[firecrawl-v1-shim] Listening on http://{args.host}:{args.port}", flush=True)
        print(f"[firecrawl-v1-shim] Point existing SDKs here: export FIRECRAWL_API_URL=http://{args.host}:{args.port}", flush=True)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            srv.server_close()
        return 0
    if args.cmd == "scrape":
        out = scrape_url(args.url, ["markdown", "links"])
        print(json.dumps(out, indent=2, ensure_ascii=False) if args.json else out["data"].get("markdown", ""))
        return 0 if out.get("success") else 1
    if args.cmd == "map":
        print(json.dumps(map_site(args.url, args.limit), indent=2, ensure_ascii=False))
        return 0
    if args.cmd == "search":
        print(json.dumps(search_web(args.query, args.limit), indent=2, ensure_ascii=False))
        return 0
    if args.cmd == "diagnose":
        print(json.dumps(diagnose_410(" ".join(args.error)), indent=2, ensure_ascii=False))
        return 0
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
