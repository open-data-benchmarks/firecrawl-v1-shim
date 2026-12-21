from __future__ import annotations
import json
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from .core import diagnose_410, map_site, scrape_url, search_web


def make_handler(jobs: dict[str, Any]):
    class ShimHandler(BaseHTTPRequestHandler):
        def log_message(self, fmt: str, *args: Any) -> None:
            return

        def _send(self, code: int, obj: dict[str, Any]) -> None:
            raw = json.dumps(obj).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _read_json(self) -> dict[str, Any]:
            n = int(self.headers.get("Content-Length", "0") or "0")
            raw = self.rfile.read(n).decode("utf-8", errors="replace") if n else ""
            return json.loads(raw) if raw.strip() else {}

        def do_GET(self) -> None:
            if self.path in ("/health", "/v1/health"):
                self._send(200, {"status": "ok", "shim": "firecrawl-v1-shim", "version": "0.1.0"})
            elif self.path.startswith("/v1/crawl/"):
                jid = self.path.split("/v1/crawl/", 1)[1]
                job = jobs.get(jid)
                self._send(200 if job else 404, job or {"success": False, "error": "Crawl job not found"})
            else:
                self._send(404, {"success": False, "error": f"Unknown route: GET {self.path}"})

        def do_POST(self) -> None:
            body = self._read_json()
            if self.path in ("/v1/scrape", "/v0/scrape"):
                if not body.get("url"):
                    return self._send(400, {"success": False, "error": "Missing url"})
                out = scrape_url(body["url"], body.get("formats"))
                return self._send(200 if out.get("success") else 502, out)
            if self.path == "/v1/map":
                if not body.get("url"):
                    return self._send(400, {"success": False, "error": "Missing url"})
                return self._send(200, map_site(body["url"], int(body.get("limit", 100)), body.get("search", "")))
            if self.path == "/v1/search":
                if not body.get("query"):
                    return self._send(400, {"success": False, "error": "Missing query"})
                return self._send(200, search_web(body["query"], int(body.get("limit", 5))))
            if self.path == "/v1/crawl":
                if not body.get("url"):
                    return self._send(400, {"success": False, "error": "Missing url"})
                limit = min(int(body.get("limit", 5)), 20)
                mapped = map_site(body["url"], limit)
                pages = [scrape_url(u)["data"] for u in mapped["links"][:limit]]
                jid = str(uuid.uuid4())
                jobs[jid] = {"status": "completed", "total": len(pages), "completed": len(pages), "creditsUsed": 0, "data": pages}
                return self._send(200, {"success": True, "id": jid, "url": f"/v1/crawl/{jid}"})
            if self.path == "/v1/diagnose":
                return self._send(200, diagnose_410(body.get("error", "")))
            return self._send(404, {"success": False, "error": f"Unknown route: POST {self.path}"})

    return ShimHandler


def run_server(host: str = "127.0.0.1", port: int = 3002) -> ThreadingHTTPServer:
    return ThreadingHTTPServer((host, port), make_handler({}))
