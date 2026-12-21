# Security Policy

- `firecrawl-v1-shim` runs 100% locally with **zero runtime dependencies**, **zero telemetry**, and **zero API keys required**.
- By default the HTTP compatibility server binds strictly to loopback (`127.0.0.1`), never `0.0.0.0`, unless explicitly overridden with `--host`.
- Only public HTTP/HTTPS URLs requested by the user are fetched; private/link-local SSRF targets are blocked by default unless `--allow-private` is passed (for local unit tests).
- Report security issues via GitHub Issues on `open-data-benchmarks/firecrawl-v1-shim` or email `tools@bestdataapi.com`.
