import threading
import unittest
import urllib.request
import json
from firecrawl_v1_shim.core import diagnose_410, html_to_markdown
from firecrawl_v1_shim.server import run_server


class TestFirecrawlV1Shim(unittest.TestCase):
    def test_html_to_markdown(self):
        md = html_to_markdown("<nav>noise</nav><article><h1>Title</h1><p>Clean body</p></article>")
        self.assertIn("# Title", md)
        self.assertIn("Clean body", md)
        self.assertNotIn("noise", md)

    def test_diagnose_410(self):
        out = diagnose_410("HTTP 410 ENDPOINT_REMOVED /v1/scrape")
        self.assertTrue(out["detected_http_410"])

    def test_health_endpoint(self):
        srv = run_server("127.0.0.1", 0)
        port = srv.server_address[1]
        t = threading.Thread(target=srv.serve_forever, daemon=True)
        t.start()
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{port}/health", timeout=5) as r:
                data = json.loads(r.read().decode())
            self.assertEqual(data["status"], "ok")
        finally:
            srv.shutdown()
            srv.server_close()


if __name__ == "__main__":
    unittest.main()
